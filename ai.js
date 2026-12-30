(function () {
  var myName = '', history = [];

  // غيّر الرابط ده لو عملت Cloudflare Worker أو Firebase Function (اختياري)
  var PROXY_URL = '';

  function clean(t) {
    return (t || '')
      .replace(/[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function okArabic(t) {
    if (!t || t.length < 4) return false;
    var ar = (t.match(/[\u0600-\u06ff]/g) || []).length;
    var lat = (t.match(/[A-Za-z]/g) || []).length;
    return ar >= 4 && ar >= lat;
  }

  function smartFallback(q) {
    var n = (q || '').replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه').trim();
    if (/^(السلام|سلام|اهلا|ازيك|عامل ايه|هاي|مرحبا)/.test(n)) {
      return 'وعليكم السلام ورحمة الله وبركاته، أهلاً بيك في منصة الفكرة. أقدر أساعدك في إيه النهاردة؟';
    }
    if (n.includes('انت كويس') || n.includes('عامل ايه')) {
      return 'الحمد لله تمام، شكرًا لسؤالك. قولي تحب نبدأ بإيه؟';
    }
    if (n.includes('انت مين') || n.includes('اسمك')) {
      return 'أنا مساعد منصة الفكرة؛ أقدر أساعدك في الكتب والأبحاث والاختبارات واللايفات، وكمان أجاوبك على أسئلة عامة.';
    }
    if (n.includes('اشتري') || n.includes('ادفع') || n.includes('كاش')) {
      return 'الشراء سهل: اختار الكتاب واضغط شراء، وحوّل فودافون كاش على 01044031068، وبعد تأكيد الإدارة هيظهر في مشترياتك.';
    }
    if (n.includes('بحث')) {
      return 'تمام، قول لي البحث لمادة إيه وسنة كام وميعاد التسليم، وهنسجل التفاصيل دي.';
    }
    if (n.includes('جدول')) {
      return 'تمام، قول لي جدول أنهي سنة ومادة إيه عشان أقولك المتاح.';
    }
    if (n.includes('كتاب')) {
      return 'تمام، قول لي اسم الكتاب أو المادة والسنة الدراسية وأنا أساعدك تلاقيه.';
    }
    return 'وصلني سؤالك، بس الاتصال بالنموذج الخارجي بطيء دلوقتي. جرّب تبعته تاني أو حدد لو يخص كتاب أو بحث أو اختبار أو سؤال عام.';
  }

  function buildPrompt(q) {
    var booksList = (window.books || []).slice(0, 25).map(function (b) {
      return (b.t || '') + ' (' + (b.grade || '') + ' - ' + (b.subject || '') + ' - ' + (b.price ? b.price + ' ج' : 'مجاني') + ')';
    }).join(' | ');

    return [
      'أنت مساعد ذكي ومهذب داخل "منصة الفكرة / Wolf Books" التعليمية في مصر.',
      'رد بالعربية المصرية الواضحة والمختصرة بدون رموز غريبة أو حروف آسيوية.',
      'أجب عن أي سؤال سواء كان ترحيبًا، أو عن المنصة (الدفع فودافون كاش 01044031068، الكتب، الأبحاث، اللايفات)، أو معلومة عامة.',
      'اسم الطالب: ' + (myName || 'طالب'),
      'عينة من الكتب المتاحة: ' + (booksList || 'غير متاح حالياً'),
      'آخر الحوار: ' + (history.slice(-6).join(' || ') || 'لا يوجد'),
      'سؤال الطالب: ' + q
    ].join('\n');
  }

  async function callProxy(prompt) {
    var res = await fetch(PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: prompt })
    });
    if (!res.ok) throw new Error('proxy');
    var data = await res.json();
    return clean(data.reply || data.text || '');
  }

  async function callPollinations(prompt) {
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 9000);
    try {
      var url = 'https://text.pollinations.ai/' + encodeURIComponent(prompt) + '?model=openai';
      var res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error('poll');
      return clean(await res.text());
    } finally {
      clearTimeout(timer);
    }
  }

  async function askAI(q) {
    var prompt = buildPrompt(q);

    if (PROXY_URL) {
      try {
        var r0 = await callProxy(prompt);
        if (okArabic(r0)) return r0;
      } catch (e) {}
    }

    for (var i = 0; i < 2; i++) {
      try {
        var r1 = await callPollinations(prompt);
        if (okArabic(r1)) return r1;
      } catch (e) {}
    }

    return smartFallback(q);
  }

  function addMsg(t, me) {
    var m = document.getElementById('botMsgs');
    if (!m) return null;
    var d = document.createElement('div');
    d.style.cssText =
      'margin:8px 0;padding:10px 12px;border-radius:14px;max-width:88%;white-space:pre-wrap;line-height:1.8;' +
      (me ? 'background:#7c3aed;color:#fff;margin-right:auto' : 'background:#fff;border:1px solid #e2e8f0');
    d.textContent = t;
    m.appendChild(d);
    m.scrollTop = m.scrollHeight;
    return d;
  }

  setInterval(function () {
    try {
      var u = window.firebase && firebase.auth && firebase.auth().currentUser;
      if (u && !myName && window.db) {
        db.collection('users').doc(u.uid).get().then(function (d) {
          if (d.exists) myName = d.data().name || '';
        });
      }
    } catch (e) {}

    var oldBtn = document.getElementById('botSend');
    var inp = document.getElementById('botIn');
    if (!oldBtn || !inp || oldBtn.dataset.ai5) return;

    var newInp = inp.cloneNode(true);
    newInp.id = 'botIn';
    inp.replaceWith(newInp);

    var newBtn = oldBtn.cloneNode(true);
    newBtn.id = 'botSend';
    newBtn.dataset.ai5 = '1';
    oldBtn.replaceWith(newBtn);

    async function send() {
      var q = newInp.value.trim();
      if (!q) return;
      newInp.value = '';
      addMsg(q, true);
      var wait = addMsg('جاري التفكير...', false);
      var reply = await askAI(q);
      if (wait) wait.textContent = reply;
      history.push('الطالب: ' + q);
      history.push('المساعد: ' + reply);
      var m = document.getElementById('botMsgs');
      if (m) m.scrollTop = m.scrollHeight;
    }

    newBtn.onclick = send;
    newInp.onkeydown = function (e) {
      if (e.key === 'Enter') send();
    };
  }, 700);
})();
