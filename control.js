(function(){
function start(){
 if(!window.db)return setTimeout(start,500);
 var box=document.createElement('div');
 box.className='box';box.id='controlBox';box.style.display='none';
 box.style.borderColor='red';
 box.innerHTML='<h3>🎛️ جهاز التحكم</h3><div id="controlList">بيحمل...</div>';
 document.getElementById('sensorBox').after(box);
 setInterval(function(){box.style.display=window.admin?'block':'none'},1000);
 var banned={};
 db.collection('bans').onSnapshot(function(s){
  banned={};s.forEach(function(d){banned[d.id]=true});
  if(window.user&&banned[myPhone()]&&myPhone()!=OWNER){
   alert('تم طردك من المنصة');
   firebase.auth().signOut()}
  draw()});
 var users=[];
 db.collection('users').orderBy('time','desc').limit(200).onSnapshot(function(s){
  users=[];s.forEach(function(d){users.push(d.data())});draw()});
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
   div.appendChild(btn);list.appendChild(div)})}
}
start();
})();
