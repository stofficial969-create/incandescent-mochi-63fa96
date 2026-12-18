/* CART3R TOP-UP V2 — front-end demo only.
   Never store admin credentials or payment secrets in browser code.
   Replace localStorage order storage with an authenticated backend before launch. */
const catalog = [
  {id:"mlbb-86",game:"mlbb",gameName:"Mobile Legends",name:"86 Diamonds",price:1.99,style:"mlbb",label:"MLBB"},
  {id:"mlbb-172",game:"mlbb",gameName:"Mobile Legends",name:"172 Diamonds",price:3.79,style:"mlbb",label:"MLBB"},
  {id:"mlbb-257",game:"mlbb",gameName:"Mobile Legends",name:"257 Diamonds",price:5.49,style:"mlbb",label:"MLBB"},
  {id:"ff-100",game:"freefire",gameName:"Free Fire",name:"100 Diamonds",price:1.49,style:"ff",label:"FREE FIRE"},
  {id:"ff-310",game:"freefire",gameName:"Free Fire",name:"310 Diamonds",price:4.29,style:"ff",label:"FREE FIRE"},
  {id:"ff-520",game:"freefire",gameName:"Free Fire",name:"520 Diamonds",price:6.99,style:"ff",label:"FREE FIRE"},
  {id:"pubg-60",game:"pubg",gameName:"PUBG Mobile",name:"60 UC",price:1.19,style:"pubg",label:"PUBG MOBILE"},
  {id:"pubg-325",game:"pubg",gameName:"PUBG Mobile",name:"325 UC",price:5.49,style:"pubg",label:"PUBG MOBILE"},
  {id:"pubg-660",game:"pubg",gameName:"PUBG Mobile",name:"660 UC",price:10.49,style:"pubg",label:"PUBG MOBILE"}
];
const $ = (id) => document.getElementById(id);
let activeGame = "all";
let cart = [];
let selectedProduct = null;
const STORAGE_KEY = "cart3r_demo_orders_v2";

function money(value){ return "$" + Number(value).toFixed(2); }
function safeText(value){ return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function getOrders(){ try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); } catch { return []; } }
function saveOrders(orders){ localStorage.setItem(STORAGE_KEY, JSON.stringify(orders)); }

function renderProducts(){
  const query = $("search").value.trim().toLowerCase();
  const filtered = catalog.filter(p =>
    (activeGame === "all" || p.game === activeGame) &&
    (p.name.toLowerCase().includes(query) || p.gameName.toLowerCase().includes(query))
  );
  $("productGrid").innerHTML = filtered.length ? filtered.map(p => `
    <article class="product">
      <div class="game-icon ${p.style}">${p.label}</div>
      <div class="game-name">${p.gameName.toUpperCase()}</div>
      <h3>${p.name}</h3>
      <p class="description">Digital game credit · Demo package</p>
      <div class="product-bottom"><strong class="price">${money(p.price)}</strong>
        <button class="add" data-add="${p.id}">ADD TO CART +</button>
      </div>
    </article>`).join("") : '<p class="muted">No matching packages found.</p>';
}
function setGame(game){
  activeGame = game;
  document.querySelectorAll(".tab").forEach(b => b.classList.toggle("active", b.dataset.game === game));
  renderProducts();
}
function addToCart(id){
  const p = catalog.find(item => item.id === id);
  if(!p) return;
  const existing = cart.find(item => item.id === id);
  existing ? existing.qty++ : cart.push({...p, qty:1});
  renderCart(); toast("Package added to cart");
}
function removeFromCart(id){ cart = cart.filter(p => p.id !== id); renderCart(); }
function renderCart(){
  $("cartCount").textContent = cart.reduce((n,p)=>n+p.qty,0);
  $("cartItems").innerHTML = cart.length ? cart.map(p=>`
    <div class="cart-line"><div><b>${safeText(p.name)}</b><small>${safeText(p.gameName)} · Qty ${p.qty} · ${money(p.price*p.qty)}</small></div>
    <button class="remove" data-remove="${p.id}">REMOVE</button></div>`).join("") : '<p class="muted">Your cart is empty.</p>';
  $("cartTotal").textContent = money(cart.reduce((n,p)=>n+p.price*p.qty,0));
}
function showOverlay(){ $("overlay").classList.add("show"); }
function closeAll(){
  $("overlay").classList.remove("show");
  document.querySelectorAll(".drawer,.modal").forEach(el=>el.classList.remove("open","show"));
}
function openCart(){ closeAll(); showOverlay(); $("cartDrawer").classList.add("open"); }
function openModal(id){ closeAll(); showOverlay(); $(id).classList.add("show"); }
function startCheckout(){
  if(!cart.length){toast("Your cart is empty");return;}
  const games = [...new Set(cart.map(p=>p.gameName))];
  $("gameSelect").innerHTML = games.map(g=>`<option>${safeText(g)}</option>`).join("");
  selectedProduct = cart[0];
  $("summaryPackage").textContent = cart.map(p=>`${p.name} × ${p.qty}`).join(", ");
  $("summaryPrice").textContent = money(cart.reduce((n,p)=>n+p.price*p.qty,0));
  openModal("checkoutModal");
}
function createOrder(event){
  event.preventDefault();
  if(!cart.length || !selectedProduct) return;
  const playerId = $("playerId").value.trim();
  const serverId = $("serverId").value.trim();
  if(!playerId){toast("Player ID is required");return;}
  const order = {
    id:"DEMO-" + Date.now().toString().slice(-8),
    createdAt:new Date().toISOString(),
    game:$("gameSelect").value,
    playerId, serverId,
    contact:$("contact").value.trim(),
    items:cart.map(p=>({id:p.id,name:p.name,qty:p.qty,unitPrice:p.price})),
    total:cart.reduce((n,p)=>n+p.price*p.qty,0),
    status:"DEMO ONLY — UNPAID"
  };
  const orders=getOrders(); orders.unshift(order); saveOrders(orders);
  cart=[]; renderCart(); $("checkoutForm").reset(); closeAll();
  $("createdOrderText").textContent = `${order.id} · ${order.game} · ${money(order.total)}. This is a local demo record; no payment was made.`;
  openModal("paymentModal"); renderOrders(); renderAdmin();
}
function renderOrders(){
  const orders=getOrders();
  $("myOrders").innerHTML=orders.length ? orders.slice(0,10).map(o=>`
    <div class="order-row"><div><b>${safeText(o.id)}</b><small>${safeText(o.game)} · Player ID ${safeText(o.playerId)} · ${new Date(o.createdAt).toLocaleString()}</small></div><div style="text-align:right"><b>${money(o.total)}</b><small class="status">UNPAID DEMO</small></div></div>`).join("") : '<p class="muted">No orders yet. Your demo orders will appear here on this device.</p>';
}
function renderAdmin(){
  const orders=getOrders();
  $("adminOrderCount").textContent=orders.length;
  $("adminRevenue").textContent=money(orders.reduce((n,o)=>n+o.total,0));
  $("adminOrders").innerHTML=orders.length ? orders.map(o=>`
    <div class="order-row"><div><b>${safeText(o.id)}</b><small>${safeText(o.game)} · ID ${safeText(o.playerId)} · ${safeText(o.items.map(i=>i.name+" ×"+i.qty).join(", "))}</small></div><div style="text-align:right"><b>${money(o.total)}</b><small class="status">UNPAID DEMO</small></div></div>`).join("") : '<p class="muted">No demo orders yet.</p>';
}
function exportCSV(){
  const orders=getOrders();
  if(!orders.length){toast("No orders to export");return;}
  const rows=[["Order ID","Date","Game","Player ID","Server ID","Items","Total USD","Status"],
    ...orders.map(o=>[o.id,o.createdAt,o.game,o.playerId,o.serverId,o.items.map(i=>i.name+" x"+i.qty).join("; "),o.total,o.status])];
  const csv=rows.map(row=>row.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\n");
  const blob=new Blob([csv],{type:"text/csv;charset=utf-8"});
  const url=URL.createObjectURL(blob); const a=document.createElement("a");
  a.href=url;a.download="cart3r-demo-orders.csv";a.click();URL.revokeObjectURL(url);
}
let toastTimer;
function toast(message){
  $("toast").textContent=message;$("toast").classList.add("show");
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),2200);
}
document.addEventListener("click",e=>{
  const add=e.target.closest("[data-add]"); if(add) addToCart(add.dataset.add);
  const remove=e.target.closest("[data-remove]"); if(remove) removeFromCart(remove.dataset.remove);
  if(e.target.matches("[data-close]")) closeAll();
});
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>setGame(b.dataset.game)));
$("search").addEventListener("input",renderProducts);
$("cartOpen").addEventListener("click",openCart);
$("checkoutOpen").addEventListener("click",startCheckout);
$("checkoutForm").addEventListener("submit",createOrder);
$("overlay").addEventListener("click",closeAll);
$("adminOpen").addEventListener("click",()=>{renderAdmin();openModal("adminModal");});
$("refreshOrders").addEventListener("click",renderOrders);
$("exportOrders").addEventListener("click",exportCSV);
$("clearOrders").addEventListener("click",()=>{
  if(confirm("Delete all local demo orders from this browser?")){
    localStorage.removeItem(STORAGE_KEY);renderOrders();renderAdmin();toast("Local demo orders cleared");
  }
});
renderProducts();renderCart();renderOrders();renderAdmin();
