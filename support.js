(function(){
var myName='',curBook=null,pdfText={};
function norm(s){return (s||'').toLowerCase().replace(/[إأآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')}
function greet(){var h=new Date().getHours();return h<12?'صباح الخير':'مساء الخير'}
function today(){return new Date().toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})}
setInterval(function(){
try{
var u=firebase.auth().currentUser;
if(u&&!myName&&window.db)db.collection('users').doc(u.uid).get().then(function(d){if(d.exists)myName=d.data().name||''});
}catch(e){}
document.querySelectorAll('.book').forEach(function(card){
if(card.querySelector('.askBook'))return;
var h=card.querySelector('h3');if(!h)return;
var b=(window.books||[]).find(function(x){return x.t==h.textContent});if(!b)return;
var btn=document.createElement('button');btn.className='askBook';
btn.textContent='🤖 اسأل عن الكتاب ده';btn.style.background='#7c3aed';
btn.onclick=function(){curBook=b;openBot('اسألني عن "'+b.t+'" وأنا أجاوبك على طول. تحب تعرف سعره، ولا محتواه، ولا هو بتاع سنة ومادة ايه؟')};
card.appendChild(btn);
});
},1000);
var btn=document.createElement('button');
btn.textContent='🤖 دعم المنصة';
btn.style.cssText='position:fixed;bottom:18px;right:18px;width:auto;z-index:999;background:#7c3aed;padding:15px 20px;border-radius:40px;box-shadow:0 4px 15px rgba(0,0,0,.3)';
document.body.appendChild(btn);
var box=document.createElement('div');
box.style.cssText='display:none;position:fixed;bottom:80px;right:12px;left:12px;max-width:430px;margin:auto;background:#fff;z-index:1000;border-radius:20px;box-shadow:0 8px 30px rgba(0,0,0,.35);overflow:hidden';
box.innerHTML='<div style="background:#7c3aed;color:#fff;padding:14px;font-weight:bold">🤖 دعم Wolf Books <span id="botX" style="float:left;cursor:pointer">✖</span></div><div id="botMsgs" style="height:330px;overflow-y:auto;padding:12px;background:#f8fafc"></div><div style="display:flex;gap:6px;padding:10px"><input id="botIn" placeholder="اكتب سؤالك هنا..." style="flex:1;margin:0"><button id="botSend" style="width:auto;margin:0;background:#7c3aed">ابعت</button></div>';
document.body.appendChild(box);
function add(t,me){
var d=document.createElement('div');
d.style.cssText='margin:8px 0;padding:10px 12px;border-radius:14px;max-width:88%;white-space:pre-wrap;line-height:1.7;'+(me?'background:#7c3aed;color:#fff;margin-right:auto':'background:#fff;border:1px solid #e2e8f0');
d.textContent=t;document.getElementById('botMsgs').appendChild(d);
var m=document.getElementById('botMsgs');m.scrollTop=m.scrollHeight;
}
function openBot(first){
box.style.display='block';
if(!document.getElementById('botMsgs').children.length)
add(greet()+(myName?' يا '+myName:'')+' 👋 النهاردة '+today()+'، أنا دعم المنصة ومعاك خطوة بخطوة. اسألني عن أي كتاب أو بحث أو فيديو أو جدول، ولو طلبت حاجة هتتسجل باسمك ورقمك وهنطمنك عليها.');
if(first)add(first);
}
btn.onclick=function(){openBot()};
box.querySelector('#botX').onclick=function(){box.style.display='none'};
function bookLine(b){
var owned=!b.price||(window.admin)||(window.myBooks||[]).includes(b.id);
return '📚 '+b.t+'\n'+(b.grade||'')+' | '+(b.subject||'')+'\n'+(b.price?b.price+' جنيه':'مجاني')+(owned?' | مفتوح ليك ✅':' | لسه ما اشتريتوش');
}
function findBooks(q){
var words=norm(q).split(/\s+/).filter(function(w){return w.length>2});
return (window.books||[]).filter(function(b){
var t=norm(b.t+' '+(b.grade||'')+' '+(b.subject||'')+' '+(b.type||''));
return words.some(function(w){return t.includes(w)});
}).slice(0,5);
}
async function readPdf(b){
if(pdfText[b.id])return pdfText[b.id];
if(!b.l||!b.l.includes('.pdf'))return '';
try{
if(!window.pdfjsLib){
await new Promise(function(r){var s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';s.onload=r;document.head.appendChild(s)});
pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}
var pdf=await pdfjsLib.getDocument(b.l).promise,out='';
for(var i=1;i<=Math.min(pdf.numPages,40);i++){
var p=await pdf.getPage(i),c=await p.getTextContent();
out+=c.items.map(function(x){return x.str}).join(' ')+'\n';
}
pdfText[b.id]=out;return out;
}catch(e){return ''}
}
async function answer(q){
var n=norm(q),name=myName?' يا '+myName:'';
if(n.includes('سلام')||n.includes('اهلا'))return greet()+name+' 👋 أنا معاك، تحب تسأل عن كتاب ولا بحث ولا فيديو ولا جدول؟';
if(n.includes('اشتري')||n.includes('ادفع')||n.includes('فودافون')||n.includes('كاش'))
return 'متقلقش'+name+'، الشراء سهل: دوس زرار اشتري تحت الكتاب، وحول فودافون كاش على 01044031068، وطلبك هيتسجل باسمك ورقمك. أول ما الإدارة توافق، الكتاب هيتفتح لوحده وهيظهرلك في مشترياتي. لو اتأخرت الموافقة، ابعتلنا من زرار الدعم الأخضر بصورة التحويل.';
if(n.includes('مشترياتي')||n.includes('اشتريت'))
return 'افتح التلات شرط اللي فوق واختار مشترياتي، هتلاقي كل اللي اشتريته واتفتح ليك. لو دفعت ولسه ما ظهرش، ده معناه إن الموافقة لسه ما تمتش، وطلبك محفوظ باسمك ما راحش.';
if(n.includes('نسيت')||n.includes('كلمه السر')||n.includes('باسورد'))
return 'دوس على نسيت كلمة السر اللي عليها مفتاح في صفحة الدخول، واكتب رقمك، وهنساعدك ترجع حسابك. متعملش حساب جديد برقم تاني عشان مشترياتك مربوطة برقمك الأول.';
if(n.includes('بحث')||n.includes('ابحاث')){
var r=findBooks(q).filter(function(b){return b.type=='research'||norm(b.t).includes('بحث')});
if(r.length)return 'لقيتلك دول'+name+':\n\n'+r.map(bookLine).join('\n\n')+'\n\nاختار اللي يناسب سنتك ومادتك، ولو عايزه يتعمل باسمك قولي اسمه وميعاد تسليمه امتى.';
return 'قولي البحث عن مادة ايه وسنة كام وميعاد تسليمه يوم ايه'+name+'، وأنا أقولك المتاح عندنا وازاي يتعمل باسمك ويوصلك في ميعادك. متقلقش، هنمشي معاك خطوة خطوة.';
}
if(n.includes('جدول')){
var j=(window.books||[]).filter(function(b){return norm(b.t).includes('جدول')}).slice(0,5);
if(j.length)return 'دي الجداول الموجودة عندنا:\n\n'+j.map(bookLine).join('\n\n')+'\n\nقولي سنتك لو عايز جدول معين وأنا أطلعهولك.';
return 'لسه مفيش جدول مرفوع بالاسم ده. قولي جدول سنة كام ومادة ايه'+name+'، وهنبلغ الإدارة ترفعه، وتابع المنصة النهاردة '+today()+' أو بكره هتلاقي الجديد فوق.';
}
if(n.includes('فيديو')||n.includes('محاضره')||n.includes('لايف'))
return 'الفيديوهات والمحاضرات هتلاقيها في مكانها في المنصة، واللايف من زرار اللايفات فوق. قولي اسم المحاضرة أو المادة والسنة'+name+' وأنا أقولك موجودة ولا لسه، وسعرها كام وميعادها امتى لو متسجل عندنا.';
if(curBook&&(n.includes('محتوي')||n.includes('فيه ايه')||n.includes('بيتكلم')||n.includes('شرح')||n.includes('جدول'))){
add('ثانية واحدة، ببص على محتوى الكتاب نفسه...');
var txt=await readPdf(curBook);
if(txt){
var words=norm(q).split(/\s+/).filter(function(w){return w.length>3});
var lines=txt.split('\n').filter(function(l){return words.some(function(w){return norm(l).includes(w)})}).slice(0,4);
if(lines.length)return 'من محتوى "'+curBook.t+'" نفسه:\n\n'+lines.join('\n')+'\n\nتحب أطلعلك جزء تاني من الكتاب؟';
return 'قريت أول جزء من "'+curBook.t+'" وهو بتاع '+(curBook.grade||'')+' مادة '+(curBook.subject||'')+'. اكتبلي الكلمة أو الدرس اللي بتدور عليه بالظبط وأنا أطلعهولك من جوه الكتاب.';
}
return 'الكتاب ده بياناته عندي كده:\n\n'+bookLine(curBook)+'\n\nملفه نفسه مش عارف أقراه من هنا، فمش هألف عليك محتوى مش متأكد منه. اسألني عن سعره أو سنتك أو ازاي تشتريه، ولو عايز تعرف درس معين جواه ابعت للدعم الأخضر وهنرد عليك.';
}
if(curBook&&(n.includes('سعر')||n.includes('بكام')||n.includes('سنه')||n.includes('ماده')))
return bookLine(curBook)+'\n\nتحب تشتريه ولا تسأل عن محتواه؟';
var found=findBooks(q);
if(found.length)return 'لقيتلك دول'+name+':\n\n'+found.map(bookLine).join('\n\n')+'\n\nدوس اسأل عن الكتاب ده تحت اللي يعجبك وأنا أقولك تفاصيله.';
return 'سؤالك وصلني'+name+' ومتقلقش، هنساعدك. بس قولي تفاصيل أكتر: اسم الكتاب أو المادة والسنة، وهل سؤالك عن كتاب ولا بحث ولا فيديو ولا جدول؟ ولو الموضوع مستعجل أو فيه دفع، دوس زرار الدعم الأخضر وكلمنا واتساب على طول.';
}
async function send(){
var inp=document.getElementById('botIn'),q=inp.value.trim();if(!q)return;
inp.value='';add(q,true);add(await answer(q));
}
box.querySelector('#botSend').onclick=send;
box.querySelector('#botIn').onkeydown=function(e){if(e.key=='Enter')send()};
})();
