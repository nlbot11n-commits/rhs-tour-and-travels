// Update these two values with the official RHS contact links before publishing.
const RHS_WHATSAPP_NUMBER = "8801353895907"; // International format, digits only. Example: 8801XXXXXXXXX
const RHS_FACEBOOK_URL = "https://www.facebook.com/share/19zwvpPRVj/";   // Your official Facebook page URL.

const packages = [
 {id:"sitakunda",name:"Sitakunda Adventure",category:"hill",price:1199,oldPrice:1299,tag:"POPULAR ESCAPE",image:"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=85",desc:"Explore green hills, scenic trails and refreshing natural views.",priceLabel:"From"},
 {id:"tanguar",name:"Tanguar Haor",category:"water",price:1599,oldPrice:1699,tag:"NATURE & WATER",image:"https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=85",desc:"Experience open water, beautiful wetlands and peaceful landscapes.",priceLabel:"From"},
 {id:"coxs",name:"Cox's Bazar",category:"water",price:null,tag:"BEACH HOLIDAY",image:"https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=85",desc:"Enjoy the sea breeze, golden sands and a refreshing coastal break.",priceLabel:"Ask for price"},
 {id:"debotakhum",name:"Debotakhum",category:"adventure",price:2199,tag:"ADVENTURE TRIP",image:"https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=900&q=85",desc:"Discover dramatic green scenery and an unforgettable nature escape.",priceLabel:"From"}
];

const grid=document.getElementById("packageGrid");
const select=document.getElementById("packageSelect");
function money(n){return "৳"+Number(n).toLocaleString("en-BD")}
function renderPackages(filter="all"){
  grid.innerHTML="";
  packages.filter(p=>filter==="all"||p.category===filter).forEach(p=>{
    const card=document.createElement("article");card.className="package-card";
    card.innerHTML=`<div class="package-image" style="background-image:url('${p.image}')"><span class="tag">${p.tag}</span></div><div class="package-body"><h3>${p.name}</h3><p>${p.desc}</p><div class="package-meta"><div class="price"><small>${p.priceLabel}</small><b>${p.price?money(p.price):"Contact us"}${p.price?'<span> / person</span>':""}</b>${p.oldPrice?`<small>Seasonal reference: ${money(p.oldPrice)}</small>`:""}</div><button class="card-book" data-book="${p.id}">Book now →</button></div></div>`;
    grid.appendChild(card);
  });
}
packages.forEach(p=>{const o=document.createElement("option");o.value=p.id;o.textContent=p.name;select.appendChild(o)});
renderPackages();
document.getElementById("filters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));b.classList.add("active");renderPackages(b.dataset.filter)});
grid.addEventListener("click",e=>{const b=e.target.closest("[data-book]");if(!b)return;select.value=b.dataset.book;document.getElementById("contact").scrollIntoView({behavior:"smooth"});});
document.getElementById("menuToggle").addEventListener("click",()=>document.getElementById("nav").classList.toggle("open"));
document.querySelectorAll("#nav a").forEach(a=>a.addEventListener("click",()=>document.getElementById("nav").classList.remove("open")));
document.getElementById("year").textContent=new Date().getFullYear();

document.getElementById("bookingForm").addEventListener("submit",async e=>{
 e.preventDefault();
 const form=e.currentTarget, f=new FormData(form),p=packages.find(x=>x.id===f.get("package"));
 if(!p){alert("Please select a tour package.");return}
 const status=document.getElementById("formStatus");
 const bookingId="RHS-"+Date.now().toString(36).toUpperCase();
 const msg=[
  "Assalamu Alaikum, RHS TOUR AND TRAVELS.",
  "I would like to request a tour booking.",
  `Booking reference: ${bookingId}`,
  `Package: ${p.name}`,`Name: ${f.get("name")}`,`Phone: ${f.get("phone")}`,
  `Travel date: ${f.get("date")}`,`Travellers: ${f.get("people")}`,
  `Package price: ${p.price?money(p.price)+" per person":"Price to be confirmed"}`,
  `Email: ${f.get("email")||"Not provided"}`,`Message: ${f.get("message")||"None"}`,
  "Please confirm availability and payment instructions."
 ].join("\\n");
 status.textContent="Submitting your enquiry…";
 try{
   const response=await fetch("/api/bookings",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({
     packageId:p.id,packageName:p.name,name:f.get("name"),phone:f.get("phone"),
     date:f.get("date"),people:Number(f.get("people")),email:f.get("email"),message:f.get("message")
   })});
   const data=await response.json();
   if(!response.ok)throw new Error(data.error||"Could not save the enquiry.");
   const savedId=data.bookingId;
   const whatsappMsg=msg.replace(`Booking reference: ${bookingId}`,`Booking reference: ${savedId}`);
   window.open(`https://wa.me/${RHS_WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMsg)}`,"_blank","noopener");
   status.textContent=`Enquiry ${savedId} saved. WhatsApp is opening. Your booking is not confirmed until RHS staff confirms it.`;
   form.reset();
 }catch(err){
   status.textContent=`Your enquiry could not be saved to the dashboard: ${err.message}. Please contact RHS on WhatsApp directly.`;
 }
});
