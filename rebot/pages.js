// Every screen as a function that returns HTML. State comes from S, numbers from data.js and model.js.
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),T=(pl,en)=>S.lang=='pl'?pl:en;
const I=(d,s=20)=>`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICON={home:'<path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z"/>',sales:'<path d="M4 20V11M10 20V4M16 20v-7M21 20H3"/>',menu:'<path d="M6 3v7a2 2 0 0 0 4 0V3M8 12v9M17 3c-2 1-3 4-3 7h3v11"/>',rev:'<path d="M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z"/>',sup:'<path d="M3 7h11v10H3zM14 11h4l3 3v3h-7M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/>',money:'<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6"/>',mkt:'<path d="M4 10v4h3l9 5V5L7 10zM19 9a4 4 0 0 1 0 6"/>',comp:'<path d="M4 21V9l2-5h12l2 5v12zM4 9h16M9 21v-6h6v6"/>',kit:'<path d="M7 21h10M7 17h10v-5a4 4 0 0 0 1-7.500 4.500 4.500 0 0 0-8.500-1A4 4 0 0 0 7 12z"/>',hist:'<path d="M12 7v5l3 2M4 12a8 8 0 1 0 2.500-5.800M4 4v4h4"/>',spark:'<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>'};
const NAV=()=>[['home',T('Przegląd','Overview')],['sales',T('Sprzedaż','Sales')],['menu',T('Menu i godziny','Menu and hours')],['rev',T('Opinie','Reviews')],['kit',T('Kuchnia','Kitchen')],['sup',T('Dostawcy','Suppliers')],['money',T('Rozliczenia','Settlements')],['mkt',T('Marketing','Marketing')],['comp',T('Konkurencja','Competitors')],['hist',T('Historia','History')]];

// ---------- illustrated storefronts ----------
const LOOK={
 bistro:{w:'#f0e3cb',d:'#dccaa9',a:'#7a45e6',b:'#fff6e6',top:'<path d="M14 40h172v12H14z" fill="#cdb891"/><path d="M22 28h156v12H22z" fill="#f0e3cb"/>',sign:'#2a1c52'},
 pierogi:{w:'#c9674a',d:'#ab5238',a:'#fff1dc',b:'#f0b84b',top:'<path d="M14 52L100 8l86 44z" fill="#7d3a28"/><path d="M36 52l64-33 64 33z" fill="#c9674a"/><circle cx="100" cy="38" r="8" fill="#ffe7a8"/>',sign:'#5b2618'},
 forno:{w:'#f3cf9b',d:'#dcb27a',a:'#d2392c',b:'#fff6e6',top:'<path d="M14 52V34h30V22h112v12h30v18z" fill="#f3cf9b"/><path d="M14 46h172v6H14z" fill="#d79f5e"/><path d="M148 22V4h16v30h-16z" fill="#a8593b"/><path d="M144 2h24v6h-24z" fill="#7d3a28"/>',sign:'#1f5a3c'},
 ramen:{w:'#3a3644',d:'#2a2732',a:'#e0452f',b:'#e0452f',top:'<path d="M4 50c30-4 50-14 96-30 46 16 66 26 96 30v6H4z" fill="#22202a"/><path d="M96 14h8v10h-8z" fill="#22202a"/>',sign:'#e0452f'},
 miska:{w:'#a9c79a',d:'#8db07d',a:'#fdfbf2',b:'#4f8a4c',top:'<path d="M14 52V30c0-6 4-10 10-10h152c6 0 10 4 10 10v22z" fill="#a9c79a"/><path d="M26 20c-2-10 8-14 12-8 4-8 16-6 16 2 6-4 14 0 12 6zM134 20c0-8 10-10 14-4 4-8 16-4 14 4z" fill="#4f8a4c"/>',sign:'#2f5a35'}};
const FOOD={
 bistro:'<path d="M0 14c0-10 8-15 19-15s19 5 19 15z" fill="#d98a3a"/><path d="M-2 15h42v4H-2z" fill="#6fae45"/><path d="M0 19h38v7H0z" fill="#6b3420"/><path d="M0 19h38l-6 5-5-5z" fill="#f5b82e"/><path d="M1 27h36v3c0 3-2 5-5 5H6c-3 0-5-2-5-5z" fill="#d98a3a"/><path d="M10 5l3 1M19 3l3 1M27 6l2 1" stroke="#fbe3b5" stroke-width="2" stroke-linecap="round"/>',
 pierogi:'<ellipse cx="19" cy="28" rx="24" ry="7" fill="#fff"/><path d="M-1 26c0-11 7-17 14-17s13 6 13 17z" fill="#f2d79b"/><path d="M12 26c0-11 7-17 14-17s13 6 13 17z" fill="#f8e3b0"/><path d="M15 23c2-7 6-10 11-10s9 3 11 10" fill="none" stroke="#d9b26a" stroke-width="2" stroke-dasharray="3 3"/>',
 forno:'<circle cx="19" cy="17" r="19" fill="#d98a3a"/><circle cx="19" cy="17" r="15" fill="#f7c948"/><g fill="#c8372b"><circle cx="13" cy="11" r="4"/><circle cx="26" cy="13" r="4"/><circle cx="17" cy="24" r="4"/></g><path d="M20 17l5 7M9 18l3 1" stroke="#3f8a45" stroke-width="3" stroke-linecap="round"/>',
 ramen:'<path d="M-4 13h46c0 13-9 21-23 21S-4 26-4 13z" fill="#e0452f"/><path d="M-4 13h46v4H-4z" fill="#fff1dc"/><path d="M2 13c2-6 6-6 8 0s6 6 8 0 6-6 8 0 6 6 8 0" fill="none" stroke="#f3cf7a" stroke-width="3"/><circle cx="12" cy="9" r="6" fill="#fff"/><circle cx="12" cy="9" r="3" fill="#f5a623"/><path d="M26 12L40-6M31 12L44-3" stroke="#8a5a34" stroke-width="2.500" stroke-linecap="round"/>',
 miska:'<path d="M-3 14h44c0 13-9 20-22 20S-3 27-3 14z" fill="#fdfbf2"/><circle cx="7" cy="9" r="7" fill="#4f8a4c"/><circle cx="19" cy="6" r="8" fill="#f08a5d"/><circle cx="31" cy="9" r="7" fill="#8bbf5a"/><path d="M13 13c0-5 12-5 12 0z" fill="#f7c948"/>'};
function shop(r,flag){
  const k=LOOK[r.id],eve=S.now>=990,glass=eve?'#ffd98a':'#fbe9c6',aw=[];
  for(let i=0;i<9;i++)aw.push(`<path d="M${17+i*18.500} 82h18.500v18a9.250 9.250 0 0 1-18.500 0z" fill="${i%2?k.b:k.a}"/>`);
  const ramen=r.id=='ramen';
  return `<svg viewBox="0 0 200 190" role="img" aria-label="${esc(r.n)}"><ellipse cx="100" cy="183" rx="96" ry="6" fill="#000" opacity=".14"/>${k.top}
  <path d="M14 52h172v130H14z" fill="${k.w}"/><path d="M150 52h36v130h-36z" fill="${k.d}" opacity=".55"/>
  <path d="M24 57h152v21H24z" fill="${k.sign}"/><text x="100" y="72.500" text-anchor="middle" font-size="14" font-weight="700" fill="#fff" font-family="Helvetica Neue,Helvetica,Arial,sans-serif">${esc(r.n)}</text>
  <path d="M26 96h92v62H26z" fill="#2b2433"/><path d="M29 99h86v56H29z" fill="${glass}"/><path d="M29 128h86v27H29z" fill="#b9834f" opacity=".45"/><path d="M29 139h86v16H29z" fill="#8a5a34"/>
  <path d="M48 99v7M94 99v7" stroke="#2b2433" stroke-width="1.500"/><path d="M41 113c0-9 14-9 14 0zM87 113c0-9 14-9 14 0z" fill="${k.a=='#fff1dc'||k.a=='#fdfbf2'?k.b:k.a}"/>
  <g transform="translate(53 109)">${FOOD[r.id]}</g>
  <path d="M128 96h40v86h-40z" fill="#2b2433"/><path d="M132 100h32v50h-32z" fill="${glass}"/><path d="M132 154h32v24h-32z" fill="${k.sign}"/><circle cx="160" cy="146" r="2" fill="#fff"/>
  ${ramen?'<path d="M130 98h11v26h-11zM142.500 98h11v26h-11zM155 98h11v26h-11z" fill="#e0452f"/><circle cx="148" cy="110" r="4" fill="#fff"/>':''}
  ${aw.join('')}<path d="M14 78h172v6H14z" fill="${k.sign}"/>
  <path d="M26 158h92v5H26z" fill="${k.d}"/>
  <g><path d="M170 160h18l-3 22h-12z" fill="#8a5a34"/><path d="M179 162c-14-6-12-22-6-24 0-8 12-8 12 0 8 2 8 18-6 24z" fill="#5f9a55"/></g>
  ${r.id=='forno'||r.id=='bistro'?'<path d="M18 168h24M30 168v14M22 182l3-14M38 182l-3-14" stroke="#e8792b" stroke-width="3" stroke-linecap="round"/><path d="M50 168h24M54 182l3-14M70 182l-3-14" stroke="#e8792b" stroke-width="3" stroke-linecap="round"/>':''}
  ${flag?`<g><circle cx="176" cy="22" r="17" fill="#d9520f"/><text x="176" y="28.500" text-anchor="middle" font-size="19" font-weight="700" fill="#fff" font-family="Helvetica Neue,Helvetica,Arial,sans-serif">${flag}</text></g>`:''}</svg>`;
}
const mini=r=>`<svg viewBox="-6 -10 52 50" width="26" height="25" aria-hidden="true">${FOOD[r]}</svg>`;

// ---------- building blocks ----------
const delta=(d,txt='')=>d==null?'':`<span class="d ${d<=-5?'low':d>=5?'up':''}">${sg(d)}${txt?' '+txt:''}</span>`;
const vs=()=>S.p==1?T('wobec typowego wtorku','vs typical Tuesday'):S.p==7?T('wobec poprzednich 7 dni','vs previous 7 days'):T('wobec poprzednich 30 dni','vs previous 30 days');
const PLBL=()=>S.p==1?T(`Dziś do ${clock(S.now)}`,`Today by ${clock(S.now)}`):S.p==7?T('Ostatnie 7 dni','Last 7 days'):T('Ostatnie 30 dni','Last 30 days');
const head=(h,k,sub='')=>`<div class="hd"><div><h2>${h}</h2>${sub?`<p class="mut">${sub}</p>`:''}</div>${k?`<button class="ask" data-an="${k}">${I(ICON.spark,18)}${T('Analizuj z Rebotem','Analyze with Rebot')}</button>`:''}</div>`;
const card=(t,b,c='')=>`<section class="card ${c}">${t?`<h3>${t}</h3>`:''}${b}</section>`;
const kpi=a=>`<div class="kpi">${a.map(([l,v,d])=>`<div><span>${l}</span><b>${v}</b>${d||''}</div>`).join('')}</div>`;
const tab=(h,rows,c='')=>`<div class="scroll"><table class="${c}"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
const tr=(a,c='')=>`<tr class="${c}">${a.map(x=>`<td>${x}</td>`).join('')}</tr>`;
function hbars(rows,key){ // [label, value, text, comparison, diff]
  const mx=Math.max(1,...rows.map(r=>Math.max(Math.abs(r[1]),r[3]||0)));
  return `<div class="bars">${rows.map(r=>`<div class="bar" data-tip="${esc(tx(r[0]))}: ${esc(r[2])}${r[3]!=null?`, ${T('porównanie','comparison')} ${zl0(r[3])}`:''}"><span>${esc(tx(r[0]))}</span><div class="track"><i class="${r[1]<0?'neg':''}" style="width:${Math.abs(r[1])/mx*100}%"></i>${r[3]!=null?`<u style="left:${r[3]/mx*100}%"></u>`:''}</div><span>${r[2]}${r[4]!=null?' '+delta(r[4]):''}</span></div>`).join('')}</div>${key?`<p class="key"><span><i></i>${PLBL()}</span><span><u></u>${key}</span></p>`:''}`;
}
function line(id,now,was,labels,keys){ return `<div class="line" data-line='${esc(JSON.stringify({now,was,labels,keys}))}'></div><p class="key"><span><i></i>${keys[0]}</span><span><i class="g"></i>${keys[1]}</span></p>` }
function drawLines(){
  document.querySelectorAll('.line').forEach(el=>{
    const d=JSON.parse(el.dataset.line),W=el.clientWidth,H=190,l=62,r=14,t=10,b=24,raw=Math.max(...d.now,...d.was),e=10**Math.floor(Math.log10(raw||1)),mx=[1,1.5,2,3,4,5,7.5,10].map(k=>k*e).find(v=>v>=raw)||raw,x=i=>l+i*(W-l-r)/(d.now.length-1),y=v=>t+(1-v/mx)*(H-t-b),P=a=>a.map((v,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)).join('');
    const step=Math.ceil(d.now.length/(W/74));
    el.innerHTML=`<svg width="${W}" height="${H}" role="img" aria-label="${esc(d.keys.join(', '))}">${[0,.5,1].map(k=>`<path d="M${l} ${y(mx*k)}H${W-r}" class="grid"/><text x="${l-8}" y="${y(mx*k)+4}" text-anchor="end">${mx*k>=1000?num(mx*k/1000,mx*k%1000?1:0)+T(' tys.','k'):num(mx*k)}</text>`).join('')}${d.labels.map((s,i)=>i%step==0?`<text x="${x(i)}" y="${H-5}" text-anchor="${i==d.labels.length-1?'end':i?'middle':'start'}">${esc(s)}</text>`:'').join('')}<path d="${P(d.was)}" class="was"/><path d="${P(d.now)}" class="nowl"/><path class="cross" d=""/><circle r="5" class="dot" cx="${x(d.now.length-1)}" cy="${y(d.now.at(-1))}"/></svg>`;
    const s=el.firstChild;el.onpointermove=ev=>{const i=Math.max(0,Math.min(d.now.length-1,Math.round((ev.clientX-el.getBoundingClientRect().left-l)/((W-l-r)/(d.now.length-1)))));s.querySelector('.cross').setAttribute('d',`M${x(i)} ${t}V${H-b}`);s.querySelector('.dot').setAttribute('cx',x(i));s.querySelector('.dot').setAttribute('cy',y(d.now[i]));el.dataset.tip=`${d.labels[i]}: ${zl(d.now[i])}, ${d.keys[1].toLowerCase()}: ${zl(d.was[i])}`};
  });
}
const issueRow=i=>`<li><span class="dotp"></span><div><b>${esc(tx(i.t))}</b><small>${i.r!='all'&&S.r=='all'?esc(rest(i.r).n)+'. ':''}${esc(tx(i.s))}</small></div><button data-fix="${i.id}">${T('Rozwiąż','Resolve')}</button></li>`;
const issuesCard=(f,n=6)=>{const a=issues(S.r).filter(f||(()=>1));return card(T('Wymaga decyzji','Needs a decision')+(a.length?` (${a.length})`:''),a.length?`<ul class="iss">${a.slice(0,n).map(issueRow).join('')}</ul>`:`<p class="mut">${T('Wszystko załatwione.','All settled.')}</p>`)};
const stars=n=>`<span class="stars" aria-label="${n}/5">${'★'.repeat(n)}<i>${'★'.repeat(5-n)}</i></span>`;

// ---------- pages ----------
const PAGES={
home(){
  const P=period(),n=issues(S.r);
  const rate=x=>{const a=RS(x).flatMap(r=>Object.values(S.d[r.id].rate));return a.reduce((s,v)=>s+v,0)/a.length};
  const k=kpi([[T('Sprzedaż','Sales'),zl(P.v),delta(P.diff,vs())],[T('Zamówienia','Orders'),num(P.o),P.od==null?'':delta(P.od,vs())],[T('Średni rachunek','Average order'),P.o?zl0(P.v/P.o):'–',''],[T('Średnia ocena w aplikacjach','Average app rating'),num(rate(S.r),1),'']]);
  if(S.r=='all'){
    return head(T('Pięć lokali','Five restaurants')+`, ${PLBL().toLowerCase()}`,'home')+
    `<div class="street ${S.now>=990?'eve':''}"><div class="row">${R.map(r=>{const z=period(r.id),c=n.filter(i=>i.r==r.id).length;return `<button data-r="${r.id}" aria-label="${esc(r.n)}">${shop(r,c)}<span class="lab"><b>${zl(z.v)}</b>${S.p==1&&S.now<=OPEN?`<small>${T('otwarcie o 11.00','opens at 11:00')}</small>`:delta(z.diff)||'<small>&nbsp;</small>'}</span></button>`}).join('')}</div></div>`+k+
    `<div class="two">${issuesCard(null,7)}${card(T('Porównanie lokali','Restaurant comparison'),tab([T('Lokal','Restaurant'),T('Sprzedaż','Sales'),T('Zmiana','Change'),T('Dostawy','Delivery'),'Glovo','Google'],R.map(r=>{const z=period(r.id),t=r.topics.google,g=r.rev.filter(v=>v[0]=='google');return tr([`<button class="lnk" data-r="${r.id}">${mini(r.id)}${esc(r.n)}</button>`,zl(z.v),delta(z.diff)||'–',z.v?Math.round((z.v-z.by.pos.v)/z.v*100)+'%':'–',`<span class="${S.d[r.id].rate.glovo<r.rate.glovo?'low':''}">${num(S.d[r.id].rate.glovo,1)}</span>`,`${t[4]}/${t[0]} ${T('pochwał','praise')}`])}),'cmp wd'))}</div>`;
  }
  const r=rest(S.r);
  return head(r.n+`, ${PLBL().toLowerCase()}`,'home',tx(r.kind)+', '+r.s)+
  `<div class="solo ${S.now>=990?'eve':''}"><div class="pic">${shop(r,0)}</div>${k}</div><div class="two">${issuesCard()}${card(T('Sprzedaż według kanałów','Sales by channel'),hbars(ALL.map(c=>[cname(c),P.by[c].v,zl(P.by[c].v),P.by[c].u,P.by[c].diff]),vs().replace(/^\S+ /,'')))}</div>`;
},
sales(){
  const P=period();let trend;
  if(S.p==1){
    const v=HRS.map((h,i)=>[RS(S.r).reduce((a,r)=>a+ALL.reduce((x,c)=>x+(S.d[r.id].sold[c][h]||0),0),0),RS(S.r).reduce((a,r)=>a+ALL.reduce((x,c)=>x+base(r,c,2,i),0),0)]),top=Math.max(...v.flat());
    trend=card(T('Zamówienia według godzin','Orders by hour'),`<div class="cols">${v.map((x,i)=>`<div tabindex="0" data-tip="${HRS[i]}:00–${HRS[i]+1}:00. ${T('Dziś','Today')} ${Math.round(x[0])}, ${T('zwykle','usually')} ${Math.round(x[1])}"><i style="height:${x[0]/top*140}px"></i><u style="bottom:${22+x[1]/top*140}px"></u><span>${HRS[i]}</span></div>`).join('')}</div><p class="key"><span><i></i>${T('Dziś','Today')}</span><span><u></u>${T('Typowy wtorek','Typical Tuesday')}</span></p>`);
  }else{
    const [a,b,c]=span(S.p),n=b-a+1,f=o=>Array.from({length:n},(_,i)=>agg(S.r,o+i,o+i).v);
    trend=card(T('Sprzedaż dzień po dniu','Sales day by day'),line('t',f(a),f(c),Array.from({length:n},(_,i)=>day(a+i)),[PLBL(),T('Poprzedni okres','Previous period')]));
  }
  const q=S.p==1?7:S.p,g=heat(S.r,q),mx=Math.max(...g.flat()),w=WD(),ord=[1,2,3,4,5,6,0];
  const ht=`<div class="heat"><span></span>${HRS.map(h=>`<span>${h}</span>`).join('')}${ord.map(d=>`<span>${w[d].slice(0,3)}</span>${g[d].map((v,i)=>`<i data-tip="${w[d]}, ${HRS[i]}:00: ${T('średnio','on average')} ${Math.round(v)} ${T('zamówień','orders')}" style="--v:${Math.round(8+v/mx*92)}%"></i>`).join('')}`).join('')}</div><p class="mut">${T('Ciemniejsze pole to więcej zamówień','Darker means more orders')} (${S.p==30?T('średnia z 4 tygodni','4-week average'):T('ostatnie 7 dni','last 7 days')}).</p>`;
  const ds=RS(S.r).flatMap(r=>dishes(r,q).map(d=>({...d,r}))).sort((a,b)=>b.v-a.v).slice(0,8);
  return head(T('Sprzedaż','Sales')+': '+zl(P.v),'sales',`${PLBL()}, ${sg(P.diff)} ${vs()}`)+trend+
  `<div class="two">${S.r=='all'?card(T('Według lokali','By restaurant'),hbars(R.map(r=>{const z=period(r.id);return [r.s,z.v,zl(z.v),S.p==1?z.s.u:z.was,z.diff]}),vs().replace(/^\S+ /,''))):''}${card(T('Według kanałów','By channel'),hbars(ALL.map(c=>[cname(c),P.by[c].v,zl(P.by[c].v),P.by[c].u,P.by[c].diff]),vs().replace(/^\S+ /,'')))}${card(T('Kiedy goście zamawiają','When guests order'),ht)}
  ${card(T('Najlepiej sprzedające się dania','Best-selling dishes'),tab([T('Danie','Dish'),T('Sztuk','Sold'),T('Sprzedaż','Sales'),T('Zmiana','Change')],ds.map(d=>tr([`${esc(tx(d.n))}${S.r=='all'?`<small>${d.r.s}</small>`:''}`,num(d.u),zl0(d.v),delta(d.ch)]))))}</div>`;
},
menu(){
  if(S.r=='all'){
    const off=R.map(r=>[r,S.d[r.id].items.flatMap(i=>ALL.filter(c=>i.c[c]&&!i.c[c].on))]);
    const t=off.reduce((a,o)=>a+o[1].length,0);
    return head(t?T(`Wyłączone pozycje w aplikacjach: ${t}`,`Items switched off in apps: ${t}`):T('Wszystkie dania są w sprzedaży','Every dish is on sale'),'menu',T('Wybierz lokal, aby zobaczyć całe menu i ceny w każdym kanale.','Choose a restaurant to see its full menu and prices in every channel.'))+
    `<div class="tiles">${R.map(r=>{const D=S.d[r.id],o=D.items.filter(i=>ALL.some(c=>i.c[c]&&!i.c[c].on)),cl=[...new Set(Object.values(D.close))];return `<button class="card tile" data-r="${r.id}"><span class="tp">${mini(r.id)}<b>${esc(r.n)}</b></span><span>${T('Dań w menu','Dishes')}: ${D.items.length}</span><span class="${o.length?'low':''}">${o.length?T('Wyłączone: ','Off: ')+esc(o.map(i=>tx(i.n)).join(', ')):T('Wszystko włączone','Everything on')}</span><span>${T('Dziś do ','Today until ')}${cl.map(c=>hhmm(c)).join(' / ')}</span><span class="${D.hol?'':'low'}">${T('Wigilia: ','Christmas Eve: ')}${D.hol?T('do ','until ')+hhmm(D.hol):T('zwykłe godziny','normal hours')}</span></button>`}).join('')}</div>`+issuesCard(i=>i.page=='menu');
  }
  const r=rest(S.r),D=S.d[S.r],mg=Object.fromEntries(dishes(r,S.p==1?7:S.p).map(d=>[d.id,d])),o=D.items.filter(i=>ALL.some(c=>i.c[c]&&!i.c[c].on)).length;
  const cell=(i,c)=>{const x=i.c[c];if(!x)return `<span class="mut">${T('brak','none')}</span>`;const odd=i.c.pos&&x.p!=i.c.pos.p;return `<button data-i="${i.id}" data-c="${c}" class="${x.on?odd?'odd':'':'off'}" aria-label="${esc(tx(i.n))}, ${cname(c)}: ${x.on?zl(x.p):T('wyłączone','off')}">${x.on?zl(x.p):T('wył.','off')}</button>`};
  return head(o?T(`Wyłączone dania: ${o}`,`Dishes switched off: ${o}`):T('Wszystkie dania są w sprzedaży','Every dish is on sale'),'menu',T('Kliknij cenę, aby udać, że ktoś w kuchni zmienił menu bez Rebota.','Click a price to pretend someone in the kitchen changed the menu without Rebot.'))+
  (D.st.uber?`<p class="flag">${D.st.uber=='pause'?T('Uber Eats jest wstrzymany.','Uber Eats is paused.'):T('Uber Eats: lokal odrzuca zamówienia.','Uber Eats: the restaurant is rejecting orders.')}</p>`:'')+
  `<div class="card flush">${tab([T('Danie','Dish'),...ALL.map(c=>c=='pos'?T('Kasa','Till'):cname(c)),T('Marża','Margin')],[...D.items.map(i=>{const p=i.c.pos?.p,m=i.cost&&p?Math.round((1-i.cost/p)*100):null;return tr([esc(tx(i.n)),...ALL.map(c=>cell(i,c)),m==null?'–':`<span class="${m<55?'low':''}">${m}%</span>`])}),tr([T('Zamknięcie dziś','Closing today'),...ALL.map(c=>`<span class="${D.close[c]!='22:00'?'chg':''}">${hhmm(D.close[c])}</span>`),''],'hrs'),tr([T('Wigilia','Christmas Eve'),...ALL.map(()=>D.hol?`<span class="chg">${hhmm(D.hol)}</span>`:'22'+T('.',':')+'00'),''],'hrs')],'matrix')}</div>`+
  (D.plan?`<p class="flag">${T('Jutro: burgery wyłączone w aplikacjach do 12.00.','Tomorrow: burgers off in the apps until 12:00.')}</p>`:'')+issuesCard(i=>i.page=='menu');
},
rev(){
  const rs=RS(S.r),all=rs.flatMap(r=>r.rev.map((v,i)=>({r,i,v,rep:S.d[r.id].rep[i]}))).sort((a,b)=>(a.v[6]||a.rep?1:0)-(b.v[6]||b.rep?1:0)||a.v[1]-b.v[1]||a.v[2]-b.v[2]),bad=S.d.forno.rate.glovo<4.9&&(S.r=='all'||S.r=='forno');
  const T7=(k,i)=>rs.reduce((a,r)=>a+r.topics[k][i],0);
  return head(bad?T('Goście Forno piszą o zimnej pizzy','Forno guests are writing about cold pizza'):T('Opinie gości','Guest reviews'),'rev',T('Oceny w aplikacjach i opinie z ostatnich 7 dni','App ratings and reviews from the last 7 days'))+
  `<div class="two">${card(T('Oceny w aplikacjach','App ratings'),tab(['',...APPS.map(c=>cname(c))],rs.map(r=>tr([esc(r.s),...APPS.map(c=>{const v=S.d[r.id].rate[c];return `<span class="${v<r.rate[c]?'low':''}">${num(v,1)}</span>`})])),'eq wd'))}
  ${card(T('Co się powtarza','What keeps coming up'),tab([T('Ostatnie 7 dni','Last 7 days'),'Glovo','Google Maps'],[tr([T('Nowe opinie','New reviews'),T7('glovo',0),T7('google',0)]),...TOP.map((t,j)=>tr([tx(TOPN[t]),T7('glovo',j+1),T7('google',j+1)]))]))}</div>`+
  card(T('Wybrane opinie','Selected reviews'),`<ul class="revs">${all.slice(0,S.r=='all'?12:9).map(({r,i,v,rep})=>`<li>${stars(v[1])}<div><p>${esc(T(v[4],v[5]))}</p><small>${S.r=='all'?esc(r.s)+', ':''}${SRC[v[0]]}, ${day(-v[2])}, ${tx(TOPN[v[3]]).toLowerCase()}</small></div>${v[6]||rep?`<small class="ok">${T('Odpowiedziano','Replied')}</small>`:`<button data-rep="${r.id}:${i}">${T('Odpowiedz','Reply')}</button>`}</li>`).join('')}</ul>`);
},
kit(){
  const w=S.wd,W=WD(),rs=RS(S.r),L0=rs.map(r=>[r,load(r,w)]),t=L0.flatMap(([r,a])=>a.map(z=>({r,...z}))).sort((a,b)=>b.min-a.min)[0];
  const days=`<div class="seg wrap" role="group" aria-label="${T('Dzień tygodnia','Weekday')}">${[1,2,3,4,5,6,0].map(d=>`<button data-wd="${d}" aria-pressed="${d==w}">${W[d].slice(0,3)}</button>`).join('')}</div>`;
  const one=([r,a])=>card(rs.length>1?esc(r.n):T('Czas przygotowania według godzin','Preparation time by hour'),`<div class="cols ${rs.length>1?'sm':''}">${a.map(z=>`<div tabindex="0" data-tip="${z.h}:00. ${z.o} ${T('zamówień','orders')}, ${T('kucharzy','cooks')}: ${z.k}, ${T('przygotowanie','preparation')} ${z.min} min"><i class="${z.min>=30?'hot':''}" style="height:${Math.min(1,z.min/60)*(rs.length>1?70:140)}px"></i>${rs.length>1&&z.min<30?'':`<em style="bottom:${24+Math.min(1,z.min/60)*(rs.length>1?70:140)}px">${z.min}</em>`}<span>${z.h}</span></div>`).join('')}</div>`);
  const bk=rs.map(r=>[r,Object.entries(r.book)]);
  return head(T(`${W[w][0].toUpperCase()+W[w].slice(1)}: najdłużej o ${t.h}.00, ${t.min} minut na danie`,`${W[w]}: slowest at ${t.h}:00, ${t.min} minutes per dish`),'kit',T('Szacowany czas przygotowania z liczby zamówień i kucharzy. Pomarańczowe słupki to 30 minut i więcej.','Estimated preparation time from orders and cooks. Orange bars are 30 minutes or more.'))+days+
  `<div class="${rs.length>1?'three':''}">${L0.map(one).join('')}${rs.length>1?issuesCard(i=>i.page=='kit'):''}</div><div class="two">${rs.length>1?'':card(T('Obsada','Staffing'),tab([T('Godzina','Hour'),T('Zamówienia','Orders'),T('Kucharze','Cooks'),T('Na kucharza','Per cook')],L0[0][1].map(z=>tr([z.h+':00',z.o,z.k,`<span class="${z.q>18?'low':''}">${Math.round(z.q)}</span>`]))))}
  ${card(T('Rezerwacje na dziś','Bookings today'),tab([rs.length>1?T('Lokal','Restaurant'):T('Godzina','Hour'),T('Goście','Guests')],rs.length>1?bk.map(([r,b])=>tr([esc(r.n),b.reduce((s,x)=>s+x[1],0)])):bk[0][1].map(([h,g])=>tr([h+':00',g]))))}${rs.length>1?'':issuesCard(i=>i.page=='kit')}</div>`;
},
sup(){
  const rs=RS(S.r),u=rises(S.r).filter(z=>z.r!='bistro'||z.j||S.done.fv),iv=rs.flatMap(invoices).filter(i=>i.no!=FV||S.done.fv).sort((a,b)=>b.d-a.d),st=i=>S.acct[i.no]?S.acct[i.no]:i.w==0?L('Nowa','New'):i.w==1?L('W księgowości','With accounting'):L('Opłacona','Paid');
  const m=u.reduce((a,z)=>a+z.month,0),ml=S.mails.filter(m=>S.r=='all'||m.r==S.r);
  return head(m?T(`Podwyżki kosztują około ${zl(m)} miesięcznie`,`Price rises cost about ${zl(m)} a month`):T('Dostawcy i faktury','Suppliers and invoices'),'sup')+
  `<div class="two">${card(T('Zmiany cen składników','Ingredient price changes'),u.length?tab([T('Składnik','Ingredient'),T('Było','Was'),T('Jest','Now'),T('Miesięcznie','Per month')],u.map(z=>tr([`${esc(tx(z.n))}<small>${rest(z.r).s}, ${esc(tx(z.sup))}</small>`,zl(z.a),zl(z.b),`<span class="${z.month>=700?'low':''}">+${zl(z.month)}</span>`]))):`<p class="mut">${T('Bez zmian.','No changes.')}</p>`)}
  ${card(T('Poczta od dostawców','Supplier email'),ml.length?`<ul class="mails">${ml.map(m=>`<li><b>${esc(tx(m.from))}</b> <small>${m.at?clock(m.at):day(m.d)}</small><p>${esc(tx(m.t))}</p><small class="st">${esc(tx(m.st))}</small></li>`).join('')}</ul>`:`<p class="mut">${T('Brak nowych maili.','No new email.')}</p>`)}</div>`+
  card(T('Faktury','Invoices'),tab([T('Numer','Number'),T('Dostawca','Supplier'),T('Data','Date'),T('Termin','Due'),T('Kwota','Amount'),T('Status','Status')],[...S.inv.filter(i=>S.r=='all'||i.r==S.r).map(i=>tr([esc(i.no),esc(i.sup),day(0),esc(i.due),zl(i.total),T('W księgowości','With accounting')])),...iv.slice(0,S.r=='all'?16:12).map(i=>tr([i.no,`${esc(tx(i.sup))}${S.r=='all'?`<small>${rest(i.r).s}</small>`:''}`,day(i.d),day(i.d+14),zl(Math.round(i.total*100)/100),tx(st(i))]))],'inv'))+issuesCard(i=>i.page=='sup');
},
money(){
  const rs=RS(S.r),F=APPS.map(c=>({c,z:rs.map(r=>settle(r,c))})),s=(z,f)=>z.reduce((a,x)=>a+x[f],0),A=F.flatMap(f=>f.z),D=rs.flatMap(r=>APPS.map(c=>({r,c,...settle(r,c)}))).filter(z=>z.dif);
  return head(T(`Do wypłaty ${zl0(s(A,'pay'))} za 14–20 grudnia`,`Payout ${zl0(s(A,'pay'))} for 14–20 December`),'money',T('Stawki prowizji są przykładowe','Commission rates are sample values'))+
  kpi([[T('Sprzedaż w aplikacjach','App sales'),zl0(s(A,'g')),''],[T('Prowizja','Commission'),zl0(s(A,'fee')),''],[T('Zwroty i korekty','Refunds and corrections'),zl0(s(A,'cor')),''],[T('Niezgodne z umową','Not matching the contract'),`<span class="${s(A,'dif')?'low':''}">${zl0(s(A,'dif'))}</span>`,'']])+
  `<div class="two">${card(T('Do wyjaśnienia','To clear up'),D.length?`<ul class="iss">${D.map(z=>`<li><span class="dotp ${S.done['claim_'+z.r.id+z.c]?'okp':''}"></span><div><b>${cname(z.c)}: ${zl(z.dif)}</b><small>${S.r=='all'?esc(z.r.n)+'. ':''}${tx(z.t)}</small></div>${S.done['claim_'+z.r.id+z.c]?`<small class="ok">${T('Reklamacja wysłana','Claim sent')}</small>`:`<button data-fix="cl${z.r.id+z.c}">${T('Reklamuj','Claim')}</button>`}</li>`).join('')}</ul>`:`<p class="mut">${T('Wszystkie potrącenia zgadzają się z umowami.','All deductions match the contracts.')}</p>`)}
  ${card(T('Co zostaje z 100 zł','What is left of 100 zł'),hbars(F.map(f=>{const v=s(f.z,'pay')/s(f.z,'g')*100;return [cname(f.c),v,zl(+v.toFixed(2))]})))}</div>`+
  card(T('Rozliczenie według platform','Settlement by platform'),tab([T('Platforma','Platform'),T('Sprzedaż','Sales'),T('Prowizja','Commission'),T('Korekty','Corrections'),T('Różnica','Difference'),T('Wypłata','Payout')],F.map(f=>tr([`${cname(f.c)}<small>${Math.round(FEE[f.c]*100)}%</small>`,zl0(s(f.z,'g')),zl0(s(f.z,'fee')),zl0(s(f.z,'cor')),s(f.z,'dif')?`<span class="low">${zl0(s(f.z,'dif'))}</span>`:'–',zl0(s(f.z,'pay'))]))));
},
mkt(){
  const C=CAMP.filter(c=>S.r=='all'||c.r==S.r).map(c=>({...c,...campRes(c)})).sort((a,b)=>b.net-a.net),s=f=>C.reduce((a,c)=>a+c[f],0),rs=RS(S.r);
  return head(T(`Kampanie dały ${zl0(s('net'))} po kosztach`,`Campaigns earned ${zl0(s('net'))} after costs`),'mkt',T('Ostatnie 30 dni. Po koszcie składników, rabatach i reklamie, bez prowizji platform.','Last 30 days. After ingredients, discounts and ad spend, before platform commission.'))+
  kpi([[T('Wydatki','Spend'),zl(s('spend')),''],[T('Zamówienia z kampanii','Orders from campaigns'),s('ord'),''],[T('Koszt zamówienia','Cost per order'),zl(+(s('spend')/s('ord')).toFixed(2)),''],[T('Goście ze zgodą na SMS','Guests who accept texts'),num(rs.reduce((a,r)=>a+r.crm[1],0)),`<small>${T('z','of')} ${num(rs.reduce((a,r)=>a+r.crm[0],0))}</small>`]])+
  `<div class="two">${card(T('Wynik każdej kampanii','Result of each campaign'),hbars(C.map(c=>[tx(c.n),c.net,`<span class="${c.net<0?'low':''}">${zl0(c.net)}</span>`])))}${issuesCard(i=>i.page=='mkt')}</div>`+
  card(T('Szczegóły','Details'),tab([T('Kampania','Campaign'),T('Wydatki','Spend'),T('Zamówienia','Orders'),T('Za zamówienie','Per order'),T('Rabaty','Discounts'),T('Status','Status')],C.map(c=>tr([`${esc(tx(c.n))}<small>${S.r=='all'?rest(c.r).s+', ':''}${c.ch}</small>`,zl(c.spend),c.ord,zl(+c.cpo.toFixed(2)),zl(c.disc),S.camp[c.id]?T('Wstrzymana','Paused'):c.on?T('Działa','Running'):T('Zakończona','Ended')])),'inv'))+
  (S.posts?card(T('Opublikowane posty','Published posts'),EXTRA.posts(S.posts)):'');
},
comp(){
  const C=RS(S.r).flatMap(r=>r.comp.map(c=>({r,c}))).sort((a,b)=>a.c[3]-b.c[3]);
  return head(T('Co zmieniło się w menu obok','What changed next door'),'comp',T('Publiczne menu lokali wybranych przez właściciela. Nazwy są fikcyjne.','Public menus of restaurants chosen by the owner. Names are fictional.'))+
  `<div class="two">${card(T('Ostatnie zmiany','Latest changes'),`<ul class="mails">${C.map(({r,c})=>`<li><b>${esc(c[0])}</b> <small>${c[3]?day(-c[3]):T('dziś','today')}${S.r=='all'?', '+r.s:''}</small><p>${esc(T(c[1],c[2]))}</p></li>`).join('')}</ul>`)}
  ${card(T('Ceny podobnych dań','Prices of similar dishes'),tab([T('Danie','Dish'),T('U nas','Ours'),T('U nich','Theirs'),T('Różnica','Gap')],C.map(({r,c})=>{const i=item(r.id,c[4]),p=i.c.pos.p,d=p-c[5];return tr([`${esc(tx(i.n))}<small>${esc(c[0])}</small>`,zl(p),zl(c[5]),`<span class="${d>0?'low':''}">${d>0?'+':d<0?'−':''}${zl(Math.abs(d))}</span>`])})))}</div>`;
},
hist(){
  const H={button:T('przyciskiem','with a button'),text:T('wiadomością','by message'),voice:T('głosem','by voice')},a=S.log.filter(l=>S.r=='all'||!l.r||l.r==S.r);
  return head(T('Kto zatwierdził i gdzie to wykonano','Who approved it and where it was done'))+card('',a.length?`<ul class="mails">${a.map(l=>`<li><b>${esc(tx(l.t))}</b> <small>${clock(l.at)}${l.r?', '+rest(l.r).s:''}</small><p class="mut">${tx(l.who)}${l.ok!=null?' '+H[l.how]:''}</p>${l.chs?chsList(l.chs):''}</li>`).join('')}</ul>`:`<p class="mut">${T('Jeszcze bez zmian. Zatwierdź pierwszą propozycję w rozmowie.','No changes yet. Approve the first suggestion in the chat.')}</p>`);
}};
const chsList=o=>`<ul class="chs">${Object.entries(o).map(([c,s])=>`<li class="${s}">${rest(c)?rest(c).s:cname(c)}: ${{ok:T('gotowe','done'),wait:T('czeka','waiting'),run:T('zapisuję','saving')}[s]}</li>`).join('')}</ul>`;
const EXTRA={
  mail:()=>`<div class="q"><b>${T('Mail z piekarni','Email from the bakery')}</b>${esc(tx(S.mails.find(m=>m.key=='buns')?.t))}</div>`,
  invoice:()=>`<table><thead><tr><th>${T('Bułka','Bun')}</th><th>${T('Poprzednio','Before')}</th><th>${T('Teraz','Now')}</th></tr></thead><tr><td>${T('Za sztukę','Each')}</td><td>${zl(2)}</td><td>${zl(2.4)}</td></tr><tr><td>500 ${T('sztuk','pieces')}</td><td>${zl(1000)}</td><td><b>${zl(1200)}</b></td></tr></table>`,
  review:d=>{const v=rest(d.r).rev[d.i];return `<div class="q"><b>${SRC[v[0]]} ${stars(v[1])}</b>${esc(T(v[4],v[5]))}</div><div class="q"><b>${T('Proponowana odpowiedź','Suggested reply')}</b>${esc(tx(d.text||DRAFT[v[3]]))}</div>`},
  text:d=>`<div class="q">${esc(tx(d.text))}</div>`,
  dish:d=>`<img class="photo" src="${esc(d.pic)}" alt="">`,
  read:d=>`<table><thead><tr><th>${esc(d.sup)}</th><th>${T('Ilość','Qty')}</th><th>${T('Cena','Price')}</th></tr></thead>${d.lines.map(l=>`<tr><td>${esc(l.n)}</td><td>${esc(l.q)}</td><td>${zl(l.p)}</td></tr>`).join('')}<tr><td>${T('Razem, termin','Total, due')} ${esc(d.due)}</td><td></td><td><b>${zl(d.total)}</b></td></tr></table>`,
  posts:d=>{const p=POSTS(d);return `<div class="posts"><div><img src="${esc(d.pic)}" alt=""><p><b>Instagram</b><br>${esc(tx(p.ig))}</p></div><div><img src="${esc(d.pic)}" alt=""><p><b>Facebook</b><br>${esc(tx(p.fb))}</p></div></div>`}
};
