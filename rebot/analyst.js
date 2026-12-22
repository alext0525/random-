// Built-in analyses. Every number is computed from the mock data, so they work without AI.
const PER=(l,p=S.p)=>p==1?(l=='pl'?'dziś':'today'):p==30?(l=='pl'?'30 dni':'30 days'):(l=='pl'?'7 dni':'7 days');
const topic=t=>[['rev',/opini|ocen|review|rating|skarż|complain/i],['money',/rozlicz|prowizj|potrące|wypłat|settle|commission|payout/i],['mkt',/reklam|kampani|marketing|sms|campaign|\bads?\b/i],['sup',/dostawc|faktur|składnik|supplier|invoice|ingredient/i],['kit',/kuchni|grafik|obsad|kuchar|personel|kitchen|staff|cook|shift|rezerw|booking/i],['comp',/konkur|obok|competitor|next door/i],['menu',/menu|dani[aeu]|dish|marż|margin/i],['sales',/sprzeda|obr[oó]t|przych|zamówie|sales|revenue|orders|kanał|channel/i]].find(x=>x[1].test(t))?.[0];
function analyze(k,x=S.r,p=S.p){
  const rs=RS(x),pts=[],add=(pl,en,bad)=>pts.push({t:L(pl,en),bad}),who=x=='all'?L('wszystkie lokale','all restaurants'):L(rest(x).n,rest(x).n);
  let title,chart=null,opts=[],more=[];const q=p==1?7:p,I=issues(x),take=id=>{const i=I.find(i=>i.id.startsWith(id));if(i)opts.push(...i.opts.slice(0,1).map(o=>({...o,l:L((x=='all'&&i.r!='all'?rest(i.r).s+': ':'')+o.l.pl,(x=='all'&&i.r!='all'?rest(i.r).s+': ':'')+o.l.en)})))};
  if(k=='sales'){
    const P=period(x,p);title=L(`Sprzedaż, ${who.pl}, ${PER('pl',p)}: ${zl(P.v)} (${sg(P.diff)})`,`Sales, ${who.en}, ${PER('en',p)}: ${zl(P.v)} (${sg(P.diff)})`);
    const m=rs.flatMap(r=>{const z=period(r.id,p).by;return ALL.filter(c=>z[c].diff!=null).map(c=>({r,c,v:z[c].v-z[c].u,d:z[c].diff}))}).sort((a,b)=>b.v-a.v),up=m[0],dn=m.at(-1),nm=(z,l)=>(x=='all'?z.r.n+', ':'')+cname(z.c,l);
    if(up?.v>0)add(`Najwięcej zyskuje ${nm(up,'pl')}: +${zl0(up.v)} (${sg(up.d)}).`,`Biggest gain: ${nm(up,'en')}, +${zl0(up.v)} (${sg(up.d)}).`);
    if(dn?.v<0)add(`Najwięcej traci ${nm(dn,'pl')}: ${zl0(dn.v)} (${sg(dn.d)}).`,`Biggest loss: ${nm(dn,'en')}, ${zl0(dn.v)} (${sg(dn.d)}).`,1);
    const app=(P.v-P.by.pos.v)/P.v*100;if(P.v)add(`Aplikacje dają ${Math.round(app)}% przychodu, sala ${100-Math.round(app)}%.`,`Apps bring in ${Math.round(app)}% of revenue, dine-in ${100-Math.round(app)}%.`);
    const g=heat(x,q),wd=g.map((a,i)=>[i,a.reduce((s,v)=>s+v,0)]).sort((a,b)=>b[1]-a[1]);
    add(`Najmocniejszy dzień to ${['niedziela','poniedziałek','wtorek','środa','czwartek','piątek','sobota'][wd[0][0]]}, najsłabszy ${['niedziela','poniedziałek','wtorek','środa','czwartek','piątek','sobota'][wd[6][0]]}.`,`The strongest day is ${['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][wd[0][0]]}, the weakest ${['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][wd[6][0]]}.`);
    if(dn?.r.id=='forno'&&dn.c=='glovo')add('Spadek w Glovo zbiega się ze skargami na zimną pizzę. To wskazówka do sprawdzenia, nie dowód.','The Glovo decline coincides with complaints about cold pizza. That is a hint to check, not proof.',1);
    chart=x=='all'?{rows:rs.map(r=>{const z=period(r.id,p);return [r.s,z.v,zl(z.v)]})}:{rows:ALL.map(c=>[L(CH[c].n,CH[c].e||CH[c].n),P.by[c].v,zl(P.by[c].v)])};
    take('burg');more=[L('Które dania zarabiają najwięcej?','Which dishes earn the most?'),L('Kiedy kuchnia jest przeciążona?','When is the kitchen overloaded?')];
  }
  if(k=='menu'){
    const D=rs.flatMap(r=>dishes(r,q).map(d=>({...d,r}))).sort((a,b)=>b.profit-a.profit),nm=(d,l)=>d.n[l]+(x=='all'?` (${d.r.s})`:''),low=[...D].filter(d=>d.v>500).sort((a,b)=>a.mg-b.mg)[0],fall=[...D].sort((a,b)=>a.ch-b.ch)[0],rise=[...D].sort((a,b)=>b.ch-a.ch)[0];
    title=L(`Menu, ${who.pl}, ${PER('pl',q)}: najwięcej zarabia ${nm(D[0],'pl')}`,`Menu, ${who.en}, ${PER('en',q)}: ${nm(D[0],'en')} earns the most`);
    add(`${nm(D[0],'pl')} zostawia ${zl0(D[0].profit)} po koszcie składników, przy marży ${D[0].mg}%.`,`${nm(D[0],'en')} leaves ${zl0(D[0].profit)} after ingredients, at a ${D[0].mg}% margin.`);
    const np=Math.ceil(low.cost/.45);add(`Najniższą marżę ma ${nm(low,'pl')}: ${low.mg}%. Przy cenie ${zl(np)} byłoby to ${Math.round((1-low.cost/np)*100)}%.`,`${nm(low,'en')} has the lowest margin: ${low.mg}%. At ${zl(np)} it would be ${Math.round((1-low.cost/np)*100)}%.`,1);
    add(`Najszybciej rośnie ${nm(rise,'pl')} (${sg(rise.ch)}), najmocniej spada ${nm(fall,'pl')} (${sg(fall.ch)}).`,`${nm(rise,'en')} is growing fastest (${sg(rise.ch)}); ${nm(fall,'en')} is falling most (${sg(fall.ch)}).`);
    I.filter(i=>i.page=='menu'&&(i.id.startsWith('off')||i.id.startsWith('pr')||i.id=='burg')).slice(0,2).forEach(i=>add((x=='all'?rest(i.r).s+'. ':'')+i.t.pl+'.',(x=='all'?rest(i.r).s+'. ':'')+i.t.en+'.',1));
    chart={rows:D.slice(0,6).map(d=>[L(nm(d,'pl'),nm(d,'en')),d.profit,zl0(d.profit)])};
    if(np>low.price&&item(low.r.id,low.id).c.pos.p<np)opts.push({l:L(`${low.n.pl}: podnieś cenę do ${zl(np)}`,`${low.n.en}: raise the price to ${zl(np)}`),op:{kind:'price',r:low.r.id,item:low.id,price:np,ch:[...ALL]}});
    take('pr');take('off');more=[L('Jak wyglądają ceny konkurencji?','How do competitor prices compare?'),L('Przeanalizuj sprzedaż','Analyze sales')];
  }
  if(k=='rev'){
    const T0=rs.map(r=>{const t=r.topics,s=i=>t.glovo[i]+t.google[i];return {r,n:s(0),cold:s(1),missing:s(2),late:s(3),praise:s(4)}}),sum=f=>T0.reduce((a,t)=>a+t[f],0),w=[...T0].sort((a,b)=>(b.cold+b.missing+b.late)-(a.cold+a.missing+a.late))[0],un=rs.reduce((a,r)=>a+r.rev.filter((v,i)=>!v[6]&&!S.d[r.id].rep[i]).length,0);
    const worst=['cold','missing','late'].sort((a,b)=>sum(b)-sum(a))[0];
    title=L(`Opinie, ${who.pl}, 7 dni: nowe w Glovo i Google Maps: ${sum('n')}`,`Reviews, ${who.en}, 7 days: ${sum('n')} new on Glovo and Google Maps`);
    add(`Pochwały są w ${sum('praise')} z ${sum('n')} opinii.`,`${sum('praise')} of ${sum('n')} reviews contain praise.`);
    if(sum(worst))add(`Najczęstsza skarga: ${TOPN[worst].pl.toLowerCase()} (${sum(worst)}).${x=='all'?` Najwięcej skarg ma ${w.r.n}: ${w.cold+w.missing+w.late}.`:''}`,`Most common complaint: ${TOPN[worst].en.toLowerCase()} (${sum(worst)}).${x=='all'?` ${w.r.n} has the most complaints: ${w.cold+w.missing+w.late}.`:''}`,1);
    if(rs.some(r=>r.id=='forno'))add('W Forno skargi na zimną pizzę pokrywają się z przeciążoną kuchnią w piątki wieczorem.','At Forno the cold pizza complaints overlap with an overloaded kitchen on Friday evenings.',1);
    add(`Bez odpowiedzi czeka ${un} z pokazanych opinii.`,`${un} of the reviews shown are waiting for a reply.`);
    chart={rows:x=='all'?T0.map(t=>[t.r.s,t.cold+t.missing+t.late,String(t.cold+t.missing+t.late)]):TOP.map(t=>[TOPN[t],sum(t),String(sum(t))]),cap:x=='all'?L('Liczba skarg','Number of complaints'):null};
    for(const r of rs){const i=r.rev.findIndex((v,i)=>!v[6]&&v[1]<=3&&!S.d[r.id].rep[i]);if(i>=0&&opts.length<1)opts.push({l:L(`${r.s}: przygotuj odpowiedź`,`${r.s}: draft a reply`),go:{k:'review',r:r.id,i}})}
    take('kit');more=[L('Kiedy kuchnia jest przeciążona?','When is the kitchen overloaded?')];
  }
  if(k=='sup'){
    const u=rises(x),t=u.reduce((a,z)=>a+z.month,0),wk=rs.reduce((a,r)=>a+invoices(r).filter(i=>i.w==0).reduce((s,i)=>s+i.total,0),0);
    title=L(`Zakupy, ${who.pl}: podwyżki kosztują około ${zl(t)} miesięcznie`,`Purchasing, ${who.en}: price rises cost about ${zl(t)} a month`);
    u.slice(0,3).forEach(z=>add(`${x=='all'?rest(z.r).s+': ':''}${z.n.pl} z ${zl(z.a)} do ${zl(z.b)} (${sg(z.up)}), około ${zl(z.month)} miesięcznie.`,`${x=='all'?rest(z.r).s+': ':''}${z.n.en} from ${zl(z.a)} to ${zl(z.b)} (${sg(z.up)}), about ${zl(z.month)} a month.`,z.month>700));
    add(`Zakupy w tym tygodniu: ${zl(wk)}.`,`Purchases this week: ${zl(wk)}.`);
    if(x=='all')add('Masarnia Dąb dostarcza do trzech lokali, a Warzywa Plon też do trzech. Wspólne zamówienie to argument w rozmowie o rabacie.','Dąb Butchers supplies three restaurants and so does Plon Vegetables. A joint order is an argument for a discount.');
    chart={rows:u.slice(0,6).map(z=>[L(z.n.pl,z.n.en),z.month,zl(z.month)]),cap:L('Dodatkowy koszt miesięcznie','Extra cost per month')};
    take('up');more=[L('Które dania mają najniższą marżę?','Which dishes have the lowest margin?')];
  }
  if(k=='money'){
    const F=rs.flatMap(r=>APPS.map(c=>({r,c,...settle(r,c)}))),s=f=>F.reduce((a,z)=>a+z[f],0),d=F.filter(z=>z.dif).sort((a,b)=>b.dif-a.dif);
    title=L(`Rozliczenia, ${who.pl}, 14–20 grudnia: do wypłaty ${zl0(s('pay'))}`,`Settlements, ${who.en}, 14–20 December: payout ${zl0(s('pay'))}`);
    add(`Z ${zl0(s('g'))} sprzedaży platformy pobrały ${zl0(s('fee'))} prowizji, czyli ${Math.round(s('fee')/s('g')*100)}%.`,`From ${zl0(s('g'))} of sales the platforms took ${zl0(s('fee'))} in commission, or ${Math.round(s('fee')/s('g')*100)}%.`);
    if(d.length)add(`Potrącenia niezgodne z umową: ${zl(s('dif'))}.`,`Deductions that do not match the contract: ${zl(s('dif'))}.`,1);else add('Wszystkie potrącenia zgadzają się z umowami.','All deductions match the contracts.');
    d.forEach(z=>add(`${rest(z.r.id).s}, ${cname(z.c)}: ${zl(z.dif)}. ${z.t.pl}.${S.done['claim_'+z.r.id+z.c]?' Reklamacja wysłana.':''}`,`${rest(z.r.id).s}, ${cname(z.c)}: ${zl(z.dif)}. ${z.t.en}.${S.done['claim_'+z.r.id+z.c]?' Claim sent.':''}`,1));
    chart={rows:APPS.map(c=>{const v=F.filter(z=>z.c==c).reduce((a,z)=>a+z.fee,0);return [cname(c),v,zl0(v)]}),cap:L('Prowizja','Commission')};
    take('cl');more=[L('Przeanalizuj sprzedaż według kanałów','Analyze sales by channel')];
  }
  if(k=='mkt'){
    const C=CAMP.filter(c=>x=='all'||c.r==x).map(c=>({...c,...campRes(c)})).sort((a,b)=>b.net-a.net),b=C[0],w=C.at(-1),s=f=>C.reduce((a,c)=>a+c[f],0);
    title=L(`Kampanie, ${who.pl}: ${zl0(s('net'))} po kosztach`,`Campaigns, ${who.en}: ${zl0(s('net'))} after costs`);
    add(`${zl(s('spend'))} wydatków dało ${ZAM(s('ord'))}, średnio ${zl0(s('spend')/s('ord'))} za zamówienie.`,`${zl(s('spend'))} of spend brought ${s('ord')} orders, ${zl0(s('spend')/s('ord'))} each on average.`);
    add(`Najlepsza: „${b.n.pl}” (${b.ch}), ${zl0(b.net)} na plusie.`,`Best: “${b.n.en}” (${b.ch}), ${zl0(b.net)} ahead.`);
    if(w.net<0)add(`„${w.n.pl}” (${w.ch}) traci ${zl0(-w.net)}. Jedno zamówienie kosztuje ${zl0(w.cpo)}.`,`“${w.n.en}” (${w.ch}) is losing ${zl0(-w.net)}. One order costs ${zl0(w.cpo)}.`,1);
    const own=C.filter(c=>/SMS|mail/.test(c.ch)),paid=C.filter(c=>/Ads/.test(c.ch)),z=a=>a.reduce((v,c)=>v+c.spend,0)/a.reduce((v,c)=>v+c.ord,0);
    if(own.length&&paid.length)add(`Zamówienie z SMS-a lub e-maila kosztuje ${zl(+z(own).toFixed(2))}, z reklam ${zl(+z(paid).toFixed(2))}.`,`An order from SMS or email costs ${zl(+z(own).toFixed(2))}, from ads ${zl(+z(paid).toFixed(2))}.`);
    add('Wynik nie uwzględnia prowizji platform.','The result does not include platform commission.');
    chart={rows:C.map(c=>[L(c.n.pl,c.n.en),c.net,zl0(c.net)]),cap:L('Wynik po kosztach','Result after costs')};
    take('ca');more=[L('Kiedy sprzedaż jest najsłabsza?','When are sales weakest?')];
  }
  if(k=='comp'){
    const C=rs.flatMap(r=>r.comp.map(c=>({r,c,our:item(r.id,c[4]).c.pos.p,d:item(r.id,c[4]).n}))),ch=C.filter(z=>z.c[5]<z.our);
    title=L(`Konkurencja, ${who.pl}: ${ch.length} z ${C.length} ofert jest tańszych`,`Competitors, ${who.en}: ${ch.length} of ${C.length} are cheaper`);
    [...C].sort((a,b)=>a.c[3]-b.c[3]).slice(0,3).forEach(z=>add(`${x=='all'?z.r.s+': ':''}${z.c[0]}. ${z.c[1]}.`,`${x=='all'?z.r.s+': ':''}${z.c[0]}. ${z.c[2]}.`));
    ch.slice(0,2).forEach(z=>add(`${z.d.pl}: u nas ${zl(z.our)}, w ${z.c[0]} ${zl(z.c[5])}.`,`${z.d.en}: ours ${zl(z.our)}, ${z.c[0]} ${zl(z.c[5])}.`,1));
    if((x=='all'||x=='ramen')&&!item('ramen','set'))opts.push({l:L(`Zabłocie: wystaw zestaw 14–16 za ${zl(56)}`,`Zabłocie: launch a 14–16 set for ${zl(56)}`),op:setMenu});
    more=[L('Które dania mają najniższą marżę?','Which dishes have the lowest margin?')];
  }
  if(k=='kit'){
    const A=rs.flatMap(r=>[0,1,2,3,4,5,6].flatMap(w=>load(r,w).map(z=>({r,w,...z})))).sort((a,b)=>b.min-a.min),t=A[0],wd=(w,l)=>(l=='pl'?['niedziela','poniedziałek','wtorek','środa','czwartek','piątek','sobota']:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'])[w];
    title=L(`Kuchnia, ${who.pl}: szczyt to ${wd(t.w,'pl')} ${t.h}.00${x=='all'?', '+t.r.s:''}`,`Kitchen, ${who.en}: the peak is ${wd(t.w,'en')} ${t.h}:00${x=='all'?', '+t.r.s:''}`);
    add(`Wtedy na kucharza przypada ${ZAM(Math.round(t.q))} na godzinę, a danie powstaje około ${t.min} minut.`,`Each cook then handles ${Math.round(t.q)} orders an hour and a dish takes about ${t.min} minutes.`,t.min>=30);
    const n=A.filter(z=>z.min>=30).length;add(`Przygotowanie trwa ponad 30 minut w ${n} godzinach tygodnia.`,`Preparation takes over 30 minutes in ${n} hours of the week.`,n>3);
    const e=A.filter(z=>z.k>1).sort((a,b)=>a.q-b.q)[0];if(e)add(`Zapas jest w: ${wd(e.w,'pl')} ${e.h}.00${x=='all'?', '+e.r.s:''}, ${ZAM(Math.round(e.q))} na kucharza.`,`There is slack on ${wd(e.w,'en')} at ${e.h}:00${x=='all'?', '+e.r.s:''}, ${Math.round(e.q)} orders per cook.`);
    const bk=rs.reduce((a,r)=>a+Object.values(r.book).reduce((s,v)=>s+v,0),0);add(`Na dziś jest ${bk} zarezerwowanych gości.`,`${bk} guests are booked for today.`);
    chart=x=='all'?{rows:rs.map(r=>{const m=load(r,5).reduce((a,b)=>b.min>a.min?b:a);return [r.s,m.min,m.min+' min']}),cap:L('Najdłuższe przygotowanie w piątek','Longest preparation on Friday')}:{rows:load(rs[0],t.w).map(z=>[z.h+':00',z.min,z.min+' min']),cap:L('Czas przygotowania, '+wd(t.w,'pl'),'Preparation time, '+wd(t.w,'en'))};
    take('kit');more=[L('Co piszą goście w opiniach?','What do guests say in reviews?')];
  }
  if(k=='home'){
    const P=period(x,q),t=I.slice(0,4);
    title=L(`${x=='all'?'Pięć lokali':who.pl}: ${zl(P.v)} przez ${PER('pl',q)} (${sg(P.diff)}), spraw do decyzji: ${I.length}`,`${x=='all'?'Five restaurants':who.en}: ${zl(P.v)} over ${PER('en',q)} (${sg(P.diff)}), decisions waiting: ${I.length}`);
    if(x=='all'){const g=rs.map(r=>[r,period(r.id,q).diff]).sort((a,b)=>b[1]-a[1]);add(`Najszybciej rośnie ${g[0][0].n} (${sg(g[0][1])}), najsłabiej wypada ${g[4][0].n} (${sg(g[4][1])}).`,`${g[0][0].n} is growing fastest (${sg(g[0][1])}); ${g[4][0].n} is weakest (${sg(g[4][1])}).`)}
    t.forEach(i=>add(`${x=='all'&&i.r!='all'?rest(i.r).s+'. ':''}${i.t.pl}. ${i.s.pl}.`,`${x=='all'&&i.r!='all'?rest(i.r).s+'. ':''}${i.t.en}. ${i.s.en}.`,1));
    if(!t.length)add('Nie widzę spraw, które wymagają decyzji.','I see nothing that needs a decision.');
    chart={rows:x=='all'?rs.map(r=>{const z=period(r.id,q);return [r.s,z.v,zl(z.v)]}):ALL.map(c=>[L(CH[c].n,CH[c].e||CH[c].n),P.by[c].v,zl(P.by[c].v)])};
    t.slice(0,3).forEach(i=>take(i.id));more=[L('Przeanalizuj sprzedaż','Analyze sales'),L('Gdzie tracimy pieniądze?','Where are we losing money?')];
  }
  if(k=='loss'){
    const z=[];for(const r of rs)for(const c of APPS){const f=settle(r,c);if(f.dif&&!S.done['claim_'+r.id+c])z.push([L(`${r.s}, ${cname(c)}: potrącenia`,`${r.s}, ${cname(c)}: deductions`),f.dif,L('raz','once')])}
    CAMP.filter(c=>(x=='all'||c.r==x)&&campRes(c).net<0&&!S.camp[c.id]).forEach(c=>z.push([L(`${rest(c.r).s}: reklama „${c.n.pl}”`,`${rest(c.r).s}: “${c.n.en}” ad`),Math.round(-campRes(c).net),L('na kampanii','on the campaign')]));
    rises(x).slice(0,4).forEach(u=>z.push([L(`${rest(u.r).s}: ${u.n.pl.toLowerCase()}, podwyżka`,`${rest(u.r).s}: ${u.n.en.toLowerCase()}, price rise`),u.month,L('miesięcznie','a month')]));
    z.sort((a,b)=>b[1]-a[1]);title=L(`Gdzie uciekają pieniądze, ${who.pl}`,`Where money is leaking, ${who.en}`);
    z.slice(0,4).forEach(a=>add(`${a[0].pl}: ${zl(a[1])} ${a[2].pl}.`,`${a[0].en}: ${zl(a[1])} ${a[2].en}.`,1));if(!z.length)add('Nie widzę teraz wyraźnych strat.','I see no clear losses right now.');
    chart={rows:z.slice(0,6).map(a=>[a[0],a[1],zl(a[1])])};take('cl');take('ca');take('up');
  }
  return {title,pts,chart,opts,more,k,x};
}
// what the model gets to read when AI is on
function digest(){
  const o={};
  for(const r of R){const w=period(r.id,7),m=period(r.id,30),D=S.d[r.id],by=z=>Object.fromEntries(ALL.map(c=>[c,z.by[c].v+' ('+sg(z.by[c].diff)+')'])),g=heat(r.id,30),wd=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    o[r.id]={name:r.n,area:r.s,cuisine:r.kind.en,
      sales_7d_zl:w.v,change_7d:sg(w.diff),orders_7d:w.o,channels_7d:by(w),sales_30d_zl:m.v,change_30d:sg(m.diff),channels_30d:by(m),
      avg_orders_by_weekday_30d:Object.fromEntries(wd.map((n,i)=>[n,g[i].map(Math.round).join('/')])),
      dishes_7d:dishes(r,7).map(d=>`${d.id} ${d.n.en}: price ${item(r.id,d.id)?.c.pos?.p}, cost ${d.cost}, margin ${d.mg}%, sold ${d.u}, ${sg(d.ch)}`),
      off_or_different_price:D.items.flatMap(i=>ALL.filter(c=>i.c[c]&&(!i.c[c].on||(i.c.pos&&i.c[c].p!=i.c.pos.p))).map(c=>`${i.id} ${c}: ${i.c[c].on?'price '+i.c[c].p:'OFF'}`)),
      added_dishes:D.items.slice(r.menu.length).map(i=>i.id+' '+(i.n.en||i.n)),closing_today:[...new Set(Object.values(D.close))].join(','),christmas_eve_close:D.hol,platform_problem:D.st,ratings:D.rate,
      review_topics_7d:Object.fromEntries(Object.entries(r.topics).map(([k,t])=>[k,`new ${t[0]}, cold ${t[1]}, missing ${t[2]}, late ${t[3]}, praise ${t[4]}`])),reviews:r.rev.map((v,i)=>`#${i} ${v[0]} ${v[1]}/5 ${v[5]}${v[6]||D.rep[i]?' (replied)':''}`),
      supplier_price_rises:rises(r.id).map(u=>`${u.sup.en}: ${u.n.en} ${u.a}->${u.b} zł/${u.u}, ~${u.month} zł/month`),weekly_purchases_zl:Math.round(invoices(r).filter(i=>i.w==0).reduce((s,i)=>s+i.total,0)),
      settlement_14_20_dec:Object.fromEntries(APPS.map(c=>{const f=settle(r,c);return [c,`gross ${f.g}, fee ${Math.round(f.fee)}, wrong deduction ${f.dif}${f.t?' ('+f.t.en+')':''}, payout ${Math.round(f.pay)}`]})),
      campaigns:CAMP.filter(c=>c.r==r.id).map(c=>`${c.id} ${c.ch} ${c.n.en}: spend ${c.spend}, orders ${c.ord}, revenue ${c.rev}, discounts ${c.disc}, result after ingredients ${Math.round(campRes(c).net)}${S.camp[c.id]?' PAUSED':''}`),
      competitors:r.comp.map(c=>`${c[0]}: ${c[2]}; ${item(r.id,c[4]).n.en} ${c[5]} zł vs ours ${item(r.id,c[4]).c.pos.p}`),
      kitchen_friday:load(r,5).map(z=>`${z.h}h ${z.o} orders/${z.k} cooks/${z.min} min`).join('; '),guests_booked_today:r.book,customers_with_sms_consent:r.crm[1]};
    if(S.now>OPEN){const t=sales(r.id);o[r.id].today={zl:t.v,orders:t.o,vs_typical_tuesday:sg(t.diff)}}
  }
  return o;
}
