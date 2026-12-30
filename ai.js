(function(){
var myName='',history=[];
function clean(t){
return t.replace(/[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/g,'')
.replace(/\b[A-Za-z]{2,}\b/g,'')
.replace(/[ \t]{2,}/g,' ').replace(/\n{3,}/g,'\n\n').trim();
}
setInterval(function(){
try{
var u=firebase.auth().currentUser;
if(u&&!myName&&window.db)db.collection('users').doc(u.uid).get().then(function(d){if(d.exists)myName=d.data().name||''});
}catch(e){}
var old=document.getElementById('botSend');
if(!old||old.dataset.ai3)return;
var inp=document.getElementById('botIn');
var newInp=inp.cloneNode();newInp.id='botIn';inp.replaceWith(newInp);
var btn=old.cloneNode(true);btn.id='botSend';btn.dataset.ai3='1';old.replaceWith(btn);
function add(t,me){
var m=document.getElementById('botMsgs'),d=document.createElement('div');
d.style.cssText='margin:8px 0;padding:10px 12px;border-radius:14px;max-width:88%;white-space:pre-wrap;line-height:1.8;'+(me?'background:#7c3aed;color:#fff;margin-right:auto':'background:#fff;border:1px solid #e2e8f0');
d.textContent=t;m.appendChild(d);m.scrollTop=m.scrollHeight;return d;
}
async function send(){
var q=newInp.value.trim();if(!q)return;
newInp.value='';add(q,true);
var wait=add('حاضر، ثانية واحدة...');
var booksList=(window.books||[]).slice(0,40).map(function(b){
return '- '+b.t+' | '+(b.grade||'')+' | '+(b.subject||'')+' | '+(b.price?b.price+' جنيه':'مجاني');
}).join('\n');
var system='انت موظف دعم مهذب في منصة تعليمية مصرية اسمها منصة الفكرة. '
+'اكتب بالعربي المصري المهذب فقط، ممنوع تكتب أي كلمة بحروف إنجليزية أو أي لغة تانية نهائيا. '
+'رد على سؤال الطالب بس، بجمل قصيرة وواضحة ومرتبة، من غير تكرار ومن غير ما تشرح انت بتفكر ازاي. '
+'لو سلم عليك رد السلام واسأله تقدر تساعده في ايه. لو سألك انت مين عرف نفسك ببساطة. '
+'لو طلب كتاب أو بحث أو جدول أو فيديو، طمنه إن طلبه هيتسجل باسمه ورقمه واسأله عن السنة والمادة وميعاد التسليم لو ناقصين. '
+'متخترعش سعر أو ميعاد أو محتوى مش موجود في المعلومات دي: الشراء بتحويل فودافون كاش على 01044031068 وبعد موافقة الإدارة الكتاب بيتفتح لوحده ويظهر في مشترياتي من التلات شرط اللي فوق. نسيان كلمة السر من زرار نسيت كلمة السر اللي عليه مفتاح. '
+'اسم الطالب: '+(myName||'مش معروف')+'. النهاردة: '+new Date().toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})+'. '
+'الحاجات الموجودة في المنصة:\n'+booksList;
var msgs=[{role:'system',content:system},
{role:'user',content:'السلام عليكم'},
{role:'assistant',content:'وعليكم السلام ورحمة الله وبركاته، أهلا بيك في منصة الفكرة. أقدر أساعدك في ايه النهاردة؟'},
{role:'user',content:'انت مين'},
{role:'assistant',content:'أنا مساعد دعم منصة الفكرة، موجود هنا عشان أساعدك في الكتب والأبحاث والفيديوهات والجداول وأي حاجة تخص حسابك.'},
{role:'user',content:'عايز بحث'},
{role:'assistant',content:'حاضر، تحت أمرك. البحث لمادة ايه وسنة كام، وميعاد تسليمه امتى؟ قولي التفاصيل دي وهنسجله باسمك ونطمنك عليه.'}];
history.slice(-6).forEach(function(h){msgs.push(h)});
msgs.push({role:'user',content:q});
try{
var r=await fetch('https://text.pollinations.ai/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:msgs,model:'openai'})});
var t=clean(await r.text());
wait.textContent=t&&t.length>2?t:'أنا آسف، الرد اتأخر عليا. ممكن تبعت سؤالك تاني؟';
history.push({role:'user',content:q});
history.push({role:'assistant',content:wait.textContent});
}catch(e){
wait.textContent='أنا آسف، حصلت مشكلة لحظية عندي. جرب تبعت تاني بعد شوية، ولو الموضوع مستعجل كلمنا من زرار الدعم الأخضر.';
}
var m=document.getElementById('botMsgs');m.scrollTop=m.scrollHeight;
}
btn.onclick=send;
newInp.onkeydown=function(e){if(e.key=='Enter')send()};
},700);
})();
