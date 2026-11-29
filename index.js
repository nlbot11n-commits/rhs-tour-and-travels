const encoder = new TextEncoder();
const SESSION_SECONDS = 8 * 60 * 60;

function json(data, status=200, headers={}) {
  return new Response(JSON.stringify(data), {status, headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store",...headers}});
}
function cookie(request,name) {
  const raw=request.headers.get("Cookie")||"";
  const part=raw.split(";").map(x=>x.trim()).find(x=>x.startsWith(name+"="));
  return part ? decodeURIComponent(part.slice(name.length+1)) : "";
}
function b64(bytes) {
  let s=""; for(const b of new Uint8Array(bytes)) s+=String.fromCharCode(b);
  return btoa(s).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
}
async function sign(value,secret) {
  const key=await crypto.subtle.importKey("raw",encoder.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  return b64(await crypto.subtle.sign("HMAC",key,encoder.encode(value)));
}
async function makeToken(env) {
  const payload=b64(encoder.encode(JSON.stringify({email:env.ADMIN_EMAIL,exp:Math.floor(Date.now()/1000)+SESSION_SECONDS})));
  return payload+"."+await sign(payload,env.SESSION_SECRET);
}
async function validSession(request,env) {
  if(!env.SESSION_SECRET)return false;
  const token=cookie(request,"rhs_admin");
  const [payload,sig,...rest]=token.split(".");
  if(!payload||!sig||rest.length)return false;
  const expected=await sign(payload,env.SESSION_SECRET);
  if(sig.length!==expected.length)return false;
  let diff=0;for(let i=0;i<sig.length;i++)diff|=sig.charCodeAt(i)^expected.charCodeAt(i);
  if(diff)return false;
  try {const p=JSON.parse(atob(payload.replace(/-/g,"+").replace(/_/g,"/")));return p.email===env.ADMIN_EMAIL&&p.exp>Math.floor(Date.now()/1000)}catch{return false}
}
function sessionCookie(value,maxAge=SESSION_SECONDS) {
  return `rhs_admin=${encodeURIComponent(value)}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`;
}
async function body(request){try{return await request.json()}catch{return null}}
function clean(v,max=300){return typeof v==="string"?v.trim().slice(0,max):""}
async function handleApi(request,env) {
  const url=new URL(request.url),path=url.pathname,method=request.method;
  if(path==="/api/bookings"&&method==="POST"){
    const b=await body(request);
    if(!b)return json({error:"Invalid request."},400);
    const packageId=clean(b.packageId,60),packageName=clean(b.packageName,120),name=clean(b.name,120),phone=clean(b.phone,30),date=clean(b.date,10),email=clean(b.email,160),message=clean(b.message,1000),people=Number(b.people);
    if(!packageId||!packageName||!name||!phone||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isInteger(people)||people<1||people>50||email.length>160)return json({error:"Please check the booking details."},400);
    const bookingId="RHS-"+crypto.randomUUID().slice(0,8).toUpperCase();
    await env.DB.prepare("INSERT INTO bookings (booking_id,package_id,package_name,customer_name,phone,travel_date,people,email,message,status,created_at) VALUES (?,?,?,?,?,?,?,?,?,'pending',?)")
      .bind(bookingId,packageId,packageName,name,phone,date,people,email||null,message||null,new Date().toISOString()).run();
    return json({ok:true,bookingId},201);
  }
  if(path==="/api/admin/login"&&method==="POST"){
    const b=await body(request);
    if(!env.ADMIN_EMAIL||!env.ADMIN_PASSWORD||!env.SESSION_SECRET)return json({error:"Admin secrets are not configured yet."},503);
    if(!b||clean(b.email,160).toLowerCase()!==env.ADMIN_EMAIL.toLowerCase()||typeof b.password!=="string"||b.password!==env.ADMIN_PASSWORD)return json({error:"Email or password is incorrect."},401);
    const token=await makeToken(env);
    return json({ok:true},200,{"set-cookie":sessionCookie(token)});
  }
  if(path==="/api/admin/me"&&method==="GET")return await validSession(request,env)?json({ok:true}):json({error:"Please sign in."},401);
  if(path==="/api/admin/logout"&&method==="POST")return json({ok:true},200,{"set-cookie":sessionCookie("",0)});
  if(path.startsWith("/api/admin/")){
    if(!await validSession(request,env))return json({error:"Please sign in again."},401);
    if(path==="/api/admin/bookings"&&method==="GET"){
      const {results=[]}=await env.DB.prepare("SELECT booking_id,package_id,package_name,customer_name,phone,travel_date,people,email,message,status,created_at FROM bookings ORDER BY created_at DESC LIMIT 500").all();
      return json({bookings:results});
    }
    const match=path.match(/^\/api\/admin\/bookings\/([^/]+)$/);
    if(match&&method==="PATCH"){
      const b=await body(request),status=b?.status;
      if(!["pending","confirmed","cancelled"].includes(status))return json({error:"Invalid status."},400);
      const result=await env.DB.prepare("UPDATE bookings SET status=? WHERE booking_id=?").bind(status,decodeURIComponent(match[1])).run();
      if(!result.meta.changes)return json({error:"Booking not found."},404);
      return json({ok:true});
    }
    return json({error:"Not found."},404);
  }
  return null;
}
export default {
  async fetch(request,env) {
    const url=new URL(request.url);
    if(url.pathname.startsWith("/api/")){
      try {const response=await handleApi(request,env);return response||json({error:"Not found."},404)}
      catch(e){return json({error:"Server error. Please try again."},500)}
    }
    return env.ASSETS.fetch(request);
  }
};
