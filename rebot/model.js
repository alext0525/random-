// Live state of the demo day. apply() is the single place where a change reaches a channel.
let S=null;
const clone=o=>JSON.parse(JSON.stringify(o));
const OPEN=660;
function fresh(lang){
  const d={};
  for(const r of R){
    d[r.id]={items:r.menu.map(m=>({id:m[0],n:L(m[1],m[2]),cost:m[4],c:Object.fromEntries(ALL.map(c=>[c,{on:true,p:m[3]}]))})),
      close:Object.fromEntries(ALL.map(c=>[c,'22:00'])),hol:null,st:{},sold:Object.fromEntries(ALL.map(c=>[c,{}])),rate:{...r.rate},rep:{}};
  }
  const off=(r,i,cs)=>cs.forEach(c=>d[r].items.find(x=>x.id==i).c[c].on=false);
  off('bistro','burger',APPS);off('bistro','cheese',APPS);off('ramen','mochi',['glovo','wolt']);off('miska','smoo',['pyszne']);
  d.forno.items.find(x=>x.id=='cheese4').c.bolt.p=39;
  return {v:2,lang,now:510,ev:0,r:'all',page:'home',p:7,wd:5,d,msgs:[],log:[],mails:[{at:null,d:-1,r:'forno',from:L('Nabiał Italia','Italia Dairy'),t:L('Od stycznia mozzarella w opakowaniach po 5 kg. Cena za kilogram bez zmian.','From January mozzarella comes in 5 kg packs. The price per kilogram stays the same.'),st:L('Do wiadomości','For information')},{at:null,d:-2,r:'pierogi',from:L('Mleczarnia Łąka','Łąka Dairy'),t:L('W Wigilię dostawa tylko do 8.00. Zamówienia przyjmujemy do środy.','On Christmas Eve we deliver only until 8:00. Orders close on Wednesday.'),st:L('Do wiadomości','For information')}],
    inv:[],acct:{},done:{},extra:{},camp:{},flaky:{avail:'bolt',price:'wolt',hours:'pyszne',dish:'glovo',hol:'forno'},talk:lang};
}
const mins=t=>{const [h,m]=t.split(':');return h*60+ +m};
const tx=o=>o==null?'':typeof o=='string'?o:o[S.lang]??o.pl;
const clock=(m,lang=S.lang)=>{const h=String(Math.floor(m/60)).padStart(2,'0'),n=String(m%60).padStart(2,'0');return h+(lang=='pl'?'.':':')+n};
const hhmm=(t,lang=S.lang)=>clock(mins(t),lang);
const num=(n,k=0)=>{const [a,b]=Math.abs(n).toFixed(k).split('.');return (n<0&&+Math.abs(n).toFixed(k)?'−':'')+a.replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0')+(b?(S.lang=='pl'?',':'.')+b:'')};
const zl=n=>num(n,Number.isInteger(Math.round(n*100)/100)?0:2)+'\u00a0zł', zl0=n=>num(Math.round(n))+'\u00a0zł';
const sg=n=>(n>0?'+':n<0?'−':'')+Math.abs(n)+'%';
const cname=(c,lang=S.lang)=>(lang=='en'&&CH[c].e)||CH[c].n;
const day=(d,lang=S.lang)=>dayOf(d).toLocaleDateString(lang=='pl'?'pl-PL':'en-GB',{day:'numeric',month:'short'});
const WD=()=>S.lang=='pl'?['niedziela','poniedziałek','wtorek','środa','czwartek','piątek','sobota']:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const item=(r,id)=>S.d[r]?.items.find(i=>i.id==id);
const BURG=['burger','cheese'];
const wob=(r,c,h)=>1+.05*Math.sin(h*2.300+ALL.indexOf(c)*1.700+r.k*9);
const perMin=(r,c,t)=>t<OPEN||t>=1320?0:base(r,c,2,Math.floor(t/60)-11)/60;
function advance(to){
  for(;S.now<to;S.now++)for(const r of R){const D=S.d[r.id];for(const c of ALL){
    let v=perMin(r,c,S.now);if(!v)continue;const h=Math.floor(S.now/60);v*=wob(r,c,h);v*={bistro:1,pierogi:1.03,forno:.97,ramen:1.06,miska:1.01}[r.id];
    if(r.id=='bistro')v*=1-.42*BURG.filter(i=>!item('bistro',i).c[c].on).length/2; // burgers are 42% of orders
    if(r.id=='bistro'&&S.done.sms&&(h==14||h==15))v*=1.7;
    if(D.st[c]||S.now>=mins(D.close[c]))v=0;
    D.sold[c][h]=(D.sold[c][h]||0)+v;
  }}
}
const typical=(r,c)=>{let s=0;for(let h=11;h<22;h++){const m=Math.max(0,Math.min(60,S.now-h*60));if(m)s+=base(r,c,2,h-11)*m/60}return s};
function sales(x=S.r){
  const by=Object.fromEntries(ALL.map(c=>[c,{o:0,v:0,u:0,f:0}])),o={v:0,o:0,u:0};
  for(const r of RS(x))for(const c of ALL){
    const f=Object.values(S.d[r.id].sold[c]).reduce((a,b)=>a+b,0),n=Math.round(f),a=r.aov[c=='pos'?0:1],u=typical(r,c),b=by[c];
    b.o+=n;b.v+=n*a;b.f+=f*a;b.u+=u*a;o.v+=n*a;o.o+=n;o.u+=u*a;
  }
  let f=0;for(const c of ALL){by[c].diff=by[c].u>60?pct(by[c].f,by[c].u):null;f+=by[c].f}
  return {by,...o,diff:o.u?pct(f,o.u):0,dine:by.pos.v,deliv:o.v-by.pos.v};
}
// one shape for every period: value, comparison and per-channel split
function period(x=S.r,p=S.p){
  if(p==1){const s=sales(x);return {v:s.v,o:s.o,diff:s.diff,od:null,by:s.by,s}}
  const [a,b,c,d]=span(p),n=agg(x,a,b),w=agg(x,c,d),by={};
  for(const k of ALL){const i=agg(x,a,b,[k]),j=agg(x,c,d,[k]);by[k]={o:i.o,v:i.v,u:j.v,diff:pct(i.v,j.v)}}
  return {v:n.v,o:n.o,diff:pct(n.v,w.v),od:pct(n.o,w.o),was:w.v,by};
}
const prevOf=op=>{
  const ids=op.items||(op.item?[op.item]:[]),p={};
  for(const c of op.ch)p[c]=op.kind=='hours'?{close:S.d[op.r].close[c]}:{cells:Object.fromEntries(ids.map(i=>[i,item(op.r,i).c[c]&&{...item(op.r,i).c[c]}]))};
  return p;
};
function apply(op,c){
  if(op.kind=='hol'){S.d[c].hol=op.close;return}
  const D=S.d[op.r];
  if(op.kind=='avail')op.items.forEach(i=>{const x=item(op.r,i).c[c];if(x)x.on=op.on});
  if(op.kind=='price'){const x=item(op.r,op.item).c[c];if(x)x.p=op.price}
  if(op.kind=='hours')D.close[c]=op.close;
  if(op.kind=='dish')item(op.r,op.id).c[c]={on:true,p:op.price};
  if(op.kind=='restore'){const p=op.prev[c];if(p.close)D.close[c]=p.close;else for(const i in p.cells)if(p.cells[i])item(op.r,i).c[c]={...p.cells[i]}}
}
