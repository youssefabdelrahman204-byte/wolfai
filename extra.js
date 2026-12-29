(function(){
var m=document.querySelector('link[rel="manifest"]');
if(!m){m=document.createElement('link');m.rel='manifest';document.head.appendChild(m)}
m.href='manifest.json?v=2';
var ic=document.querySelector('link[rel="icon"]');
if(!ic){ic=document.createElement('link');ic.rel='icon';document.head.appendChild(ic)}
ic.href='IMG-20261229-WA0007.jpg';
setInterval(function(){
 document.querySelectorAll('img').forEach(function(im){
  if(im.src.includes('postimg')||im.src.includes('WA0009'))
   im.src='IMG-20261229-WA0007.jpg'})},1000);
function start(){
 if(!window.db)return setTimeout(start,500);
 rating();forgot();cont();questions();
}
function rating(){
 var wrap=document.getElementById('menuRateBox');
 if(!wrap)return setTimeout(rating,500);
 var cats=[['content','📚 محتوى المنصة'],['method','🎓 طريقة الشرح'],['design','🎨 شكل وعرض المنصة']];
 var mine={content:0,method:0,design:0};
 var box=document.createElement('div');box.className='box';
 box.innerHTML='<h3>⭐ قيّم منصة الفكرة</h3><div id="rateAvg" style="font-size:19px;font-weight:bold">لسه مفيش تقييمات</div><div id="rateRows"></div>'+
 '<textarea id="rateText" placeholder="اكتب رأيك في المنصة" style="width:100%;box-sizing:border-box;padding:10px;margin:8px 0;border-radius:10px;border:1px solid #ccc"></textarea>'+
 '<button id="sendRate" style="background:#f59e0b">⭐ ابعت تقييمك</button>'+
 '<h4>💬 آراء الطلبة</h4><div id="rateList">لسه مفيش آراء</div>';
 wrap.appendChild(box);
 var rows=document.getElementById('rateRows');
 cats.forEach(function(cat){
  var row=document.createElement('div');
  row.style.cssText='display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #eee';
  row.innerHTML='<b>'+cat[1]+'</b>';
  var stars=document.createElement('div');
  for(var i=1;i<=5;i++)(function(n){
   var s=document.createElement('span');s.textContent='☆';
   s.style.cssText='font-size:30px;cursor:pointer;color:#f59e0b';
   s.onclick=function(){mine[cat[0]]=n;
    Array.from(stars.children).forEach(function(el,j){el.textContent=j<n?'★':'☆'})};
   stars.appendChild(s)})(i);
  row.appendChild(stars);rows.appendChild(row)});
 document.getElementById('sendRate').onclick=async function(){
  if(!window.user)return alert('سجل دخول الأول عشان تقيم');
  if(!mine.content||!mine.method||!mine.design)return alert('قيّم التلات حاجات بالنجوم الأول');
  var name='';
  try{var d=await db.collection('users').doc(user.uid).get();
   if(d.exists)name=d.data().name||''}catch(e){}
  await db.collection('ratings').doc(myPhone()).set({phone:myPhone(),name:name,
   content:mine.content,method:mine.method,design:mine.design,
   avg:(mine.content+mine.method+mine.design)/3,
   text:document.getElementById('rateText').value.trim(),time:Date.now()});
  alert('شكراً، تقييمك اتبعت ⭐')};
 db.collection('ratings').orderBy('time','desc').limit(100).onSnapshot(function(sn){
  var items=[];sn.forEach(function(d){var x=d.data();x.id=d.id;items.push(x)});
  if(items.length){
   var total=items.reduce(function(a,x){return a+(x.avg||0)},0)/items.length;
   var full=Math.round(total);
   document.getElementById('rateAvg').innerHTML='★'.repeat(full)+'☆'.repeat(5-full)+
    ' '+total.toFixed(1)+' من 5 ('+items.length+' تقييم)'}
  var list=document.getElementById('rateList');
  list.innerHTML=items.length?'':'لسه مفيش آراء';
  items.forEach(function(x){
   var d=document.createElement('div');
   d.style.cssText='border-bottom:1px solid #eee;padding:10px 0;text-align:right';
   d.innerHTML='<b>👤 '+(x.name||'طالب')+'</b> <span style="color:#f59e0b">'+
    '★'.repeat(Math.round(x.avg||0))+'☆'.repeat(5-Math.round(x.avg||0))+'</span>'+
    '<br><small>المحتوى '+x.content+' ⭐ | الشرح '+x.method+' ⭐ | الشكل '+x.design+' ⭐</small>'+
    (x.text?'<br>💬 '+x.text:'');
   if(window.admin){
    var del=document.createElement('button');
    del.textContent='🗑️ امسح الرأي';
    del.style.cssText='background:red;margin-top:5px;padding:6px 12px';
    del.onclick=function(){if(confirm('تمسح التقييم ده؟'))
     db.collection('ratings').doc(x.id).delete()};
    d.appendChild(del)}
   list.appendChild(d)})});
}
function forgot(){
 var page=document.getElementById('loginPage');
 if(!page||document.getElementById('forgotBtn'))return;
 var b=document.createElement('button');
 b.id='forgotBtn';b.textContent='🔑 نسيت كلمة السر';
 b.style.cssText='background:#fff;color:#2563eb;border:1px solid #bfdbfe;margin-top:10px';
 b.onclick=async function(){
  var phone=(document.getElementById('phone').value||'').trim();
  if(phone.length<10)phone=prompt('اكتب رقم موبايلك اللي سجلت بيه')||'';
  if(phone.length<10)return alert('اكتب رقم صح');
  await db.collection('passwordResets').add({phone:phone,time:Date.now()});
  alert('طلبك وصل لصاحب المنصة، هيكلمك واتساب على نفس الرقم')};
 (page.querySelector('.loginCard')||page).appendChild(b);
}
function cont(){
 var last=localStorage.getItem('lastBook');
 if(last&&!document.getElementById('continueBox')){
  var main=document.querySelector('main')||document.body;
  var c=document.createElement('div');c.id='continueBox';c.className='box';
  c.innerHTML='<h3>📖 أكمل من حيث وقفت</h3><p>'+last+'</p>';
  var go=document.createElement('button');go.textContent='▶️ افتح الكتاب ده';
  go.onclick=function(){
   var books=document.querySelectorAll('.book');
   for(var i=0;i<books.length;i++){
    var h=books[i].querySelector('h3');
    if(h&&h.textContent==last){
     books[i].scrollIntoView({behavior:'smooth'});
     var bs=books[i].querySelectorAll('button');
     for(var j=0;j<bs.length;j++)
      if(bs[j].textContent.includes('الدخول'))bs[j].click();
     return}}
   alert('الكتاب مش ظاهر دلوقتي، دور عليه في البحث')};
  c.appendChild(go);main.insertBefore(c,main.firstChild)}
 document.addEventListener('click',function(e){
  if(!e.target.closest)return;
  var b=e.target.closest('.book');
  if(b&&e.target.textContent.includes('الدخول')){
   var h=b.querySelector('h3');
   if(h)localStorage.setItem('lastBook',h.textContent)}},true);
}
function questions(){
 var items=[];
 db.collection('questions').orderBy('time','desc').limit(200).onSnapshot(function(sn){
  items=[];sn.forEach(function(d){var x=d.data();x.id=d.id;items.push(x)});paint()});
 function paint(){
  document.querySelectorAll('.book').forEach(function(book){
   var h=book.querySelector('h3');if(!h)return;
   var title=h.textContent;
   var wrap=book.querySelector('.qWrap');
   if(!wrap){
    wrap=document.createElement('div');wrap.className='qWrap';
    wrap.innerHTML='<button style="background:#0ea5c6;margin-top:8px">❓ اسأل عن الكتاب ده</button>'+
     '<div class="qBody" style="display:none;text-align:right"></div>';
    book.appendChild(wrap);
    wrap.querySelector('button').onclick=function(){
     var body=wrap.querySelector('.qBody');
     body.style.display=body.style.display=='none'?'block':'none'}}
   var body=wrap.querySelector('.qBody');
   var open=body.style.display!='none';
   var mine=items.filter(function(q){return q.book==title});
   body.innerHTML=mine.length?'':'<p>مفيش أسئلة لسه</p>';
   mine.forEach(function(q){
    var d=document.createElement('div');
    d.style.cssText='border-bottom:1px solid #eee;padding:8px 0';
    d.innerHTML='<b>👤 '+(q.name||'طالب')+'</b><br>❓ '+q.text+
     (q.reply?'<br><b style="color:#16a34a">💡 رد منصة الفكرة:</b> '+q.reply:'');
    if(window.admin){
     var r=document.createElement('button');
     r.textContent='💬 رد';r.style.cssText='background:#16a34a;margin:5px 0 0 5px;padding:6px 12px';
     r.onclick=function(){var t=prompt('اكتب ردك',q.reply||'');
      if(t!==null)db.collection('questions').doc(q.id).update({reply:t})};
     d.appendChild(r);
     var x=document.createElement('button');
     x.textContent='🗑️ امسح';x.style.cssText='background:red;margin-top:5px;padding:6px 12px';
     x.onclick=function(){if(confirm('تمسح السؤال؟'))
      db.collection('questions').doc(q.id).delete()};
     d.appendChild(x)}
    body.appendChild(d)});
   var input=document.createElement('input');
   input.placeholder='اكتب سؤالك هنا';
   input.style.cssText='width:100%;box-sizing:border-box;padding:10px;margin:8px 0;border-radius:10px;border:1px solid #ccc';
   body.appendChild(input);
   var send=document.createElement('button');
   send.textContent='ابعت السؤال';send.style.background='#2563eb';
   send.onclick=async function(){
    if(!window.user)return alert('سجل دخول الأول عشان تسأل');
    if(!input.value.trim())return alert('اكتب السؤال الأول');
    var name='';
    try{var doc=await db.collection('users').doc(user.uid).get();
     if(doc.exists)name=doc.data().name||''}catch(e){}
    await db.collection('questions').add({book:title,text:input.value.trim(),
     name:name,phone:myPhone(),reply:'',time:Date.now()});
    alert('سؤالك اتبعت')};
   body.appendChild(send);
   body.style.display=open?'block':'none'})}
 setInterval(function(){
  var need=false;
  document.querySelectorAll('.book').forEach(function(b){
   if(!b.querySelector('.qWrap'))need=true});
  if(need)paint()},3000);
}
start();
})();
