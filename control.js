(function(){
function start(){
 if(!window.db)return setTimeout(start,500);
 var sup=document.querySelector('.support');
 if(sup)sup.href='https://wa.me/201044031068?text='+encodeURIComponent('السلام عليكم، أنا من منصة الفكرة وعايز أسأل عن حاجة');
 var box=document.createElement('div');
 box.className='box';box.id='controlBox';box.style.display='none';
 box.style.borderColor='red';
 box.innerHTML='<h3>🎛️ جهاز التحكم</h3>'+
  '<h4>🔔 ابعت تنبيه للطلبة</h4>'+
  '<input id="notifTitle" placeholder="عنوان التنبيه" style="width:100%;padding:10px;margin:5px 0;border-radius:10px;border:1px solid #ccc">'+
  '<textarea id="notifBody" placeholder="اكتب التنبيه هنا" style="width:100%;padding:10px;margin:5px 0;border-radius:10px;border:1px solid #ccc"></textarea>'+
  '<button id="sendNotif" style="background:#f59e0b">🔔 ابعت التنبيه لكل الطلبة</button>'+
  '<div id="controlList">بيحمل...</div>';
 document.getElementById('sensorBox').after(box);
 document.getElementById('sendNotif').onclick=async function(){
  var t=document.getElementById('notifTitle').value.trim();
  var b=document.getElementById('notifBody').value.trim();
  if(!t&&!b)return alert('اكتب التنبيه الأول');
  await db.collection('notifications').add({title:t,body:b,time:Date.now()});
  document.getElementById('notifTitle').value='';
  document.getElementById('notifBody').value='';
  alert('التنبيه اتبعت، هيظهر عند كل الطلبة في الجرس 🔔')};
 var del=document.createElement('button');
 del.id='deleteMyAccount';del.textContent='🗑️ احذف حسابي نهائيًا';
 del.style.background='#fff';del.style.color='red';del.style.display='none';
 document.getElementById('logoutBtn').after(del);
 del.onclick=async function(){
  if(!confirm('متأكد؟ حسابك هيتمسح نهائيًا ومش هتعرف ترجعه'))return;
  try{
   await db.collection('users').doc(user.uid).delete();
   await db.collection('presence').doc(myPhone()).delete();
   await user.delete();
   alert('حسابك اتحذف');
  }catch(e){
   alert('لازم تسجل دخول من جديد الأول وبعدين تحذف، عشان الأمان');
   firebase.auth().signOut()}};
 setInterval(function(){
  box.style.display=window.admin?'block':'none';
  del.style.display=(window.user&&myPhone()!=OWNER)?'block':'none'},1000);
 var banned={};
 db.collection('bans').onSnapshot(function(s){
  banned={};s.forEach(function(d){banned[d.id]=true});
  if(window.user&&banned[myPhone()]&&myPhone()!=OWNER){
   alert('تم طردك من المنصة');
   firebase.auth().signOut()}
  draw()});
 var users=[];
 db.collection('users').orderBy('time','desc').limit(200).onSnapshot(function(s){
  users=[];s.forEach(function(d){var u=d.data();u.docId=d.id;users.push(u)});draw()});
 function draw(){
  var list=document.getElementById('controlList');
  if(!list)return;
  list.innerHTML=users.length?'':'مفيش حد سجل لسه';
  users.forEach(function(u){
   if(u.phone==OWNER)return;
   var div=document.createElement('div');div.className='person';
   div.innerHTML='<b>👤 '+(u.name||'من غير اسم')+'</b><br>📱 '+u.phone+
    '<br>'+(banned[u.phone]?'🚫 مطرود':'✅ يقدر يدخل');
   var btn=document.createElement('button');
   if(banned[u.phone]){
    btn.textContent='✅ فك الطرد';btn.style.background='#16a34a';
    btn.onclick=async function(){
     await db.collection('bans').doc(u.phone).delete();
     alert('اتفتحله الدخول تاني')}}
   else{
    btn.textContent='🚪 اطرده بره';btn.style.background='red';
    btn.onclick=async function(){
     if(!confirm('تطرد '+u.phone+'؟ هيخرج على طول'))return;
     await db.collection('bans').doc(u.phone).set({phone:u.phone,time:Date.now()});
     alert('اتطرد وهيخرج دلوقتي')}}
   div.appendChild(btn);
   var x=document.createElement('button');
   x.textContent='🗑️ احذف حسابه نهائيًا';x.style.background='#7f1d1d';
   x.onclick=async function(){
    if(!confirm('تحذف حساب '+u.phone+' نهائيًا؟ مش هيظهر عندك تاني ومش هيعرف يدخل'))return;
    await db.collection('bans').doc(u.phone).set({phone:u.phone,time:Date.now()});
    await db.collection('users').doc(u.docId).delete();
    await db.collection('presence').doc(u.phone).delete();
    alert('الحساب اتحذف من المنصة')};
   div.appendChild(x);list.appendChild(div)})}
}
start();
})();

(function(){
var LOGO='IMG-20261229-WA0007.jpg';
var man=document.querySelector('link[rel="manifest"]');
if(!man){man=document.createElement('link');man.rel='manifest';document.head.appendChild(man)}
man.href='manifest.json';
if('serviceWorker' in navigator){
 navigator.serviceWorker.register('sw.js').catch(function(){});
}
function fix(){
 document.title='منصة الفكرة';
 var icon=document.querySelector('link[rel="icon"]');
 if(!icon){icon=document.createElement('link');icon.rel='icon';document.head.appendChild(icon)}
 icon.href=LOGO;
 document.querySelectorAll('img').forEach(function(im){
  if(im.src.includes('postimg')||im.closest('.book')){
   if(!im.src.endsWith(LOGO))im.src=LOGO;
  }
 });
 var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 var n;
 while(n=walker.nextNode()){
  if(n.nodeValue.includes('Wolf Books')||n.nodeValue.includes('Youssef Academy')){
   n.nodeValue=n.nodeValue
    .replaceAll('منصة Wolf Books التعليمية','منصة الفكرة')
    .replaceAll('Wolf Books','منصة الفكرة')
    .replaceAll('Youssef Academy','منصة الفكرة')
    .replaceAll('🐺','💡');
  }
 }
}
fix();
new MutationObserver(fix).observe(document.body,{childList:true,subtree:true});
setInterval(fix,1000);
})();

(function(){
function bellStart(){
 if(!window.db)return setTimeout(bellStart,500);
 var btn=document.createElement('button');
 btn.id='bellBtn';
 btn.innerHTML='🔔<span id="bellCount" style="display:none;position:absolute;top:-5px;left:-5px;background:red;color:#fff;border-radius:50%;padding:2px 7px;font-size:12px">0</span>';
 btn.style.cssText='position:fixed;top:15px;left:82px;z-index:9999;width:52px;height:52px;border-radius:50%;background:#fff;font-size:24px;box-shadow:0 2px 10px rgba(0,0,0,.25)';
 document.body.appendChild(btn);
 var panel=document.createElement('div');
 panel.id='bellPanel';
 panel.style.cssText='display:none;position:fixed;top:75px;left:15px;right:15px;max-width:420px;z-index:9999;background:#fff;border-radius:16px;box-shadow:0 4px 20px rgba(0,0,0,.3);padding:15px;max-height:70vh;overflow:auto;text-align:right';
 panel.innerHTML='<h3>🔔 التنبيهات</h3><div id="bellList">مفيش تنبيهات لسه</div>';
 document.body.appendChild(panel);
 var items=[];
 btn.onclick=function(){
  panel.style.display=panel.style.display=='none'?'block':'none';
  if(panel.style.display=='block'&&items.length){
   localStorage.setItem('notifSeen',items[0].time);
   drawBell()}};
 function drawBell(){
  var seen=+localStorage.getItem('notifSeen')||0;
  var unread=items.filter(function(x){return x.time>seen}).length;
  var c=document.getElementById('bellCount');
  c.textContent=unread;
  c.style.display=unread?'block':'none';
  var list=document.getElementById('bellList');
  list.innerHTML=items.length?'':'مفيش تنبيهات لسه';
  items.forEach(function(x){
   var d=document.createElement('div');
   d.style.cssText='border-bottom:1px solid #eee;padding:10px 0';
   d.innerHTML='<b>'+(x.title||'تنبيه')+'</b><br>'+(x.body||'')+
    '<br><small style="color:#888">'+new Date(x.time).toLocaleString('ar-EG')+'</small>';
   if(window.admin){
    var e=document.createElement('button');
    e.textContent='✏️ عدل';e.style.cssText='background:#2563eb;margin:5px 0 0 5px;padding:6px 12px';
    e.onclick=async function(){
     var t=prompt('عنوان التنبيه',x.title||'');
     if(t===null)return;
     var b=prompt('نص التنبيه',x.body||'');
     if(b===null)return;
     await db.collection('notifications').doc(x.id).update({title:t,body:b});
     alert('التنبيه اتعدل عند الكل')};
    d.appendChild(e);
    var del=document.createElement('button');
    del.textContent='🗑️ امسح';del.style.cssText='background:red;margin-top:5px;padding:6px 12px';
    del.onclick=async function(){
     if(!confirm('تمسح التنبيه ده من عند الكل؟'))return;
     await db.collection('notifications').doc(x.id).delete();
     alert('التنبيه اتمسح')};
    d.appendChild(del)}
   list.appendChild(d)})}
 db.collection('notifications').orderBy('time','desc').limit(30)
  .onSnapshot(function(s){
   items=[];s.forEach(function(d){var x=d.data();x.id=d.id;items.push(x)});drawBell()});
 setInterval(drawBell,2000);
}
bellStart();
})();
