const F={name:50,head:120,about:800,phone:30,addr:200,hours:200};
const out=(body,status,type,extra)=>new Response(body,{status,headers:{'content-type':type+'; charset=utf-8',...extra}});
const json=(o,s)=>out(JSON.stringify(o),s,'application/json');
const get=async(q,n)=>(await q('select body from app where name=$1',[n]))[0].body;
export default async function(req,q){
  try{
    const p=new URL(req.url).pathname;
    if(p==='/')return out(await get(q,'html'),200,'text/html');
    if(p==='/render.js')return out(await get(q,'render'),200,'text/javascript');
    await import('data:text/javascript,'+encodeURIComponent(await get(q,'render')));
    const{site,esc}=globalThis.Render;
    if(p.startsWith('/s/')){
      const[row]=await q('select data from sites where slug=$1',[p.slice(3)]);
      if(!row)return out('Site not found',404,'text/plain');
      const d=typeof row.data==='string'?JSON.parse(row.data):row.data;
      return out('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(d.name)+'</title></head><body style="margin:0">'+site(d)+'</body></html>',200,'text/html',{'content-security-policy':"default-src 'none'; img-src data:; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'"});
    }
    if(p!=='/api/publish'||req.method!=='POST')return out('Not found',404,'text/plain');
    const raw=await req.text();
    if(raw.length>800000)return json({error:'That logo is too large.'},413);
    const b=JSON.parse(raw);
    const color=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c);
    if(!color(b.main)||!color(b.accent))return json({error:'Pick a color look first.'},400);
    if(typeof b.logo!=='string'||b.logo.length>700000||!/^data:image\/(png|svg\+xml)[;,]/.test(b.logo))return json({error:'That logo is too large or not supported.'},400);
    const d={main:b.main,accent:b.accent,logo:b.logo};
    for(const[k,max]of Object.entries(F))d[k]=String(b[k]||'').slice(0,max);
    if(!d.name.trim())return json({error:'Add your business name.'},400);
    const ip=(req.headers.get('x-forwarded-for')||'').split(',').pop().trim();
    const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ip))),x=>x.toString(16).padStart(2,'0')).join('');
    const[c]=await q("select count(*) filter (where ip_hash=$1 and created_at>now()-interval '1 day') as mine, count(*) as total from sites",[hash]);
    if(Number(c.mine)>=10||Number(c.total)>=300)return json({error:'Publishing limit reached. Try again later.'},429);
    const base=d.name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,30)||'site';
    const slug=base+'-'+crypto.randomUUID().slice(0,6);
    await q('insert into sites (slug,data,ip_hash) values ($1,$2::jsonb,$3)',[slug,JSON.stringify(d),hash]);
    return json({slug},201);
  }catch(e){console.error(e);return json({error:"Something went wrong. Please try again."},500)}
}
