// Wolf Books extras: كل الإضافات هنا، من غير ما نمس index.html
(function(){
var $=function(id){return document.getElementById(id)};
var main=document.querySelector('main');

// آخر كتاب + كتبي اللي اشتريتها، فوق خالص
var lastBox=document.createElement('div');
var myBox=document.createElement('div');
if(main){main.insertBefore(myBox,main.firstChild);main.insertBefore(lastBox,main.firstChild)}

function lastBook(){
var id=null;try{id=localStorage.getItem('lastBook')}catch(e){}
return books.find(function(x){return x.id==id});
}
function renderLast(){
var b=lastBook();
if(!b){lastBox.innerHTML='';return}
lastBox.innerHTML='';
var d=document.createElement('div');d.className='box';d.style.borderColor='#58b368';
var h=document.createElement('h3');h.textContent='📖 آخر كتاب كنت بتقراه';
var p=document.createElement('p');p.textContent=b.t+' | '+(b.grade||'')+' '+(b.subject||'');
var btn=document.createElement('button');btn.style.background='#58b368';
var owned=!b.price||admin||myBooks.includes(b.id);
if(owned){btn.textContent='أكمل القراءة على طول';btn.onclick=function(){openBook(b,btn)}}
else{btn.textContent='🛒 اشتري بـ '+b.price+' جنيه';btn.onclick=function(){buyBook(b)}}
d.appendChild(h);d.appendChild(p);d.appendChild(btn);lastBox.appendChild(d);
}
function renderMyBooks(){
var mine=books.filter(function(b){return myBooks.includes(b.id)});
if(!user||!mine.length){myBox.innerHTML='';return}
myBox.innerHTML='';
var d=document.createElement('div');d.className='box';d.style.borderColor='#f59e0b';
var h=document.createElement('h3');h.textContent='⭐ كتبي اللي اشتريتها ('+mine.length+')';
d.appendChild(h);
mine.forEach(function(b){
var btn=document.createElement('button');btn.textContent='📚 '+b.t;btn.style.background='#f59e0b';
btn.onclick=function(){openBook(b,btn)};d.appendChild(btn)});
myBox.appendChild(d);
}

// مشترياتي وآخر كتاب جوه قايمة التلات شرط
function openPurchases(){
var old=$('extraPurchases');if(old)old.remove();
var o=document.createElement('div');o.id='extraPurchases';
o.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.85);z-index:9999;overflow:auto;padding:20px';
var card=document.createElement('div');
card.style.cssText='background:#fff;border-radius:20px;padding:20px;max-width:520px;margin:30px auto;color:#000';
var h=document.createElement('h2');h.textContent='⭐ مشترياتي';card.appendChild(h);
var lb=lastBook();
if(lb){
var lh=document.createElement('h3');lh.textContent='📖 آخر كتاب كنت بتقراه';card.appendChild(lh);
var lbtn=document.createElement('button');lbtn.textContent=lb.t;lbtn.style.background='#58b368';
lbtn.onclick=function(){o.remove();openBook(lb,lbtn)};card.appendChild(lbtn);
}
var mine=books.filter(function(b){return myBooks.includes(b.id)});
var mh=document.createElement('h3');mh.textContent='الكتب اللي اشتريتها ('+mine.length+')';card.appendChild(mh);
if(!mine.length){
var p=document.createElement('p');p.textContent='لسه ما اشتريتش حاجة';card.appendChild(p);
}
mine.forEach(function(b){
var btn=document.createElement('button');btn.textContent='📚 '+b.t;btn.style.background='#f59e0b';
btn.onclick=function(){o.remove();openBook(b,btn)};card.appendChild(btn)});
var close=document.createElement('button');close.textContent='✖ اقفل';close.style.background='red';
close.onclick=function(){o.remove()};card.appendChild(close);
o.appendChild(card);document.body.appendChild(o);
}
function injectMenu(){
if($('extraPurchasesBtn'))return;
var btns=Array.prototype.slice.call(document.querySelectorAll('button'));
var anchor=btns.find(function(b){return b.textContent.includes('تقييم المنصة')})||
btns.find(function(b){return b.textContent.includes('الوضع الليلي')});
if(!anchor)return;
var btn=document.createElement('button');btn.id='extraPurchasesBtn';
btn.textContent='⭐ مشترياتي';
btn.style.cssText='background:#f59e0b;color:#fff';
btn.onclick=openPurchases;
anchor.after(btn);
}

// حفظ آخر كتاب أول ما يتفتح
var oldOpen=openBook;
openBook=async function(b,btn){
try{localStorage.setItem('lastBook',b.id)}catch(e){}
renderLast();
return oldOpen(b,btn);
};

// زرار تعديل الكتاب تحت كل كتاب
function addEditButtons(){
if(!admin)return;
document.querySelectorAll('#list .book').forEach(function(card){
if(card.querySelector('.extraEdit'))return;
var h=card.querySelector('h3');if(!h)return;
var b=books.find(function(x){return x.t==h.textContent.trim()});
if(!b)return;
var ed=document.createElement('button');ed.className='extraEdit';
ed.textContent='✏️ عدل الكتاب';ed.style.background='#f59e0b';
ed.onclick=async function(){
var t=prompt('اسم الكتاب',b.t);if(t===null)return;
var pr=prompt('السعر بالجنيه، صفر لو مجاني',b.price||0);if(pr===null)return;
var cv=prompt('لينك صورة الغلاف',b.c||'');if(cv===null)return;
var gr=prompt('السنة، اكتبها زي ما هي فوق بالظبط',b.grade||grade);if(gr===null)return;
var sb=prompt('المادة، اكتبها زي ما هي فوق بالظبط',b.subject||subject);if(sb===null)return;
var lk=prompt('لينك الكتاب أو الفيديو، سيبه فاضي لو ملف PDF مرفوع',b.l||'');if(lk===null)return;
try{await db.collection('books').doc(b.id).update({t:t,price:+pr||0,c:cv,grade:gr,subject:sb,l:lk});
alert('الكتاب اتعدل خلاص ✅')}catch(e){alert('حصلت مشكلة: '+e.message)}};
card.appendChild(ed);
});
}
var oldShow=show;
show=function(){oldShow();renderLast();renderMyBooks();addEditButtons();injectMenu()};
search.addEventListener('input',function(){setTimeout(function(){renderLast();renderMyBooks();addEditButtons()},50)});

// تعديل ومسح الاختبار
var oldDrawExams=drawExams;
drawExams=function(){
oldDrawExams();
if(!admin)return;
var l=exams.filter(function(e){return (!e.grade||e.grade==grade)&&(subject=='الكل'||!e.subject||e.subject==subject||e.subject=='الكل')});
var btns=Array.prototype.slice.call(examList.querySelectorAll('button'));
l.forEach(function(e,i){
var anchor=btns[i];if(!anchor)return;
var del=document.createElement('button');del.textContent='🗑️ امسح الاختبار';del.style.background='red';
del.onclick=async function(){if(!confirm('تمسح اختبار "'+e.title+'" خالص؟'))return;
await db.collection('exams').doc(e.id).delete();alert('اتمسح')};
var ed=document.createElement('button');ed.textContent='✏️ عدل الاختبار';ed.style.background='#f59e0b';
ed.onclick=async function(){
var t=prompt('اسم الاختبار',e.title);if(t===null)return;
var txt=e.questions.map(function(q){return [q.q].concat(q.opts).concat([q.ans+1]).join('|')}).join('\n');
var nt=prompt('الأسئلة، كل سؤال سطر: السؤال|اختيار1|اختيار2|اختيار3|اختيار4|رقم الصح',txt);
if(nt===null)return;
var lines=nt.trim().split('\n').filter(function(x){return x.trim()}),qs=[];
for(var j=0;j<lines.length;j++){var p=lines[j].split('|');
if(p.length!=6)return alert('السطر '+(j+1)+' ناقص، ما اتعدلش');
qs.push({q:p[0],opts:[p[1],p[2],p[3],p[4]],ans:+p[5]-1})}
try{await db.collection('exams').doc(e.id).update({title:t,questions:qs});alert('الاختبار اتعدل ✅')}
catch(err){alert('حصلت مشكلة: '+err.message)}};
anchor.after(del);anchor.after(ed);
});
};

// رفض طلب الشراء
loadOrders=function(){
db.collection('orders').where('status','==','pending').onSnapshot(function(s){
orders.innerHTML=s.empty?'مفيش طلبات':'';
s.forEach(function(d){var o=d.data(),div=document.createElement('div');div.className='person';
div.innerHTML='<b>'+o.title+'</b><br>'+o.phone+'<br>'+o.price+' جنيه';
var b=document.createElement('button');b.textContent='✅ الفلوس وصلت، افتحله';b.style.background='#16a34a';
b.onclick=async function(){await db.collection('purchases').add({uid:o.uid,phone:o.phone,book:o.book,title:o.title,time:Date.now()});
await db.collection('orders').doc(d.id).update({status:'done'});alert('اتفتح')};
var rej=document.createElement('button');rej.textContent='❌ ما حولش، ارفض الطلب';rej.style.background='red';
rej.onclick=async function(){if(!confirm('ترفض طلب '+o.phone+'؟'))return;
await db.collection('orders').doc(d.id).update({status:'rejected'});alert('الطلب اترفض')};
div.appendChild(b);div.appendChild(rej);orders.appendChild(div)})})};

// نسيت كلمة السر
if(!$('extraForgotBtn')){
var forgotBtn=document.createElement('button');forgotBtn.id='extraForgotBtn';
forgotBtn.textContent='نسيت كلمة السر؟';
forgotBtn.style.cssText='background:#fff;color:#1464d2;border:1px solid #cbd5e1';
forgotBtn.onclick=async function(){
var ph=phone.value.trim().replace(/\s/g,'');
if(ph.length<10)return alert('اكتب رقم هاتفك الأول في خانة رقم الهاتف');
try{await db.collection('resetRequests').add({phone:ph,status:'pending',time:Date.now()})}catch(e){}
ping('طلب نسيت كلمة السر من '+ph);
alert('طلبك وصل لصاحب المنصة، هيكلمك واتساب على رقمك');
window.open('https://wa.me/201044031068?text='+encodeURIComponent('أنا نسيت كلمة السر، رقمي '+ph),'_blank')};
if($('doLogin'))$('doLogin').after(forgotBtn);
}

// طلبات نسيت كلمة السر عندك انت
var resetsBox=null;
function makeResets(){
if(resetsBox)return;
resetsBox=document.createElement('div');resetsBox.className='box';resetsBox.style.borderColor='#f59e0b';
resetsBox.innerHTML='<h3>🔑 طلبات نسيت كلمة السر</h3><div id="extraResets">بيحمل...</div>';
var sec=$('secBooks');if(sec)sec.insertBefore(resetsBox,sec.firstChild);
db.collection('resetRequests').where('status','==','pending').onSnapshot(function(s){
var box=$('extraResets');box.innerHTML=s.empty?'مفيش طلبات':'';
s.forEach(function(d){var o=d.data(),div=document.createElement('div');div.className='person';
div.textContent='📱 رقم الطالب: '+o.phone;
var b=document.createElement('button');b.textContent='💬 كلمه واتساب';b.style.background='#25d366';
b.onclick=function(){window.open('https://wa.me/2'+o.phone+'?text='+encodeURIComponent('أهلا، انت طلبت تغيير كلمة السر في Wolf Books'),'_blank')};
var done=document.createElement('button');done.textContent='✅ خلصت معاه';done.style.background='#64748b';
done.onclick=function(){db.collection('resetRequests').doc(d.id).update({status:'done'})};
div.appendChild(b);div.appendChild(done);box.appendChild(div)})});
}

var wasAdmin=false;
setInterval(function(){
if(admin&&!wasAdmin){wasAdmin=true;makeResets();show();drawExams();loadOrders()}
if(!admin)wasAdmin=false;
renderLast();renderMyBooks();addEditButtons();injectMenu();
},1500);
})();
setInterval(function(){
document.querySelectorAll('button').forEach(function(b){
if(b.textContent.trim()=='نسيت كلمة السر؟')b.style.display='none';
});
},500);
