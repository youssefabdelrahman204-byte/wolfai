(function () {
  var WALLET_OWNER = '01044031068';
  var TOPUP_ENDPOINT = ''; // حط هنا رابط Worker / Cloud Function لو ربطت فوري تلقائي
  var walletUnsub = null;
  var topupsUnsub = null;
  var walletBalance = 0;

  function $(id) {
    return document.getElementById(id);
  }

  function currentPhone() {
    var u = window.firebase && firebase.auth && firebase.auth().currentUser;
    return u && u.email ? u.email.split('@')[0] : '';
  }

  function notify(msg) {
    if (typeof window.ping === 'function') {
      window.ping(msg);
    }
  }

  function ensureWalletUI() {
    var main = document.querySelector('main') || document.body;

    if (!$('walletBar')) {
      var bar = document.createElement('div');
      bar.id = 'walletBar';
      bar.style.cssText =
        'display:none;background:#fff;border:2px solid #1464d2;border-radius:16px;' +
        'padding:12px 16px;margin:12px 0;align-items:center;justify-content:space-between;' +
        'gap:10px;flex-wrap:wrap';
      bar.innerHTML =
        '<div>💳 رصيد محفظتك: <strong id="walletBalance">0</strong> جنيه</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<button type="button" id="walletTopupBtn" style="width:auto;padding:10px 16px;background:#16a34a">➕ شحن فوري (20 ج+)</button>' +
        '</div>';
      main.insertBefore(bar, main.firstChild);
      $('walletTopupBtn').onclick = openTopupModal;
    }

    if (!$('topupsBox')) {
      var box = document.createElement('div');
      box.id = 'topupsBox';
      box.className = 'box';
      box.style.cssText = 'display:none;border-color:#16a34a';
      box.innerHTML = '<h3>💳 طلبات شحن المحفظة (فوري)</h3><div id="topups"></div>';
      var secBooks = $('secBooks') || main;
      secBooks.insertBefore(box, secBooks.firstChild);
    }
  }

  function openTopupModal() {
    var raw = prompt('اكتب مبلغ الشحن بالجنيه (مثال: 20):', '20');
    var amount = Number(raw);
    if (!amount || amount < 5) {
      alert('اكتب مبلغ صحيح');
      return;
    }
    requestFawryTopup(amount);
  }

  async function requestFawryTopup(amount) {
    var u = window.firebase && firebase.auth && firebase.auth().currentUser;
    if (!u || !window.db) {
      alert('سجل دخول الأول');
      return;
    }

    var phone = currentPhone();
    var refCode = 'FW-' + Math.floor(100000 + Math.random() * 900000);

    var reqDoc = await db.collection('topupRequests').add({
      uid: u.uid,
      phone: phone,
      amount: amount,
      method: 'fawry',
      refCode: refCode,
      status: 'pending',
      time: Date.now()
    });

    notify('طلب شحن محفظة فوري ' + amount + ' ج من ' + phone + ' كود ' + refCode);

    if (!TOPUP_ENDPOINT) {
      alert(
        'تم تسجيل طلب شحن ' + amount + ' جنيه عبر فوري.\n' +
        'الكود المرجعي: ' + refCode + '\n' +
        'بعد وصول التحويل وتأكيد الإدارة هيظهر الرصيد في محفظتك فوراً.'
      );
      return;
    }

    try {
      var res = await fetch(TOPUP_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: u.uid,
          requestId: reqDoc.id,
          amount: amount,
          method: 'fawry'
        })
      });
      var data = await res.json();
      if (data.checkoutUrl) {
        window.open(data.checkoutUrl, '_blank');
      }
    } catch (e) {
      alert('تم تسجيل الطلب، راجع الإدارة لتأكيد الشحن.');
    }
  }

  async function buyWithWallet(item, isLive) {
    var u = window.firebase && firebase.auth && firebase.auth().currentUser;
    if (!u || !window.db) {
      alert('سجل دخول الأول');
      return;
    }

    var price = Number((item && item.price) || 0);
    if (price <= 0) return;

    var id = isLive ? ('live-' + item.room) : item.id;
    var title = isLive ? ('لايف: ' + item.title) : item.t;
    var phone = currentPhone();

    var userRef = db.collection('users').doc(u.uid);
    var purRef = db.collection('purchases').doc(u.uid + '_' + id);

    try {
      await db.runTransaction(async function (tx) {
        var uSnap = await tx.get(userRef);
        var bal = Number((uSnap.exists && uSnap.data().walletBalance) || 0);
        if (bal < price) throw new Error('NO_BALANCE');

        var pSnap = await tx.get(purRef);
        if (pSnap.exists) return;

        tx.set(userRef, { walletBalance: bal - price }, { merge: true });
        tx.set(purRef, {
          uid: u.uid,
          phone: phone,
          book: id,
          title: title,
          price: price,
          paidVia: 'wallet',
          time: Date.now()
        });
        tx.set(db.collection('walletTx').doc(), {
          uid: u.uid,
          type: 'purchase',
          bookId: id,
          title: title,
          amount: -price,
          time: Date.now()
        });
      });

      notify('شراء من المحفظة: ' + title + ' (' + price + ' ج) من ' + phone);
      alert('تم الخصم من المحفظة والفتح بنجاح ✅');
    } catch (e) {
      if (e.message === 'NO_BALANCE') {
        alert('رصيدك في المحفظة (' + walletBalance + ' جنيه) مش كافي. اشحن الأول من زرار المحفظة فوق.');
      } else {
        alert('حصلت مشكلة: ' + e.message);
      }
    }
  }

  function loadTopupsAdmin() {
    var box = $('topupsBox');
    var list = $('topups');
    if (!box || !list || !window.db) return;

    box.style.display = 'block';
    if (topupsUnsub) topupsUnsub();

    topupsUnsub = db.collection('topupRequests').where('status', '==', 'pending').onSnapshot(function (s) {
      list.innerHTML = s.empty ? 'مفيش طلبات شحن معلقة' : '';
      s.forEach(function (d) {
        var t = d.data();
        var div = document.createElement('div');
        div.className = 'person';
        div.innerHTML = '<b>' + t.amount + ' جنيه</b> (فوري - ' + (t.refCode || '') + ')<br>' + (t.phone || '');

        var btn = document.createElement('button');
        btn.textContent = '✅ تأكيد وإضافة للرصيد';
        btn.style.background = '#16a34a';
        btn.onclick = async function () {
          var uRef = db.collection('users').doc(t.uid);
          await db.runTransaction(async function (tx) {
            var uSnap = await tx.get(uRef);
            var cur = Number((uSnap.exists && uSnap.data().walletBalance) || 0);
            var addAmt = Number(t.amount || 0);
            tx.set(uRef, { walletBalance: cur + addAmt }, { merge: true });
            tx.update(db.collection('topupRequests').doc(d.id), {
              status: 'done',
              doneAt: Date.now()
            });
            tx.set(db.collection('walletTx').doc(), {
              uid: t.uid,
              type: 'topup',
              method: 'fawry',
              refCode: t.refCode || '',
              amount: addAmt,
              time: Date.now()
            });
          });
          alert('تم إضافة الرصيد ✅');
        };

        div.appendChild(btn);
        list.appendChild(div);
      });
    });
  }

  function bindAuth() {
    if (!window.firebase || !firebase.auth || !window.db) {
      setTimeout(bindAuth, 500);
      return;
    }

    ensureWalletUI();

    firebase.auth().onAuthStateChanged(function (u) {
      var bar = $('walletBar');
      var box = $('topupsBox');

      if (walletUnsub) { walletUnsub(); walletUnsub = null; }
      if (topupsUnsub) { topupsUnsub(); topupsUnsub = null; }

      if (!u) {
        walletBalance = 0;
        if (bar) bar.style.display = 'none';
        if (box) box.style.display = 'none';
        return;
      }

      if (bar) bar.style.display = 'flex';
      walletUnsub = db.collection('users').doc(u.uid).onSnapshot(function (doc) {
        var data = doc.exists ? doc.data() : {};
        walletBalance = Number(data.walletBalance || 0);
        if ($('walletBalance')) $('walletBalance').textContent = walletBalance;
      });

      if (currentPhone() === WALLET_OWNER) {
        loadTopupsAdmin();
      } else if (box) {
        box.style.display = 'none';
      }
    });
  }

  window.walletAPI = {
    openTopupModal: openTopupModal,
    requestFawryTopup: requestFawryTopup,
    buyWithWallet: buyWithWallet,
    getBalance: function () { return walletBalance; }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindAuth);
  } else {
    bindAuth();
  }
})();
