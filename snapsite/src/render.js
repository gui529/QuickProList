(function(root){
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const hex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const lum=h=>{const[r,g,b]=rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const onColor=h=>ratio(h,'#ffffff')>=ratio(h,'#14141a')?'#ffffff':'#14141a';
const darken=h=>{let c=h;for(let i=0;i<20&&ratio(c,'#ffffff')<4.5;i++)c=hex(rgb(c).map(v=>v*.88));return c};
const tint=h=>hex(rgb(h).map(v=>v*.08+255*.92));

function site(d){
  const m=d.main,a=d.accent,v=k=>String(d[k]||'').trim();
  const name=v('name')||'My Business',src=esc(d.logo);
  const lines=s=>esc(s).replace(/\n/g,'<br>');
  const card=(t,body)=>body?`<div style="background:#fff;border-radius:14px;padding:18px"><h3 style="margin:0 0 6px;color:${darken(m)};font-size:18px">${t}</h3><p style="margin:0;color:#14141a">${lines(body)}</p></div>`:'';
  const contact=[v('phone'),v('addr')].filter(Boolean).join('\n');
  return`<div style="font-family:system-ui,sans-serif;background:${tint(a)};color:#14141a;text-align:left;line-height:1.5;overflow-wrap:anywhere">
<header style="display:flex;gap:12px;align-items:center;padding:14px 20px;background:#fff"><img src="${src}" alt="" style="width:52px;height:52px;object-fit:contain"><b style="font-size:20px;color:${darken(m)}">${esc(name)}</b></header>
<div style="background:${m};color:${onColor(m)};padding:44px 20px"><h1 style="margin:0 0 20px;font-size:32px;line-height:1.15;font-family:system-ui,sans-serif">${esc(v('head')||'Welcome to '+name)}</h1>${v('phone')?`<a href="tel:${esc(v('phone').replace(/[^\d+]/g,''))}" style="display:inline-block;background:${a};color:${onColor(a)};padding:12px 22px;border-radius:12px;font-weight:700;text-decoration:none">Call ${esc(v('phone'))}</a>`:''}</div>
<div style="display:grid;gap:14px;padding:20px;max-width:720px;margin:0 auto">${card('About us',v('about'))}${card('Hours',v('hours'))}${card('Contact',contact)}</div>
<footer style="padding:20px;text-align:center;font-size:14px">${esc(name)}</footer></div>`;
}
const api={esc,onColor,darken,tint,rgb,hex,site};
if(typeof module!=='undefined')module.exports=api;else root.Render=api;
})(globalThis);
