(function () {
  var CART_KEY = 'wolf_cart_v1';
  var VF_CASH = '01044031068';

  function loadCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); }
    catch (e) { return []; }
  }

  function saveCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    window.cartItems = items;
    renderCart();
  }

  window.addToCart = function (item) {
    var items = loadCart();
    var id = item.id || item.t;
    if (!items.some(function (x) { return (x.id || x.t) === id; })) {
      items.push({ id: id, t: item.t || item.title || 'كتاب', price: Number(item.price || 0) });
      saveCart(items);
    }
  };

  function ensureCartBox() {
    var box = document.getElementById('cartBox');
    if (box) return box;
    var main = document.querySelector('main') || document.body;
    box = document.createElement('div');
    box.id = 'cartBox';
    box.className = 'box';
    box.style.display = 'none';
    main.insertBefore(box, main.firstChild);
    return box;
  }

  function renderCart() {
    var box = ensureCartBox();
    var items = loadCart();
    var badge = document.getElementById('cartCount');
    if (badge) badge.textContent = items.length;

    if (!items.length) {
      box.innerHTML = '<h3>🛒 سلة الشراء</h3><p>السلة فاضية.</p>';
      return;
    }

    var total = items.reduce(function (s, x) { return s + Number(x.price || 0); }, 0);
    box.innerHTML =
      '<h3>🛒 سلة الشراء</h3>' +
      items.map(function (x, i) {
        return '<div class="person"><b>' + x.t + '</b> — ' + x.price + ' جنيه ' +
          '<button type="button" data-rm="' + i + '" style="background:#dc2626;margin-top:6px">شيل من السلة</button></div>';
      }).join('') +
      '<p><b>الإجمالي: ' + total + ' جنيه</b></p>' +
      '<button type="button" id="walletBuyCartBtn" style="background:#16a34a">✅ اشتري اللي في السلة (من المحفظة)</button>';

    box.querySelectorAll('[data-rm]').forEach(function (btn) {
      btn.onclick = function () {
        var idx = Number(btn.getAttribute('data-rm'));
        var next = loadCart();
        next.splice(idx, 1);
        saveCart(next);
      };
    });

    var buyBtn = document.getElementById('walletBuyCartBtn');
    if (buyBtn) buyBtn.onclick = function () { checkoutCart(items, total); };
  }

  async function checkoutCart(items, total) {
    var u = window.firebase && firebase.auth && firebase.auth().currentUser;
    if (!u || !window.db) { alert('سجل دخول الأول'); return; }
    if (total <= 0) return;

    var bal = window.walletAPI && window.walletAPI.getBalance ? Number(window.walletAPI.getBalance()) : 0;
    if (bal < total) {
      alert('رصيد محفظتك (' + bal + ' جنيه) أقل من الإجمالي (' + total + ' جنيه). حوّل على فودافون كاش ' + VF_CASH + ' واشحن المحفظة الأول.');
      return;
    }

    if (!confirm('تأكيد شراء السلة بـ ' + total + ' جنيه من رصيد محفظتك (' + bal + ' جنيه)؟')) return;

    var phone = u.email ? u.email.split('@')[0] : '';
    var userRef = db.collection('users').doc(u.uid);

    try {
      await db.runTransaction(async function (tx) {
        var snap = await tx.get(userRef);
        var cur = Number((snap.exists && snap.data().walletBalance) || 0);
        if (cur < total) throw new Error('NO_BALANCE');

        tx.set(userRef, { walletBalance: cur - total }, { merge: true });
        items.forEach(function (item) {
          tx.set(db.collection('purchases').doc(u.uid + '_' + item.id), {
            uid: u.uid, phone: phone, book: item.id, title: item.t,
            price: item.price, paidVia: 'wallet_cart', time: Date.now()
          }, { merge: true });
        });
        tx.set(db.collection('walletTx').doc(), {
          uid: u.uid, type: 'cart_purchase', count: items.length, amount: -total, time: Date.now()
        });
      });

      saveCart([]);
      if (typeof window.ping === 'function') window.ping('شراء سلة من المحفظة (' + total + ' ج) من ' + phone);
      alert('تم الشراء من المحفظة بنجاح ✅');
    } catch (e) {
      alert(e.message === 'NO_BALANCE' ? 'رصيدك غير كافي.' : 'حصلت مشكلة: ' + e.message);
    }
  }

  window.toggleCart = function () {
    var box = ensureCartBox();
    box.style.display = box.style.display === 'none' ? 'block' : 'none';
    renderCart();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderCart);
  } else {
    renderCart();
  }
})();
