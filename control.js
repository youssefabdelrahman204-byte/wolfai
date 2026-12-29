(function(){
var s=document.createElement('style');
s.textContent='#sensorBox,#controlBox,#logoutBtn,#deleteMyAccount{display:none!important}body.dark{background:#0f172a!important;color:#e2e8f0!important}body.dark .box,body.dark .book,body.dark .person,body.dark .stat{background:#1e293b!important;color:#e2e8f0!important}body.dark input,body.dark textarea{background:#0f172a!important;color:#fff!important}';
document.head.appendChild(s);
var ex=document.createElement('script');ex.src='extra.js?v=1';document.head.appendChild(ex);
function fix(){
 document.title='منصة الفكرة';
 document.querySelectorAll('img').forEach(function(im){
  if(im.src.includes('postimg')||im.closest('.book'))im.src='IMG-20261229-WA0007.jpg'});
 var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
 while(n=w.nextNode()){
  if(n.nodeValue.includes('Wolf Books')||n.nodeValue.includes('Youssef Academy'))
   n.nodeValue=n.nodeValue.replaceAll('منصة Wolf Books التعليمية','منصة الفكرة')
   .replaceAll('Wolf Books','منصة الفكرة').replaceAll('Youssef Academy','منصة الفكرة')
   .replaceAll('🐺','💡')}}
fix();setInterval(fix,1000);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){});
function start(){
 if(!window.db||!document.getElementById('sensorBox'))return setTimeout(start,500);
 var sup=document.querySelector('.support');
 if(sup)sup.href='https://wa.me/201044031068';
 var box=document.createElement('div');
 box.className='box';box.id='controlBox';box.style.borderColor='red';
 box.innerHTML='<h3>🎛️ جهاز التحكم</h3><h4>🔔 ابعت تنبيه للطلبة</h4>'+
 '<input id="notifTitle" placeholder="عنوان التنبيه" style="width:100%;padding:10px;margin:5px 0;border-radius:10px;border:1px solid #ccc">'+
 '<textarea id="notifBody" placeholder="اكتب التنبيه هنا" style="width:100%;padding:10px;margin:5px 0;border-radius:10px;border:1px solid #ccc"></textarea>'+
 '<button id="sendNotif" style="background:#f59e0b">🔔 ابعت التنبيه لكل الطلبة</button>'+
 '<h4>🔑 طلبات نسيت كلمة السر</h4><div id="resetList">مفيش طلبات</div>'+
 '<h4>👥 الحسابات: اطرد أو احذف أي حساب</h4><div id="controlList">بيحمل...</div>';
 document.getElementById('sensorBox').after(box);
 document.getElementById('sendNotif').onclick=async function(){
  if(!window.admin)return;
  var t=document.getElementById('notifTitle').value.trim();
  var b=document.getElementById('notifBody').value.trim();
  if(!t&&!b)return alert('اكتب التنبيه الأول');
  await db.collection('notifications').add({title:t,body:b,time:Date.now()});
  document.getElementById('notifTitle').value='';
  document.getElementById('notifBody').value='';
  alert('التنبيه اتبعت 🔔')};
 db.collection('passwordResets').orderBy('time','desc').limit(50).onSnapshot(function(sn){
  var list=document.getElementById('resetList');if(!list)return;
  list.innerHTML=sn.empty?'مفيش طلبات':'';
  sn.forEach(function(d){var x=d.data();
   var div=document.createElement('div');div.className='person';
   div.innerHTML='<b>📱 '+x.phone+'</b>';
   var wa=document.createElement('button');
   wa.textContent='💬 كلمه واتساب';wa.style.background='#16a34a';
   wa.onclick=function(){window.open('https://wa.me/2'+x.phone,'_blank')};
   div.appendChild(wa);
   var done=document.createElement('button');
   done.textContent='✅ امسح الطلب';done.style.background='#64748b';
   done.onclick=function(){db.collection('passwordResets').doc(d.id).delete()};
   div.appendChild(done);list.appendChild(div)})});
 var del=document.createElement('button');
 del.id='deleteMyAccount';del.style.cssText='display:none!important';
 document.getElementById('logoutBtn').after(del);
 del.onclick=async function(){
  if(!confirm('متأكد؟ حسابك هيتمسح نهائيًا'))return;
  try{await db.collection('users').doc(user.uid).delete();
   await db.collection('presence').doc(myPhone()).delete();
   await user.delete();alert('حسابك اتحذف')}
  catch(e){alert('سجل دخول من جديد الأول');firebase.auth().signOut()}};
 setInterval(function(){
  var sensor=document.getElementById('sensorBox');
  if(sensor)sensor.style.setProperty('display',window.admin?'block':'none','important');
  box.style.setProperty('display',window.admin?'block':'none','important')},500);
 var banned={},users=[];
 db.collection('bans').onSnapshot(function(sn){
  banned={};sn.forEach(function(d){banned[d.id]=true});
  if(window.user&&banned[myPhone()]&&myPhone()!=OWNER){
   alert('تم طردك من المنصة');firebase.auth().signOut()}
  draw()});
 db.collection('users').orderBy('time','desc').limit(200).onSnapshot(function(sn){
  users=[];sn.forEach(function(d){var u=d.data();u.docId=d.id;users.push(u)});draw()});
 function draw(){
  var list=document.getElementById('controlList');if(!list)return;
  list.innerHTML=users.length?'':'مفيش حد سجل لسه';
  users.forEach(function(u){
   if(u.phone==OWNER)return;
   var div=document.createElement('div');div.className='person';
   div.innerHTML='<b>👤 '+(u.name||'من غير اسم')+'</b><br>📱 '+u.phone+
    '<br>'+(banned[u.phone]?'🚫 مطرود':'✅ يقدر يدخل');
   var btn=document.createElement('button');
   btn.textContent=banned[u.phone]?'✅ فك الطرد':'🚪 اطرده بره';
   btn.style.background=banned[u.phone]?'#16a34a':'red';
   btn.onclick=async function(){
    if(!window.admin)return;
    if(banned[u.phone])await db.collection('bans').doc(u.phone).delete();
    else{if(!confirm('تطرد '+u.phone+'؟'))return;
     await db.collection('bans').doc(u.phone).set({phone:u.phone,time:Date.now()})}};
   div.appendChild(btn);
   var x=document.createElement('button');
   x.textContent='🗑️ احذف حسابه نهائيًا';x.style.background='#7f1d1d';
   x.onclick=async function(){
    if(!window.admin||!confirm('تحذف حساب '+u.phone+' نهائيًا؟'))return;
    await db.collection('bans').doc(u.phone).set({phone:u.phone,time:Date.now()});
    await db.collection('users').doc(u.docId).delete();
    await db.collection('presence').doc(u.phone).delete();
    alert('الحساب اتحذف')};
   div.appendChild(x);list.appendChild(div)})}
 bell();menu(box,del);
}
function bell(){
 var btn=document.createElement('button');
 btn.innerHTML='🔔<span id="bellCount" style="display:none;position:absolute;top:-5px;left:-5px;background:red;color:#fff;border-radius:50%;padding:2px 7px;font-size:12px">0</span>';
 btn.style.cssText='position:fixed;top:15px;left:82px;z-index:9999;width:52px;height:52px;border-radius:50%;background:#fff;font-size:24px;box-shadow:0 2px 10px rgba(0,0,0,.25)';
 document.body.appendChild(btn);
 var panel=document.createElement('div');
 panel.style.cssText='display:none;position:fixed;top:75px;left:15px;right:15px;max-width:420px;z-index:9999;background:#fff;border-radius:16px;box-shadow:0 4px 20px rgba(0,0,0,.3);padding:15px;max-height:70vh;overflow:auto;text-align:right';
 panel.innerHTML='<h3>🔔 التنبيهات</h3><div id="bellList">مفيش تنبيهات لسه</div>';
 document.body.appendChild(panel);
 var items=[];
 btn.onclick=function(){
  panel.style.display=panel.style.display=='none'?'block':'none';
  if(panel.style.display=='block'&&items.length){
   localStorage.setItem('notifSeen',items[0].time);drawBell()}};
 function drawBell(){
  var seen=+localStorage.getItem('notifSeen')||0;
  var unread=items.filter(function(x){return x.time>seen}).length;
  var c=document.getElementById('bellCount');
  c.textContent=unread;c.style.display=unread?'block':'none';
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
     var t=prompt('عنوان التنبيه',x.title||'');if(t===null)return;
     var b=prompt('نص التنبيه',x.body||'');if(b===null)return;
     await db.collection('notifications').doc(x.id).update({title:t,body:b})};
    d.appendChild(e);
    var del=document.createElement('button');
    del.textContent='🗑️ امسح';del.style.cssText='background:red;margin-top:5px;padding:6px 12px';
    del.onclick=async function(){
     if(confirm('تمسح التنبيه من عند الكل؟'))
      await db.collection('notifications').doc(x.id).delete()};
    d.appendChild(del)}
   list.appendChild(d)})}
 db.collection('notifications').orderBy('time','desc').limit(30).onSnapshot(function(sn){
  items=[];sn.forEach(function(d){var x=d.data();x.id=d.id;items.push(x)});drawBell()});
 setInterval(drawBell,2000);
}
function menu(control,sensorDel){
 var sensor=document.getElementById('sensorBox');
 var logout=document.getElementById('logoutBtn');
 var btn=document.createElement('button');btn.textContent='☰';
 btn.style.cssText='position:fixed;top:15px;right:15px;z-index:10001;width:52px;height:52px;border-radius:50%;background:#0b2a5b;color:#fff;font-size:26px';
 document.body.appendChild(btn);
 var shade=document.createElement('div');
 shade.style.cssText='display:none;position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:10002';
 document.body.appendChild(shade);
 var drawer=document.createElement('div');
 drawer.style.cssText='position:fixed;top:0;right:0;bottom:0;width:86%;max-width:380px;background:#f4f7fb;z-index:10003;overflow:auto;padding:18px;box-sizing:border-box;transform:translateX(110%);transition:.3s;text-align:right';
 drawer.innerHTML='<button id="menuClose" style="background:#fff;color:#111;width:44px;height:44px;border-radius:50%">✕</button>'+
 '<div style="background:#0b2a5b;color:#fff;border-radius:18px;padding:18px;margin:12px 0;text-align:center"><div style="font-size:46px">👤</div>'+
 '<h3 id="menuName">الملف الشخصي</h3><div id="menuPhone"></div></div>'+
 '<div id="profileEdit" style="background:#fff;border-radius:16px;padding:14px;margin:10px 0"><h4>✏️ تعديل الملف الشخصي</h4>'+
 '<label>الاسم</label><input id="editName" style="width:100%;box-sizing:border-box;padding:11px;margin:5px 0 10px;border-radius:10px;border:1px solid #ccc">'+
 '<label>رقم الموبايل</label><input id="editPhone" type="tel" style="width:100%;box-sizing:border-box;padding:11px;margin:5px 0 10px;border-radius:10px;border:1px solid #ccc">'+
 '<button id="saveProfile" style="background:#2563eb">💾 احفظ الاسم والرقم</button></div>'+
 '<button id="menuLogin" style="background:#16a34a;margin:6px 0">🔑 تسجيل الدخول</button>'+
 '<button id="menuDark" style="background:#111827;margin:6px 0">🌙 الوضع الليلي</button>'+
 '<button id="menuControl" style="background:red;margin:6px 0;display:none">🎛️ جهاز التحكم</button>'+
 '<div id="menuControlBox" style="display:none"></div>'+
 '<button id="menuRate" style="background:#f59e0b;margin:6px 0">⭐ تقييم المنصة وآراء الطلبة</button>'+
 '<div id="menuRateBox" style="display:none"></div>'+
 '<button id="menuLogout" style="background:#fff;color:red;margin:6px 0">🚪 تسجيل الخروج</button>'+
 '<button id="menuDelete" style="background:#fff;color:red;margin:6px 0">🗑️ احذف حسابي نهائيًا</button>';
 document.body.appendChild(drawer);
 var wrap=document.getElementById('menuControlBox');
 var orders=document.getElementById('ordersBox');
 if(orders)wrap.appendChild(orders);
 wrap.appendChild(control);wrap.appendChild(sensor);
 function close(){drawer.style.transform='translateX(110%)';shade.style.display='none'}
 btn.onclick=function(){drawer.style.transform='translateX(0)';shade.style.display='block'};
 shade.onclick=close;document.getElementById('menuClose').onclick=close;
 if(localStorage.getItem('darkMode')=='1'){document.body.classList.add('dark');
  document.getElementById('menuDark').textContent='☀️ الوضع النهاري'}
 document.getElementById('menuDark').onclick=function(){
  var on=document.body.classList.toggle('dark');
  localStorage.setItem('darkMode',on?'1':'0');
  this.textContent=on?'☀️ الوضع النهاري':'🌙 الوضع الليلي'};
 document.getElementById('saveProfile').onclick=async function(){
  if(!window.user)return alert('سجل دخول الأول');
  var name=document.getElementById('editName').value.trim();
  var phone=document.getElementById('editPhone').value.trim();
  if(!name||!phone)return alert('اكتب الاسم والرقم');
  await db.collection('users').doc(user.uid).set({name:name,phone:phone},{merge:true});
  document.getElementById('menuName').textContent=name;
  document.getElementById('menuPhone').textContent='📱 '+phone;
  alert('اتحفظ ✅')};
 document.getElementById('menuControl').onclick=function(){
  if(window.admin)wrap.style.display=wrap.style.display=='none'?'block':'none'};
 document.getElementById('menuRate').onclick=function(){
  var b=document.getElementById('menuRateBox');
  b.style.display=b.style.display=='none'?'block':'none'};
 document.getElementById('menuLogin').onclick=function(){close();
  var lp=document.getElementById('loginPage');if(lp)lp.style.display='block'};
 document.getElementById('menuLogout').onclick=function(){close();logout.click()};
 document.getElementById('menuDelete').onclick=function(){sensorDel.click()};
 var last='';
 setInterval(async function(){
  document.getElementById('menuLogin').style.display=window.user?'none':'block';
  document.getElementById('profileEdit').style.display=window.user?'block':'none';
  document.getElementById('menuControl').style.display=window.admin?'block':'none';
  if(!window.admin)wrap.style.display='none';
  document.getElementById('menuLogout').style.display=window.user?'block':'none';
  document.getElementById('menuDelete').style.display=
   (window.user&&myPhone()!=OWNER)?'block':'none';
  if(window.user&&user.uid!=last){last=user.uid;
   document.getElementById('menuPhone').textContent='📱 '+myPhone();
   document.getElementById('editPhone').value=myPhone();
   try{var doc=await db.collection('users').doc(user.uid).get();
    if(doc.exists&&doc.data().name){
     document.getElementById('menuName').textContent=doc.data().name;
     document.getElementById('editName').value=doc.data().name}
    if(doc.exists&&doc.data().phone){
     document.getElementById('menuPhone').textContent='📱 '+doc.data().phone;
     document.getElementById('editPhone').value=doc.data().phone}}catch(e){}}
  if(!window.user){last='';
   document.getElementById('menuName').textContent='الملف الشخصي';
   document.getElementById('menuPhone').textContent='سجل دخولك الأول'}},1000);
}
start();
})();
