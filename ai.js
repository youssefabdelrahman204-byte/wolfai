(function(){
var myName='';
setInterval(function(){
try{
var u=firebase.auth().currentUser;
if(u&&!myName&&window.db)db.collection('users').doc(u.uid).get().then(function(d){if(d.exists)myName=d.data().name||''});
}catch(e){}
var old=document.getElementById('botSend');
if(!old||old.dataset.ai)return;
var inp=document.getElementById('botIn');
var newInp=inp.cloneNode();newInp.id='botIn';inp.replaceWith(newInp);
var btn=old.cloneNode(true);btn.id='botSend';btn.dataset.ai='1';old.replaceWith(btn);
function add(t,me){
var m=document.getElementById('botMsgs'),d=document.createElement('div');
d.style.cssText='margin:8px 0;padding:10px 12px;border-radius:14px;max-width:88%;white-space:pre-wrap;line-height:1.7;'+(me?'background:#7c3aed;color:#fff;margin-right:auto':'background:#fff;border:1px solid #e2e8f0');
d.textContent=t;m.appendChild(d);m.scrollTop=m.scrollHeight;return d;
}
async function send(){
var q=newInp.value.trim();if(!q)return;
newInp.value='';add(q,true);
var wait=add('ثانية واحدة، بفكر...');
var booksList=(window.books||[]).slice(0,60).map(function(b){
return '- '+b.t+' | '+(b.grade||'')+' | '+(b.subject||'')+' | '+(b.price?b.price+' جنيه':'مجاني')+' | '+(b.type||'كتاب');
}).join('\n');
var prompt='انت مساعد دعم ذكي لمنصة تعليمية اسمها منصة الفكرة Youssef Academy. رد بالعامية المصرية البسيطة، وافهم قصد الطالب حتى لو كتب غلط أو سأل سؤال عام بره المنصة، وجاوب بفهمك زي الإنسان. طمن الطالب دايما وقوله إن طلبه هيتسجل باسمه ورقمه لو طلب كتاب أو بحث أو جدول. لو سألك انت مين أو اسمك ايه، قول إنك مساعد دعم المنصة الذكي وموجود تساعد الطلبة. معلومات المنصة: الشراء بتحويل فودافون كاش على 01044031068 وبعد موافقة الإدارة الكتاب بيتفتح لوحده ويظهر في مشترياتي من التلات شرط فوق. نسيان كلمة السر من زرار نسيت كلمة السر اللي عليه مفتاح. الأبحاث والجداول والفيديوهات موجودة في المنصة حسب السنة والمادة. متخترعش محتوى كتاب أو ميعاد مش موجود في المعلومات اللي تحت، ولو مش متأكد قول هنتأكد ونرد عليك. اسم الطالب: '+(myName||'مش معروف')+'. النهاردة: '+new Date().toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})+'. الكتب والحاجات الموجودة في المنصة دلوقتي:\n'+booksList+'\n\nسؤال الطالب: '+q+'\nردك:';
try{
var r=await fetch('https://text.pollinations.ai/'+encodeURIComponent(prompt));
var t=await r.text();
wait.textContent=t&&t.length>2?t:'معلش، الرد اتأخر. اسألني تاني وأنا معاك.';
}catch(e){
wait.textContent='معلش يا '+(myName||'بطل')+'، خدمة الرد الذكي واقفة لحظة. جرب تاني بعد شوية، ولو مستعجل دوس زرار الدعم الأخضر وكلمنا واتساب.';
}
var m=document.getElementById('botMsgs');m.scrollTop=m.scrollHeight;
}
btn.onclick=send;
newInp.onkeydown=function(e){if(e.key=='Enter')send()};
},700);
})();
