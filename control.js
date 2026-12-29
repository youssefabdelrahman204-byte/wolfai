(function(){
var st=document.createElement('style');
st.textContent='#sensorBox,#controlBox,#logoutBtn,#deleteMyAccount{display:none!important}'+
'body.dark{background:#0f172a!important;color:#e2e8f0!important}'+
'body.dark .box,body.dark .book,body.dark .person,body.dark .stat{background:#1e293b!important;color:#e2e8f0!important}'+
'body.dark input,body.dark textarea,body.dark select{background:#0f172a!important;color:#fff!important;border-color:#475569!important}';
document.head.appendChild(st);
function start(){
 if(!window.db)return setTimeout(start,500);
 var sup=document.querySelector('.support');
 if(sup)sup.href='https://wa.me/201044031068?text='+encodeURIComponent('السلام عليكم، أنا من منصة الفكرة وعايز أسأل عن حاجة');
 var box=document.createElement('div');
 box.className='box';box.id='controlBox';
 box.style.borderColor='red';
 box.innerHTML='<h3>🎛️ جهاز التحكم</h3>'+
  '<h4>🔔 ابعت تنبيه للطلبة</h4>'+
  '<input id="notifTitle" placeholder="عنوان التنبيه" style="width:100%;padding:10px;margin:5px 0;border-radius:10px;border:1px solid #ccc">'+
  '<textarea id="notifBody" placeholder="اكتب التنبيه هنا" style="width:100%;padding:10px;margin:5px 0;border-radius:10px;border:1px solid #ccc"></textarea>'+
  '<button id="sendNotif" style="background:#f59e0b">🔔 ابعت التنبيه لكل الطلبة</button>'+
  '<h4>🔑 طلبات نسيت كلمة السر</h4><div id="resetList">مفيش طلبات</div>'+
  '<h4>👥 الحسابات: اطرد أو احذف أي حساب مش عاجبك</h4>'+
  '<div id="controlList">بيحمل...</div>';
 document.getElementById('sensorBox').after(box);
 document.getElementById('sendNotif').onclick=async function(){
  if(!window.admin)return alert('انت مش صاحب المنصة');
  var t=document.getElementById('notifTitle').value.trim();
  var b=document.getElementById('notifBody').value.trim();
  if(!t&&!b)return alert('اكتب التنبيه الأول');
  await db.collection('notifications').add({title:t,body:b,time:Date.now()});
  document.getElementById('notifTitle').value='';
  document.getElementById('notifBody').value='';
  alert('التنبيه اتبعت، هيظهر عند كل الطلبة في الجرس 🔔')};
 db.collection('passwordResets').orderBy('time','desc').limit(50)
  .onSnapshot(function(s){
   var list=document.getElementById('resetList');
   if(!list)return;
   list.innerHTML=s.empty?'مفيش طلبات':'';
   s.forEach(function(d){
    var x=d.data();
    var div=document.createElement('div');div.className='person';
    div.innerHTML='<b>📱 '+x.phone+'</b><br><small>'+
     new Date(x.time).toLocaleString('ar-EG')+'</small>';
    var wa=document.createElement('button');
    wa.textContent='💬 كلمه واتساب واتأكد إنه هو';
    wa.style.background='#16a34a';
    wa.onclick=function(){
     window.open('https://wa.me/2'+x.phone+'?text='+
      encodeURIComponent('السلام عليكم، انت طلبت تغيير كلمة سر منصة الفكرة؟'),'_blank')};
    div.appendChild(wa);
    var done=document.createElement('button');
    done.textContent='✅ خلصت، امسح الطلب';done.style.background='#64748b';
    done.onclick=async function(){
     await db.collection('passwordResets').doc(d.id).delete()};
    div.appendChild(done);list.appendChild(div)})});
 var del=document.createElement('button');
 del.id='deleteMyAccount';del.textContent='🗑️ احذف حسابي نهائيًا';
 del.style.cssText='display:none!important';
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
  var sensor=document.getElementById('sensorBox');
  if(sensor)sensor.style.setProperty('display',window.admin?'block':'none','important');
  box.style.setProperty('display',window.admin?'block':'none','important');
 },500);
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
     if(!window.admin)return;
     await db.collection('bans').doc(u.phone).delete();
     alert('اتفتحله الدخول تاني')}}
   else{
    btn.textContent='🚪 اطرده بره';btn.style.background='red';
    btn.onclick=async function(){
     if(!window.admin)return;
     if(!confirm('تطرد '+u.phone+'؟ هيخرج على طول'))return;
     await db.collection('bans').doc(u.phone).set({phone:u.phone,time:Date.now()});
     alert('اتطرد وهيخرج دلوقتي')}}
   div.appendChild(btn);
   var x=document.createElement('button');
   x.textContent='🗑️ احذف حسابه نهائيًا';x.style.background='#7f1d1d';
   x.onclick=async function(){
    if(!window.admin)return;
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
     if(!window.admin)return;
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
     if(!window.admin)return;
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

(function(){
function rateStart(){
 if(!window.db||!document.getElementById('sensorBox'))return setTimeout(rateStart,500);
 var cats=[
  {key:'content',label:'📚 محتوى المنصة'},
  {key:'method',label:'🎓 طريقة الشرح'},
  {key:'design',label:'🎨 شكل وعرض المنصة'}];
 var mine={content:0,method:0,design:0};
 var box=document.createElement('div');
 box.className='box';box.id='rateBox';
 box.innerHTML='<h3>⭐ قيّم منصة الفكرة</h3>'+
  '<div id="rateAvg" style="font-size:20px;font-weight:bold">لسه مفيش تقييمات</div>'+
  '<div id="rateRows"></div>'+
  '<textarea id="rateText" placeholder="اكتب رأيك في المنصة" style="width:100%;padding:10px;margin:8px 0;border-radius:10px;border:1px solid #ccc"></textarea>'+
  '<button id="sendRate" style="background:#f59e0b">⭐ ابعت تقييمك</button>'+
  '<h4>💬 آراء الطلبة</h4><div id="rateList">لسه مفيش آراء</div>';
 document.getElementById('sensorBox').after(box);
 var rows=document.getElementById('rateRows');
 cats.forEach(function(cat){
  var row=document.createElement('div');
  row.style.cssText='display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #eee';
  row.innerHTML='<b>'+cat.label+'</b>';
  var stars=document.createElement('div');
  for(var i=1;i<=5;i++){
   (function(n){
    var s=document.createElement('span');
    s.textContent='☆';
    s.style.cssText='font-size:32px;cursor:pointer;color:#f59e0b;padding:0 2px';
    s.onclick=function(){
     mine[cat.key]=n;
     Array.from(stars.children).forEach(function(el,j){
      el.textContent=j<n?'★':'☆'})};
    stars.appendChild(s)})(i)}
  row.appendChild(stars);rows.appendChild(row)});
 document.getElementById('sendRate').onclick=async function(){
  if(!window.user)return alert('سجل دخول الأول عشان تقيم');
  if(!mine.content||!mine.method||!mine.design)
   return alert('قيّم التلات حاجات بالنجوم الأول');
  var name='';
  try{
   var doc=await db.collection('users').doc(user.uid).get();
   if(doc.exists)name=doc.data().name||''}catch(e){}
  await db.collection('ratings').doc(myPhone()).set({
   phone:myPhone(),name:name,
   content:mine.content,method:mine.method,design:mine.design,
   avg:(mine.content+mine.method+mine.design)/3,
   text:document.getElementById('rateText').value.trim(),
   time:Date.now()});
  alert('شكراً، تقييمك اتبعت ⭐')};
 db.collection('ratings').orderBy('time','desc').limit(100)
  .onSnapshot(function(s){
   var items=[];
   s.forEach(function(d){var x=d.data();x.id=d.id;items.push(x)});
   var avgBox=document.getElementById('rateAvg');
   if(items.length){
    var total=items.reduce(function(a,x){return a+(x.avg||0)},0)/items.length;
    var full=Math.round(total);
    avgBox.innerHTML='★'.repeat(full)+'☆'.repeat(5-full)+
     ' '+total.toFixed(1)+' من 5 ('+items.length+' تقييم)'}
   var list=document.getElementById('rateList');
   list.innerHTML=items.length?'':'لسه مفيش آراء';
   items.forEach(function(x){
    var d=document.createElement('div');
    d.style.cssText='border-bottom:1px solid #eee;padding:10px 0;text-align:right';
    d.innerHTML='<b>👤 '+(x.name||'طالب')+'</b> '+
     '<span style="color:#f59e0b">'+'★'.repeat(Math.round(x.avg||0))+
     '☆'.repeat(5-Math.round(x.avg||0))+'</span>'+
     '<br><small>المحتوى '+x.content+' ⭐ | الشرح '+x.method+
     ' ⭐ | الشكل '+x.design+' ⭐</small>'+
     (x.text?'<br>💬 '+x.text:'');
    if(window.admin){
     var del=document.createElement('button');
     del.textContent='🗑️ امسح الرأي';
     del.style.cssText='background:red;margin-top:5px;padding:6px 12px';
     del.onclick=async function(){
      if(!window.admin)return;
      if(!confirm('تمسح التقييم ده؟'))return;
      await db.collection('ratings').doc(x.id).delete()};
     d.appendChild(del)}
    list.appendChild(d)})});
}
rateStart();
})();

(function(){
function menuStart(){
 var rate=document.getElementById('rateBox');
 var control=document.getElementById('controlBox');
 var sensor=document.getElementById('sensorBox');
 var logout=document.getElementById('logoutBtn');
 if(!rate||!control||!sensor||!logout)return setTimeout(menuStart,500);
 var btn=document.createElement('button');
 btn.textContent='☰';
 btn.style.cssText='position:fixed;top:15px;right:15px;z-index:10001;width:52px;height:52px;border-radius:50%;background:#0b2a5b;color:#fff;font-size:26px;box-shadow:0 2px 10px rgba(0,0,0,.3)';
 document.body.appendChild(btn);
 var shade=document.createElement('div');
 shade.style.cssText='display:none;position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:10002';
 document.body.appendChild(shade);
 var drawer=document.createElement('div');
 drawer.id='sideDrawer';
 drawer.style.cssText='position:fixed;top:0;right:0;bottom:0;width:86%;max-width:380px;background:#f4f7fb;z-index:10003;overflow:auto;padding:18px;box-sizing:border-box;transform:translateX(110%);transition:.3s;text-align:right';
 drawer.innerHTML=
  '<button id="menuClose" style="background:#fff;color:#111;width:44px;height:44px;border-radius:50%;font-size:20px">✕</button>'+
  '<div style="background:#0b2a5b;color:#fff;border-radius:18px;padding:18px;margin:12px 0;text-align:center">'+
  '<div style="font-size:46px">👤</div>'+
  '<h3 id="menuName" style="margin:5px">الملف الشخصي</h3>'+
  '<div id="menuPhone"></div></div>'+
  '<div id="profileEdit" style="background:#fff;border-radius:16px;padding:14px;margin:10px 0">'+
  '<h4 style="margin:0 0 8px">✏️ تعديل الملف الشخصي</h4>'+
  '<label>الاسم</label>'+
  '<input id="editName" placeholder="اكتب اسمك" style="width:100%;box-sizing:border-box;padding:11px;margin:5px 0 10px;border-radius:10px;border:1px solid #ccc">'+
  '<label>رقم الموبايل</label>'+
  '<input id="editPhone" type="tel" placeholder="اكتب رقمك" style="width:100%;box-sizing:border-box;padding:11px;margin:5px 0 10px;border-radius:10px;border:1px solid #ccc">'+
  '<button id="saveProfile" style="background:#2563eb">💾 احفظ الاسم والرقم</button></div>'+
  '<button id="menuLogin" style="background:#16a34a;margin:6px 0">🔑 تسجيل الدخول</button>'+
  '<button id="menuDark" style="background:#111827;margin:6px 0">🌙 الوضع الليلي</button>'+
  '<button id="menuControl" style="background:red;margin:6px 0;display:none">🎛️ جهاز التحكم: التنبيهات والحسابات</button>'+
  '<div id="menuControlBox" style="display:none"></div>'+
  '<button id="menuRate" style="background:#f59e0b;margin:6px 0">⭐ تقييم المنصة وآراء الطلبة</button>'+
  '<div id="menuRateBox" style="display:none"></div>'+
  '<button id="menuLogout" style="background:#fff;color:red;margin:6px 0">🚪 تسجيل الخروج</button>'+
  '<button id="menuDelete" style="background:#fff;color:red;margin:6px 0">🗑️ احذف حسابي نهائيًا</button>';
 document.body.appendChild(drawer);
 var controlWrap=document.getElementById('menuControlBox');
 var orders=document.getElementById('ordersBox');
 if(orders)controlWrap.appendChild(orders);
 controlWrap.appendChild(control);
 controlWrap.appendChild(sensor);
 control.style.margin='10px 0';
 sensor.style.margin='10px 0';
 document.getElementById('menuRateBox').appendChild(rate);
 rate.style.margin='10px 0';
 if(localStorage.getItem('darkMode')=='1'){
  document.body.classList.add('dark');
  document.getElementById('menuDark').textContent='☀️ الوضع النهاري'}
 document.getElementById('menuDark').onclick=function(){
  var on=document.body.classList.toggle('dark');
  localStorage.setItem('darkMode',on?'1':'0');
  this.textContent=on?'☀️ الوضع النهاري':'🌙 الوضع الليلي'};
 function openMenu(){drawer.style.transform='translateX(0)';shade.style.display='block'}
 function closeMenu(){drawer.style.transform='translateX(110%)';shade.style.display='none'}
 btn.onclick=openMenu;
 shade.onclick=closeMenu;
 document.getElementById('menuClose').onclick=closeMenu;
 document.getElementById('saveProfile').onclick=async function(){
  if(!window.user)return alert('سجل دخول الأول');
  var name=document.getElementById('editName').value.trim();
  var phone=document.getElementById('editPhone').value.trim();
  if(!name||!phone)return alert('اكتب الاسم والرقم الأول');
  await db.collection('users').doc(user.uid).set(
   {name:name,phone:phone},{merge:true});
  document.getElementById('menuName').textContent=name;
  document.getElementById('menuPhone').textContent='📱 '+phone;
  alert('الاسم والرقم اتحفظوا ✅')};
 document.getElementById('menuControl').onclick=function(){
  if(!window.admin)return;
  controlWrap.style.display=controlWrap.style.display=='none'?'block':'none'};
 document.getElementById('menuRate').onclick=function(){
  var b=document.getElementById('menuRateBox');
  b.style.display=b.style.display=='none'?'block':'none'};
 document.getElementById('menuLogin').onclick=function(){
  closeMenu();
  var lp=document.getElementById('loginPage');
  if(lp)lp.style.display='block';
  else window.scrollTo({top:0,behavior:'smooth'})};
 document.getElementById('menuLogout').onclick=function(){
  closeMenu();logout.click()};
 document.getElementById('menuDelete').onclick=function(){
  var d=document.getElementById('deleteMyAccount');
  if(d)d.click()};
 var lastUid='';
 setInterval(async function(){
  document.getElementById('menuLogin').style.display=window.user?'none':'block';
  document.getElementById('profileEdit').style.display=window.user?'block':'none';
  document.getElementById('menuControl').style.display=window.admin?'block':'none';
  if(!window.admin)controlWrap.style.display='none';
  document.getElementById('menuLogout').style.display=window.user?'block':'none';
  document.getElementById('menuDelete').style.display=
   (window.user&&myPhone()!=OWNER)?'block':'none';
  if(window.user&&user.uid!=lastUid){
   lastUid=user.uid;
   document.getElementById('menuPhone').textContent='📱 '+myPhone();
   document.getElementById('editPhone').value=myPhone();
   try{
    var doc=await db.collection('users').doc(user.uid).get();
    if(doc.exists){
     if(doc.data(
