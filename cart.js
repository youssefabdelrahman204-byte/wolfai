var cart=JSON.parse(localStorage.getItem('cart')||'[]');
var cartBtn=document.createElement('button');
cartBtn.innerHTML='🛒 <span id="cartBadge"></span>';
cartBtn.style.cssText='position:fixed;top:14px;left:14px;width:64px;height:64px;border-radius:50%;background:#fff;font-size:26px;z-index:99;box-shadow:0 4px 18px #0004';
document.body.appendChild(cartBtn);
var cartBox=document.createElement('div');
cartBox.style.cssText='display:none;position:fixed;inset:70px 12px auto 12px;background:#fff;border:2px solid #16a34a;border-radius:18px;padding:15px;z-index:98;max-height:75%;overflow:auto;font-family:Arial';
document.body.appendChild(cartBox);
function drawCart(){
var badge=document.getElementById('cartBadge');
badge.textContent=cart.length?cart.length:'';
badge.style.cssText=cart.length?'background:red;color:#fff;border-radius:50%;padding:2px 8px;font-size:15px':'';
localStorage.setItem('cart',JSON.stringify(cart));
var total=0,html='<h3>🛒 سلة الشراء</h3>';
if(!cart.length)html+='<p>السلة فاضية</p>';
cart.forEach(function(c,i){total+=c.price;
html+='<div style="background:#fff7ed;border-radius:14px;padding:12px;margin:10px 0"><b>'+c.t+'</b><br>'+c.price+' جنيه<br><button onclick="removeCart('+i+')" style="width:100%;padding:12px;border:0;border-radius:12px;background:red;color:#fff;font-weight:bold;margin-top:8px">شيل من السلة</button></div>'});
html+='<p><b>الإجمالي: '+total+' جنيه</b></p>';
html+='<button onclick="checkout()" style="width:100%;padding:14px;border:0;border-radius:14px;background:#16a34a;color:#fff;font-weight:bold;font-size:16px">✅ اشتري اللي في السلة</button>';
cartBox.innerHTML=html}
function removeCart(i){cart.splice(i,1);drawCart()}
cartBtn.onclick=function(){
cartBox.style.display=cartBox.style.display=='block'?'none':'block';drawCart()};
buyBook=function(b){
if(cart.find(function(c){return c.id==b.id}))return alert('ده موجود في السلة خلاص');
cart.push({id:b.id,t:b.t,price:b.price});drawCart();
alert('اتضاف للسلة 🛒 دوس على علامة السلة فوق على الشمال عشان تشوفه')};
async function checkout(){
if(!cart.length)return alert('السلة فاضية');
if(!user){alert('سجل دخول الأول');loginPage.style.display='block';return}
var total=cart.reduce(function(a,c){return a+c.price},0);
if(!confirm('الإجمالي '+total+' جنيه. حول فودافون كاش 01044031068 واضغط موافق'))return;
for(var i=0;i<cart.length;i++){
await db.collection('orders').add({uid:user.uid,phone:myPhone(),book:cart[i].id,title:cart[i].t,price:cart[i].price,status:'pending',time:Date.now()})}
ping('طلب شراء من السلة بـ '+total+' من '+myPhone());
cart=[];drawCart();alert('طلبك وصل، أول ما صاحب المنصة يتأكد هيفتحلك')}
drawCart();
