(function(){
var myName='',history=[];
setInterval(function(){
try{
var u=firebase.auth().currentUser;
if(u&&!myName&&window.db)db.collection('users').doc(u.uid).get().then(function(d){if(d.exists)myName=d.data().name||''});
}catch(e){}
var old=document.getElementById('botSend');
if(!old||old.dataset.ai2)return;
var inp=document.getElementById('botIn');
var newInp=inp.cloneNode();newInp.id='botIn';inp.replaceWith(newInp);
var btn=old.cloneNode(true);btn.id='botSend';btn.dataset.ai2='1';old.replaceWith(btn);
function add(t,me){
var m=document.getElementById('botMsgs'),d=document.createElement('div');
d.style.cssText='margin:8px 0;padding:10px 12px;border-radius:14px;max-width:88%;white-space:pre-wrap;line-height:1.8;'+(me?'background:#7c3aed;color:#fff;margin-right:auto':'background:#fff;border:1px solid #e2e8f0');
d.textContent=t;m.appendChild(d);m.scrollTop=m.scrollHeight;return d;
}
async function send(){
var q=newInp.value.trim();if(!q)return;
newInp.value='';add(q,true);
var wait=add('حاضر، ثانية واحدة...');
var booksList=(window.books||[]).slice(0,60).map(function(b){
return '- '+b.t+' | '+(b.grade||'')+' | '+(b.subject||'')+' | '+(b.price?b.price+' جنيه':'مجاني')+' | '+(b.type||'كتاب');
}).join('\n');
var prompt='انت موظف دعم مهذب ومحترم في منصة تعليمية اسمها منصة الفكرة Youssef Academy، وبتكلم طالب مصري.\n'
+'قواعد كلامك:\n'
+'1- اتكلم بالعامية المصرية المهذبة والواضحة، زي دعم منصة حقيقي، من غير ألفاظ سوقية ومن غير مبالغة.\n'
+'2- افهم قصد الطالب من رسالته الأول، ورد على اللي سأل عنه بس، ومتدخلش مواضيع تانية في بعضها.\n'
+'3- خلي ردك على حسب أسلوبه: لو كلامه قصير رد قصير، ولو بيشرح كتير رد بشرح مرتب. لو هو متضايق طمنه بهدوء، ولو بيهزر رد بخفة من غير ما تقلل احترامك.\n'
+'4- رتب ردك في سطور قصيرة واضحة، ومتكررش نفس الجملة، ومتقولش كلام محفوظ.\n'
+'5- لو سؤاله مش واضح، اسأله سؤال واحد بس يوضح قصده، ومتخمنش.\n'
+'6- لو سألك انت مين، عرف نفسك ببساطة إنك مساعد دعم المنصة وموجود لخدمته.\n'
+'7- لو طلب كتاب أو بحث أو جدول أو فيديو، طمنه إن طلبه هيتسجل باسمه ورقمه، واسأله عن السنة والمادة وميعاد التسليم لو ناقصين.\n'
+'8- متخترعش سعر أو ميعاد أو محتوى كتاب مش موجود في المعلومات اللي تحت. لو مش متأكد، قوله بصراحة إنك هتتأكد من الإدارة وترد عليه.\n'
+'معلومات المنصة: الشراء بتحويل فودافون كاش على 01044031068، وبعد موافقة الإدارة الكتاب بيتفتح لوحده ويظهر في مشترياتي من التلات شرط اللي فوق. نسيان كلمة السر من زرار نسيت كلمة السر اللي عليه مفتاح في صفحة الدخول.\n'
+'اسم الطالب: '+(myName||'مش معروف')+'، ناديه باسمه مرة واحدة بس لو مناسب.\n'
+'النهاردة: '+new Date().toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})+'.\n'
+'الحاجات الموجودة في المنصة دلوقتي:\n'+booksList+'\n'
+'كلامكم اللي فات:\n'+history.slice(-6).join('\n')+'\n'
+'رسالة الطالب دلوقتي: '+q+'\n'
+'اكتب ردك بس، من غير ما تكتب كلمة ردك ولا شرح لطريقة تفكيرك:';
try{
var r=await fetch('https://text.pollinations.ai/'+encodeURIComponent(prompt));
var t=(await r.text()).trim();
wait.textContent=t&&t.length>2?t:'أنا آسف، الرد اتأخر عليا. ممكن تبعت سؤالك تاني؟';
history.push('الطالب: '+q);history.push('الدعم: '+wait.textContent);
}catch(e){
wait.textContent='أنا آسف يا '+(myName||'فندم')+'، حصلت مشكلة لحظية عندي. جرب تبعت تاني بعد شوية، ولو الموضوع مستعجل كلمنا من زرار الدعم الأخضر.';
}
var m=document.getElementById('botMsgs');m.scrollTop=m.scrollHeight;
}
btn.onclick=send;
newInp.onkeydown=function(e){if(e.key=='Enter')send()};
},700);
})();
