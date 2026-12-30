(function () {
  var WALLET_OWNER = '01044031068';
  var VF_CASH_NUMBER = '01044031068';
  var walletUnsub = null;
  var topupsUnsub = null;
  var txUnsub = null;
  var walletBalance = 0;
  var lastSeenBalance = null;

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

  function showTopupToast(amount) {
    var o = document.createElement('div');
    o.style.cssText =
      'position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:9999;' +
      'display:flex;align-items:center;justify-content:center;padding:20px';
    o.innerHTML =
      '<div style="background:#fff;padding:24px;border-radius:20px;text-align:center;max-width:380px;width:100%">' +
      '<h2>💳 تم إضافة الرصيد</h2>' +
      '<p style="font-size:18px;font-weight:bold;color:#16a34a">+' + amount + ' جنيه وصلوا محفظتك</p>' +
      '<button id="closeTopupToast" style="width:100%;padding:12px;border:0;border-radius:12px;background:#1464d2;color:#fff;font-weight:bold">تمام، هبدأ أشتري</button>' +
      '</div>';
    document.body.appendChild(o);
    document.getElementById('closeTopupToast').onclick = function () { o.remove(); };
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
        '<button type="button" id="walletTopupBtn" style="width:auto;padding:10px 16px;background:#e11d48">📲 شحن فودافون كاش</button>' +
        '<button type="button" id="walletTxBtn" style="width:auto;padding:10px 14px;background:#475569">📜 السجل</button>' +
        '</div>';
      main.insertBefore(bar, main.firstChild);
      $('walletTopupBtn').onclick = openVodafoneTopupModal;
      $('walletTxBtn').onclick = function () {
        var box = $('walletTxBox');
        if (box) box.style.display = box.style.display === 'none' ? 'block' : 'none';
      };
    }

    if (!$('walletTxBox')) {
      var txBox = document.createElement('div');
      txBox.id = 'walletTxBox';
      txBox.className = 'box';
      txBox.style.cssText = 'display:none;border-color:#64748b';
      txBox.innerHTML = '<h3>📜 سجل حركات المحفظة</h3><div id="walletTxList">جاري التحميل...</div>';
      var barRef = $('walletBar');
      if (barRef && barRef.parentNode) {
        barRef.parentNode.insertBefore(txBox, barRef.nextSibling);
      }
    }

    if (!$('topupsBox')) {
      var box = document.createElement('div');
      box.id = 'topupsBox';
      box.className = 'box';
      box.style.cssText = 'display:none;border-color:#e11d48';
      box.innerHTML = '<h3>📲 طلبات شحن المحفظة (فودافون كاش)</h3><div id="topups"></div>';
      var secBooks = $('secBooks') || main;
      secBooks.insertBefore(box, secBooks.firstChild);
    }
  }

  function openVodafoneTopupModal() {
    var u = window.firebase && firebase.auth && firebase.auth().currentUser;
    if (!u || !window.db) {
      alert('سجل دخول الأول');
      return;
    }

    var raw = prompt(
      'حوّل أولاً على فودافون كاش: ' + VF_CASH_NUMBER + '\n' +
      'اكتب المبلغ اللي حوّلته بالجنيه (مثال: 20):',
      '20'
    );
    var amount = Number(raw);
    if (!amount || amount < 5) {
      alert('اكتب مبلغ صحيح');
      return;
    }

    var senderPhone = prompt('اكتب رقم المحفظة اللي حوّلت منها (اختياري):', currentPhone()) || currentPhone();
    requestVodafoneTopup(amount, senderPhone);
  }

  async function requestVodafoneTopup(amount, senderPhone) {
    var u = window.firebase && firebase.auth && firebase.auth().currentUser;
    if (!u || !window.db) return;

    var accountPhone = currentPhone();
    var refCode = 'VF-' + Math.floor(100000 + Math.random() * 900000);

    await db.collection('topupRequests').add({
      uid: u.uid,
      phone: accountPhone,
      senderPhone: senderPhone,
      amount: amount,
      method: 'vodafone_cash',
      toNumber: VF_CASH_NUMBER,
      refCode: refCode,
      status: 'pending',
      time: Date.now()
    });

    notify('شحن فودافون كاش ' + amount + ' ج من ' + accountPhone + ' (محول من ' + senderPhone + ') كود ' + refCode);

    alert(
      'تم تسجيل طلب الشحن بنجاح ✅\n' +
      '1) تأكد إنك حوّلت ' + amount + ' جنيه على فودافون كاش: ' + VF_CASH_NUMBER + '\n' +
      '2) الكود المرجعي: ' + refCode + '\n' +
      '3) أول ما الإدارة تتأكد من وصول التحويل هينضاف الرصيد لمحفظتك وتقدر تشتري بيه.'
    );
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
        alert('رصيدك في المحفظة (' + walletBalance + ' جنيه) مش كافي. حوّل الأول على فودافون كاش ' + VF_CASH_NUMBER + ' واشحن المحفظة.');
      } else {
        alert('حصلت مشكلة: ' + e.message);
      }
    }
  }

  function loadUserTx(uid) {
    var list = $('walletTxList');
    if (!list || !window.db) return;
    if (txUnsub) txUnsub();

    txUnsub = db.collection('walletTx')
      .where('uid', '==', uid)
      .limit(20)
      .onSnapshot(function (s) {
        if (s.empty) {
          list.textContent = 'مفيش حركات لسه.';
          return;
        }
        var items = [];
        s.forEach(function (d) { items.push(d.data()); });
        items.sort(function (a, b) { return (b.time || 0) - (a.time || 0); });
        list.innerHTML = items.map(function (x) {
          var sign = Number(x.amount) >= 0 ? '+' : '';
          var label = x.type === 'topup' ? ('فودافون كاش ' + (x.refCode || '')) : ('شراء: ' + (x.title || ''));
          return '<div class="person"><b>' + sign + x.amount + ' جنيه</b> — ' + label + '</div>';
        }).join('');
      }, function () {
        list.textContent = 'تعذر تحميل السجل.';
      });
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
        div.innerHTML =
          '<b>' + t.amount + ' جنيه</b> (فودافون كاش - ' + (t.refCode || '') + ')<br>' +
          'حساب الطالب: ' + (t.phone || '') + '<br>' +
          'محوّل من: ' + (t.senderPhone || 'غير مذكور');

        var btn = document.createElement('button');
        btn.textContent = '✅ تأكيد وصول التحويل وإضافة للرصيد';
        btn.style.background = '#16a34a';
        btn.onclick = async function () {
          try {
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
                method: 'vodafone_cash',
                refCode: t.refCode || '',
                amount: addAmt,
                time: Date.now()
              });
            });
            alert('تم إضافة الرصيد ✅');
          } catch (e) {
            alert('فشل التأكيد (راجع صلاحيات Firestore): ' + e.message);
          }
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
      var txBox = $('walletTxBox');

      if (walletUnsub) { walletUnsub(); walletUnsub = null; }
      if (topupsUnsub) { topupsUnsub(); topupsUnsub = null; }
      if (txUnsub) { txUnsub(); txUnsub = null; }
      lastSeenBalance = null;

      if (!u) {
        walletBalance = 0;
        if (bar) bar.style.display = 'none';
        if (box) box.style.display = 'none';
        if (txBox) txBox.style.display = 'none';
        return;
      }

      if (bar) bar.style.display = 'flex';
      loadUserTx(u.uid);

      walletUnsub = db.collection('users').doc(u.uid).onSnapshot(function (doc) {
        var data = doc.exists ? doc.data() : {};
        var newBal = Number(data.walletBalance || 0);
        if (lastSeenBalance !== null && newBal > lastSeenBalance) {
          showTopupToast(newBal - lastSeenBalance);
        }
        lastSeenBalance = newBal;
        walletBalance = newBal;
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
    openTopupModal: openVodafoneTopupModal,
    requestVodafoneTopup: requestVodafoneTopup,
    buyWithWallet: buyWithWallet,
    getBalance: function () { return walletBalance; }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindAuth);
  } else {
    bindAuth();
  }
})();
