(function(){
var myName='',history=[];
function clean(t){
return (t||'').replace(/[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/g,'')
.replace(/\b[A-Za-z]{3,}\b/g,'').replace(/[ \t]{2,}/g,' ').trim();
}
function okArabic(t){
var ar=(t.match(/[\u0600-\u06ff]/g)||[]).length;
var all=(t.match(/[A-Za-z\u0600-\u06ff]/g)||[]).length;
return ar>15&&all>0&&ar/all>0.75;
}
function fallback(q){
var n=q.replace(/[إأآ]/g,'ا').replace(/ة/g,'ه');
if(n.includes('سلام'))return 'وعليكم السلام ورحمة الله وبركاته، أهلا بيك في منصة الفكرة. أقدر أساعدك في ايه النهاردة؟';
if(n.includes('انت مين')||n.includes('اسمك'))return 'أنا مساعد دعم منصة الفكرة، موجود هنا عشان أساعدك في الكتب والأبحاث والفيديوهات والجداول وأي حاجة تخص حسابك.';
if(n.includes('بحث'))return 'حاضر، تحت أمرك. البحث لمادة ايه وسنة كام، وميعاد تسليمه امتى؟ قولي التفاصيل دي وهنسجله باسمك ونطمنك عليه.';
if(n.includes('جدول'))return 'حاضر. جدول سنة كام ومادة ايه؟ قولي وأنا أقولك موجود عندنا ولا هنرفعه ليك.';
if(n.includes('فيديو')||n.includes('محاضر'))return 'حاضر. المحاضرة لمادة ايه وسنة كام؟ قولي اسمها أو المادة وأنا أقولك موجودة ولا لسه.';
if(n.includes('اشتري')||n.includes('ادفع')||n.includes('كاش'))return 'الشراء سهل ومتقلقش: دوس زرار اشتري تحت الكتاب، وحول فودافون كاش على 01044031068. طلبك هيتسجل باسمك ورقمك، وبعد موافقة الإدارة الكتاب هيتفتح لوحده ويظهر في مشترياتي.';
if(n.includes('كتاب'))return 'حاضر. الكتاب لمادة ايه وسنة كام؟ قولي اسمه أو المادة وأنا أطلعهولك من المنصة.';
return 'أنا معاك وسامعك. قولي بس سؤالك يخص كتاب ولا بحث ولا فيديو ولا جدول، وسنة كام ومادة ايه، وأنا أرد عليك على طول.';
}
setInterval(function(){
try{
var u=firebase.auth().currentUser;
if(u&&!myName&&window.db)db.collection('users').doc(u.uid).get().then(function(d){if(d.exists)myName=d.data().name||''});
}catch(e){}
var old=document.getElementById('botSend');
if(!old||old.dataset.ai4)return;
var inp=document.getElementById('botIn');
var newInp=inp.cloneNode();newInp.id='botIn';inp.replaceWith(newInp);
var btn=old.cloneNode(true);btn.id='botSend';btn.dataset.ai4='1';old.replaceWith(btn);
function add(t,me){
var m=document.getElementById('botMsgs'),d=document.createElement('div');
d.style.cssText='margin:8px 0;padding:10px 12px;border-radius:14px;max-width:88%;white-space:pre-wrap;line-height:1.8;'+(me?'background:#7c3aed;color:#fff;margin-right:auto':'background:#fff;border:1px solid #e2e8f0');
d.textContent=t;m.appendChild(d);m.scrollTop=m.scrollHeight;return d;
}
async function askAI(q){
var booksList=(window.books||[]).slice(0,30).map(function(b){
return b.t+'، '+(b.grade||'')+'، '+(b.subject||'')+'، '+(b.price?b.price+' جنيه':'مجاني');
}).join(' | ');
var prompt='انت موظف دعم مهذب في منصة تعليمية مصرية اسمها منصة الفكرة. اكتب بالعربي المصري المهذب فقط وممنوع أي حروف أجنبية. رد على سؤال الطالب بس بجمل قصيرة واضحة، ومتشرحش طريقة تفكيرك. لو سلم رد السلام، ولو سألك انت مين عرف نفسك، ولو طلب بحث أو كتاب أو جدول اسأله عن السنة والمادة وميعاد التسليم وطمنه إن طلبه هيتسجل باسمه. الشراء فودافون كاش 01044031068 وبعد الموافقة الكتاب بيتفتح ويظهر في مشترياتي. اسم الطالب '+(myName||'مش معروف')+'. الموجود في المنصة: '+booksList+'. كلامكم اللي فات: '+history.slice(-4).join(' / ')+'. الطالب بيقول دلوقتي: '+q;
for(var i=0;i<2;i++){
try{
var r=await fetch('https://text.pollinations.ai/'+encodeURIComponent(prompt)+'?model=openai');
var t=clean(await r.text());
if(okArabic(t))return t;
}catch(e){}
}
return fallback(q);
}
async function send(){
var q=newInp.value.trim();if(!q)return;
newInp.value='';add(q,true);
var wait=add('حاضر، ثانية واحدة...');
wait.textContent=await askAI(q);
history.push('الطالب: '+q);history.push('الدعم: '+wait.textContent);
var m=document.getElementById('botMsgs');m.scrollTop=m.scrollHeight;
}
btn.onclick=send;
newInp.onkeydown=function(e){if(e.key=='Enter')send()};
},700);
})();
