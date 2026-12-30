(function () {
  var VF_NUMBER = '01044031068';
  var LOGO_SRC = 'logo.png'; // ارفع شعار Youssef Academy بنفس الاسم بجانب index.html

  function injectTheme() {
    if (document.getElementById('yaThemeStyle')) return;
    var s = document.createElement('style');
    s.id = 'yaThemeStyle';
    s.textContent = [
      ':root{--ya-navy:#0f294a;--ya-gold:#c89d3c;--ya-green:#1f7a4c;--ya-bg:#f4f6f9}',
      '.ya-topbar{position:sticky;top:0;z-index:900;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;background:var(--ya-green);color:#fff;box-shadow:0 2px 10px rgba(0,0,0,.12);flex-wrap:wrap}',
      '.ya-brand{display:flex;align-items:center;gap:10px;font-weight:700}',
      '.ya-brand img{width:40px;height:40px;border-radius:10px;object-fit:cover;background:#fff;border:2px solid var(--ya-gold)}',
      '.ya-pill{background:#fff;color:var(--ya-navy);border:0;border-radius:999px;padding:7px 14px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px}',
      '.ya-btn-gold{background:var(--ya-gold);color:#0f294a;border:0;border-radius:10px;padding:9px 14px;font-weight:700;cursor:pointer}',
      '.ya-drawer{position:fixed;inset:0;background:rgba(15,41,74,.65);z-index:9999;display:none;align-items:center;justify-content:center;padding:16px}',
      '.ya-modal{background:#fff;color:#111;width:100%;max-width:440px;border-radius:16px;padding:18px;box-shadow:0 12px 32px rgba(0,0,0,.25);max-height:85vh;overflow:auto}',
      '.ya-row{display:flex;justify-content:space-between;align-items:center;padding:10px;border:1px solid #e5e7eb;border-radius:10px;margin:8px 0;gap:8px}',
      '.ya-card-enhance{border-top:4px solid var(--ya-gold)!important;border-radius:14px!important}'
    ].join('');
    document.head.appendChild(s);
  }

  function currentUser() {
    return window.firebase && firebase.auth && firebase.auth().currentUser;
  }

  function currentPhone(u) {
    return u && u.email ? u.email.split('@')[0] : '';
  }

  function getCart() {
    try { return JSON.parse(localStorage.getItem('wolf_cart_v1') || '[]'); }
    catch (e) { return []; }
  }

  function setCart(items) {
    localStorage.setItem('wolf_cart_v1', JSON.stringify(items));
    window.cartItems = items;
    renderCartModal();
    var c = document.getElementById('yaCartCount');
    if (c) c.textContent = items.length;
  }

  window.addToCart = function (item) {
    var items = getCart();
    var id = item.id || item.t;
    if (!items.some(function (x) { return (x.id || x.t) === id; })) {
      items.push({ id: id, t: item.t || item.title || 'كورس', price: Number(item.price || 0) });
      setCart(items);
    }
  };

  function ensureTopbarAndModals() {
    injectTheme();
    if (!document.getElementById('yaTopbar')) {
      var bar = document.createElement('div');
      bar.id = 'yaTopbar';
      bar.className = 'ya-topbar';
      bar.innerHTML =
        '<div class="ya-brand"><img src="' + LOGO_SRC + '" onerror="this.style.display=\'none\'"><span>Youssef Academy</span></div>' +
        '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
          '<button type="button" class="ya-pill" id="yaWalletBtn">💳 <span id="yaBalText">0</span> جنيه</button>' +
          '<button type="button" class="ya-btn-gold" id="yaTopupOpenBtn">تحويل 010</button>' +
          '<button type="button" class="ya-pill" id="yaCartOpenBtn">🛒 السلة (<span id="yaCartCount">0</span>)</button>' +
        '</div>';
      document.body.insertBefore(bar, document.body.firstChild);

      document.getElementById('yaWalletBtn').onclick = function () { openModal('yaWalletModal'); };
      document.getElementById('yaTopupOpenBtn').onclick = openTopupFlow;
      document.getElementById('yaCartOpenBtn').onclick = function () { renderCartModal(); openModal('yaCartModal'); };
    }

    if (!document.getElementById('yaCartModal')) {
      var cm = document.createElement('div');
      cm.id = 'yaCartModal';
      cm.className = 'ya-drawer';
      cm.innerHTML = '<div class="ya-modal"><div style="display:flex;justify-content:space-between;align-items:center"><h3>🛒 سلة الشراء</h3><button type="button" onclick="yaCloseModals()">✕</button></div><div id="yaCartBody"></div></div>';
      document.body.appendChild(cm);
    }

    if (!document.getElementById('yaWalletModal')) {
      var wm = document.createElement('div');
      wm.id = 'yaWalletModal';
      wm.className = 'ya-drawer';
      wm.innerHTML =
        '<div class="ya-modal">' +
          '<div style="display:flex;justify-content:space-between;align-items:center"><h3>💳 محفظتي</h3><button type="button" onclick="yaCloseModals()">✕</button></div>' +
          '<p>الرصيد الحالي: <strong id="yaModalBal">0</strong> جنيه</p>' +
          '<button type="button" class="ya-btn-gold" style="width:100%" id="yaModalTopupBtn">📲 شحن عبر فودافون كاش (' + VF_NUMBER + ')</button>' +
          '<div id="yaAdminTopups" style="margin-top:14px"></div>' +
        '</div>';
      document.body.appendChild(wm);
      document.getElementById('yaModalTopupBtn').onclick = openTopupFlow;
    }

    setCart(getCart());
  }

  window.yaCloseModals = function () {
    ['yaCartModal', 'yaWalletModal'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
  };

  function openModal(id) {
    window.yaCloseModals();
    var el = document.getElementById(id);
    if (el) el.style.display = 'flex';
  }

  async function openTopupFlow() {
    var u = currentUser();
    if (!u || !window.db) { alert('سجل دخول الأول'); return; }
    var amt = Number(prompt('حوّل أولاً على فودافون كاش ' + VF_NUMBER + '\nاكتب المبلغ بالجنيه:', '50'));
    if (!amt || amt < 1) return;
    var sender = prompt('رقم المحفظة اللي حوّلت منها:', currentPhone(u)) || currentPhone(u);
    var ref = 'YA-' + Math.floor(100000 + Math.random() * 900000);

    await db.collection('topupRequests').add({
      uid: u.uid,
      phone: currentPhone(u),
      senderPhone: sender,
      amount: amt,
      toNumber: VF_NUMBER,
      refCode: ref,
      status: 'pending',
      time: Date.now()
    });

    alert('طلبك في الوصول إليك خلال دقائق ✅\nكود المتابعة: ' + ref + '\nأول ما أؤكد وصول الفلوس على ' + VF_NUMBER + ' هينزل الرصيد في محفظتك وتشتري وتفتح براحتك.');
  }

  function renderCartModal() {
    var body = document.getElementById('yaCartBody');
    if (!body) return;
    var items = getCart();
    if (!items.length) {
      body.innerHTML = '<p>السلة فاضية. أضف كورسات أو كتب عشان تحسب الإجمالي.</p>';
      return;
    }
    var total = items.reduce(function (s, x) { return s + Number(x.price || 0); }, 0);
    body.innerHTML =
      items.map(function (x, i) {
        return '<div class="ya-row"><div><b>' + x.t + '</b><br><small>' + x.price + ' جنيه</small></div><button type="button" data-del="' + i + '">حذف</button></div>';
      }).join('') +
      '<p><b>الإجمالي: ' + total + ' جنيه</b></p>' +
      '<button type="button" id="yaBuyCartBtn" style="width:100%;padding:11px;border:0;border-radius:10px;background:#1f7a4c;color:#fff;font-weight:700;cursor:pointer">شراء من رصيد المحفظة وفتح فوراً</button>';

    body.querySelectorAll('[data-del]').forEach(function (btn) {
      btn.onclick = function () {
        var next = getCart();
        next.splice(Number(btn.getAttribute('data-del')), 1);
        setCart(next);
      };
    });

    document.getElementById('yaBuyCartBtn').onclick = function () { buyCartNow(items, total); };
  }

  async function buyCartNow(items, total) {
    var u = currentUser();
    if (!u || !window.db) { alert('سجل دخول الأول'); return; }
    var userRef = db.collection('users').doc(u.uid);
    var phone = currentPhone(u);

    try {
      await db.runTransaction(async function (tx) {
        var snap = await tx.get(userRef);
        var bal = Number((snap.exists && snap.data().walletBalance) || 0);
        if (bal < total) throw new Error('LOW_BAL');

        tx.set(userRef, { walletBalance: bal - total }, { merge: true });
        items.forEach(function (item) {
          tx.set(db.collection('purchases').doc(u.uid + '_' + item.id), {
            uid: u.uid,
            phone: phone,
            book: item.id,
            title: item.t,
            price: Number(item.price || 0),
            unlocked: true,
            paidVia: 'wallet_cart',
            time: Date.now()
          }, { merge: true });
        });
        tx.set(db.collection('walletTx').doc(), {
          uid: u.uid,
          type: 'cart_purchase',
          amount: -total,
          time: Date.now()
        });
      });

      setCart([]);
      window.yaCloseModals();
      alert('تم الخصم من رصيدك والفتح التلقائي تم ✅');
      if (typeof window.show === 'function') window.show();
    } catch (e) {
      if (e.message === 'LOW_BAL') {
        alert('رصيدك مش كافي. دوس "تحويل 010" واشحن محفظتك الأول.');
      } else {
        alert('مشكلة: ' + e.message);
      }
    }
  }

  function bindAdminTopups(phone) {
    var box = document.getElementById('yaAdminTopups');
    if (!box || !window.db) return;
    if (phone !== VF_NUMBER) { box.innerHTML = ''; return; }

    db.collection('topupRequests').where('status', '==', 'pending').onSnapshot(function (s) {
      if (s.empty) { box.innerHTML = '<small>لا توجد طلبات شحن معلقة.</small>'; return; }
      box.innerHTML = '<h4>طلبات شحن للموافقة:</h4>';
      s.forEach(function (doc) {
        var t = doc.data();
        var row = document.createElement('div');
        row.className = 'ya-row';
        row.innerHTML = '<div><b>' + t.amount + ' جنيه</b><br><small>' + (t.phone || '') + ' | ' + (t.refCode || '') + '</small></div>';
        var ok = document.createElement('button');
        ok.textContent = 'تأكيد الوصول';
        ok.style.cssText = 'background:#16a34a;color:#fff;border:0;border-radius:8px;padding:6px 10px;cursor:pointer';
        ok.onclick = async function () {
          var uRef = db.collection('users').doc(t.uid);
          await db.runTransaction(async function (tx) {
            var snap = await tx.get(uRef);
            var cur = Number((snap.exists && snap.data().walletBalance) || 0);
            tx.set(uRef, { walletBalance: cur + Number(t.amount || 0) }, { merge: true });
            tx.update(db.collection('topupRequests').doc(doc.id), { status: 'done', doneAt: Date.now() });
            tx.set(db.collection('walletTx').doc(), { uid: t.uid, type: 'topup', amount: Number(t.amount || 0), refCode: t.refCode || '', time: Date.now() });
          });
          alert('تم تحويل الرصيد للطالب ✅');
        };
        row.appendChild(ok);
        box.appendChild(row);
      });
    });
  }

  function decorateCards() {
    document.querySelectorAll('.box, .card, .book').forEach(function (el) {
      if (!el.closest('#yaCartModal, #yaWalletModal')) el.classList.add('ya-card-enhance');
    });
  }

  function initAuthListener() {
    if (!window.firebase || !firebase.auth || !window.db) { setTimeout(initAuthListener, 400); return; }
    firebase.auth().onAuthStateChanged(function (u) {
      if (!u) return;
      bindAdminTopups(currentPhone(u));
      db.collection('users').doc(u.uid).onSnapshot(function (doc) {
        var bal = Number((doc.exists && doc.data().walletBalance) || 0);
        var b1 = document.getElementById('yaBalText');
        var b2 = document.getElementById('yaModalBal');
        if (b1) b1.textContent = bal;
        if (b2) b2.textContent = bal;
      });
    });
  }

  function boot() {
    ensureTopbarAndModals();
    decorateCards();
    initAuthListener();
    setInterval(decorateCards, 1500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
