{
const $=i=>document.getElementById(i),wait=ms=>new Promise(r=>setTimeout(r,ms)),body=document.body.classList;
let epoch=0,busy=0,typing=false,seen=0,photo=null,how='text',dict=null,live=false,voiced=false,chipList=[];
const PIC='img/pierogi.webp',narrow=()=>innerWidth<900;
const openChat=()=>{body.add('chatOn');body.remove('chatOff')};

globalThis.say=(t,x)=>{S.msgs.push({t,at:S.now,...x});draw()};
globalThis.ask=(t,opts,extra,data,r)=>say(t,{opts,extra,data,r:r=='all'?null:r});
const me=(t,x)=>say(t,{me:1,...x});
const log=(t,ok,c,r)=>S.log.unshift({at:S.now,t,ok,chs:c,r,who:L('Zatwierdził właściciel','Approved by the owner'),how});
const nm=(op,i)=>item(op.r,i).n;
const title=op=>{
  const B=op.r?rest(op.r).s+': ':'';
  switch(op.kind){
    case'avail':return L(B+(op.on?'włączono ':'wyłączono ')+list(op.items.map(i=>nm(op,i).pl||nm(op,i)),'pl'),B+(op.on?'turned on ':'turned off ')+list(op.items.map(i=>nm(op,i).en||nm(op,i)),'en'));
    case'price':return L(`${B}${nm(op,op.item).pl||nm(op,op.item)} kosztuje ${zl(op.price)}`,`${B}${nm(op,op.item).en||nm(op,op.item)} now costs ${zl(op.price)}`);
    case'hours':return L(`${B}zamknięcie dziś o ${hhmm(op.close,'pl')}`,`${B}closing today at ${hhmm(op.close,'en')}`);
    case'hol':return L(`Wigilia: zamknięcie o ${hhmm(op.close,'pl')}`,`Christmas Eve: closing at ${hhmm(op.close,'en')}`);
    case'dish':return L(`${B}nowe danie „${op.n.pl||op.n}”, ${zl(op.price)}`,`${B}new dish “${op.n.en||op.n}”, ${zl(op.price)}`);
    case'restore':return L(B+'cofnięto zmianę',B+'change undone');
  }
};
function outcome(m){
  const op=m.op,ok=op.ch.filter(c=>m.chs[c]=='ok'),w=op.ch.filter(c=>m.chs[c]=='wait'),hol=op.kind=='hol',apps=ok.filter(c=>c!='pos').length;
  const f=l=>{
    const pl=l=='pl';let s=title(op)[l]+'. ';
    if(hol)s+=pl?`Lokale z potwierdzeniem: ${ok.length} z ${op.ch.length}. `:`Restaurants confirmed: ${ok.length} of ${op.ch.length}. `;
    else{
      if(ok.includes('pos'))s+=pl?'Kasa POS potwierdziła. ':'The till confirmed. ';
      if(apps)s+=pl?['','Jedna aplikacja potwierdziła. ','Dwie aplikacje potwierdziły. ','Trzy aplikacje potwierdziły. ','Cztery aplikacje potwierdziły. ','Pięć aplikacji potwierdziło. '][apps]:['','One app','Two apps','Three apps','Four apps','Five apps'][apps]+' confirmed. ';
    }
    for(const c of w)s+=hol?(pl?`${rest(c).n}: nadal czekam na potwierdzenie z aplikacji.`:`${rest(c).n}: still waiting for the apps to confirm.`):op.kind=='price'?(pl?`W ${cname(c)} nadal widzę ${zl(m.prev[c].cells[op.item]?.p)}. Ponowić zmianę?`:`${cname(c,l)} still shows ${zl(m.prev[c].cells[op.item]?.p)}. Try again?`):(pl?`W ${cname(c)} nadal czekam na potwierdzenie.`:`Still waiting for ${cname(c,l)} to confirm.`);
    return s.trim();
  };
  return L(f('pl'),f('en'));
}
function settleSimilar(op){ // an approved change answers older open questions about the same thing
  for(const m of S.msgs)if(m.opts&&!m.free&&m.done==null&&m.opts.some(o=>o.op&&!o.pick&&o.op.kind==op.kind&&o.op.r==op.r&&!['mail','dish','review'].includes(op.kind)&&(op.kind!='avail'||o.op.items.some(i=>op.items.includes(i)))&&(op.kind!='price'||o.op.item==op.item)&&(op.kind!='claim'||o.op.c==op.c)))m.done=-2;
}
async function push(m,cs,retry){
  const e=epoch;busy++;for(const c of cs)m.chs[c]='run';draw();
  for(const c of cs){
    await wait(260);if(e!=epoch)return;
    if(!retry&&S.flaky[m.op.kind]==c){S.flaky[m.op.kind]=null;m.chs[c]='wait'}else{apply(m.op,c);m.chs[c]='ok'}
    draw();
  }
  busy--;const o=outcome(m);m.t=o;draw();
  if(!/^(pl|en)/.test(S.talk)){const tr=await inTalk(o);if(e==epoch){m.t=tr;draw()}}
}
async function run(op){
  settleSimilar(op);
  if(op.ch){
    if(op.kind=='dish')S.d[op.r].items.push({id:op.id,n:op.n,c:{}});
    const m={t:L('Wprowadzam zmianę i sprawdzam każdy kanał.','Making the change and checking every channel.'),at:S.now,op,chs:{},r:op.r,prev:['avail','price','hours'].includes(op.kind)?prevOf(op):null};
    S.msgs.push(m);if(!narrow()){S.page='menu';S.r=op.r||'all'}
    const e=epoch;await push(m,op.ch);if(e!=epoch)return;
    log(title(op),Object.values(m.chs).filter(x=>x=='ok').length*(op.kind=='hol'?5:1),{...m.chs},op.r);
    if(op.kind=='dish'&&op.pic)THEN.posts(op);
    return draw();
  }
  const D=S.d[op.r],go=(p,r=op.r)=>{if(!narrow()){S.page=p;S.r=r}},res=async t=>say(await inTalk(t),{res:1,r:op.r});
  switch(op.kind){
    case'mail':{const m=op.re&&S.mails.find(m=>m.key==op.re);if(m)m.st=L('Odpowiedź wysłana','Reply sent');if(op.key)S.done[op.key]=1;
      S.mails.unshift({at:S.now,r:op.r,from:L('Do: '+(op.to.pl||op.to),'To: '+(op.to.en||op.to)),t:op.text,st:L('Wysłano','Sent')});go('sup');log(L('Wysłano wiadomość: '+(op.to.pl||op.to),'Message sent: '+(op.to.en||op.to)),1,null,op.r);await res(L('Wiadomość wysłana. Dam znać, gdy dostawca odpowie.','Message sent. I will tell you when the supplier replies.'));break}
    case'plan':D.plan=1;{const m=S.mails.find(m=>m.key=='buns');if(m)m.st=L('Burgery wyłączone jutro do 12.00','Burgers off until 12:00 tomorrow')}go('menu');log(L('Zaplanowano: burgery wyłączone jutro do 12.00','Scheduled: burgers off until 12:00 tomorrow'),5,null,op.r);await res(L('Zaplanowane w pięciu aplikacjach. Jutro o 12.00 zapytam, czy bułki dojechały, zanim włączę burgery.','Scheduled in all five apps. At 12:00 tomorrow I will ask whether the buns have arrived before turning burgers on.'));break;
    case'acct':S.acct[op.no]=L('W księgowości','With accounting');go('sup');log(L('Faktura '+op.no+' w księgowości','Invoice '+op.no+' sent to accounting'),1,null,op.r);await res(L('Faktura '+op.no+' jest w księgowości. Przypomnę przed terminem płatności.','Invoice '+op.no+' is with accounting. I will remind you before it is due.'));break;
    case'invoice':S.inv.push({r:op.r,no:op.no,sup:op.sup,total:op.total,due:op.due});go('sup');log(L('Faktura '+op.no+' w księgowości','Invoice '+op.no+' sent to accounting'),1,null,op.r);await res(L('Zapisałem fakturę i przekazałem ją do księgowości.','I saved the invoice and sent it to accounting.'));break;
    case'review':D.rep[op.i]=1;go('rev');{const s=SRC[rest(op.r).rev[op.i][0]];log(L('Opublikowano odpowiedź: '+s,'Reply published: '+s),1,null,op.r);await res(L('Odpowiedź jest opublikowana. '+s+'.','The reply is live on '+s+'.'))}break;
    case'posts':S.posts=S.msgs.findLast(m=>m.extra=='posts')?.data;go('mkt');log(L('Opublikowano posty na Instagramie i Facebooku','Posts published on Instagram and Facebook'),2,null,op.r);await res(L('Oba posty są opublikowane na Instagramie i Facebooku.','Both posts are live on Instagram and Facebook.'));break;
    case'recheck':D.st={};log(L('Uber Eats: przyjmuje zamówienia','Uber Eats: accepting orders'),1,null,op.r);await res(L('Sprawdziłem. Uber Eats znów przyjmuje zamówienia.','Checked. Uber Eats is accepting orders again.'));break;
    case'pause':D.st={uber:'pause'};log(L('Uber Eats: wstrzymano','Uber Eats: paused'),1,null,op.r);ask(L('Uber Eats jest wstrzymany. Napisz, gdy tablet będzie działał.','Uber Eats is paused. Tell me when the tablet works.'),[{l:L('Tablet działa, wznów','Tablet works, resume'),op:{kind:'recheck',r:op.r,c:'uber'}}],null,null,op.r);break;
    case'sms':S.done.sms=1;log(L(`SMS wysłany do ${op.n} gości`,`Text sent to ${op.n} guests`),1,null,op.r);await res(L(`SMS wysłany do ${op.n} gości, którzy wyrazili zgodę. Wieczorem podam, ile zamówień przyszło.`,`Text sent to ${op.n} guests who agreed to be contacted. I will report the extra orders this evening.`));break;
    case'claim':S.done['claim_'+op.r+op.c]=1;go('money');log(L(`Reklamacja do ${cname(op.c)}: ${zl(op.amt)}`,`Claim to ${cname(op.c,'en')}: ${zl(op.amt)}`),1,null,op.r);await res(L(`Reklamacja na ${zl(op.amt)} wysłana do ${cname(op.c)}. Sprawdzę korektę w następnym rozliczeniu.`,`Claim for ${zl(op.amt)} sent to ${cname(op.c,'en')}. I will check the correction in the next settlement.`));break;
    case'camp':{const c=CAMP.find(c=>c.id==op.id);S.camp[op.id]=1;go('mkt');log(L(`Wstrzymano kampanię „${c.n.pl}”`,`Paused the “${c.n.en}” campaign`),1,null,op.r);await res(L(`Kampania „${c.n.pl}” jest wstrzymana.`,`The “${c.n.en}” campaign is paused.`));break}
    case'shift':{for(const h of op.hs)S.extra[op.r+op.wd+h]=2;S.wd=op.wd;go('kit');const z=load(rest(op.r),op.wd).filter(z=>op.hs.includes(z.h)),x=Math.max(...z.map(z=>z.min));log(L('Zmiana w grafiku: +2 osoby w piątek 18–20','Schedule change: +2 people on Friday 18–20'),1,null,op.r);await res(L(`Dodałem dwie osoby na piątek 18–20. Szacowany czas przygotowania spada do ${x} minut.`,`Two people added for Friday 18–20. Estimated preparation time drops to ${x} minutes.`));break}
  }
  if(op.then)THEN[op.then](op);
  draw();
}
const nothing=()=>say(L('Dobrze, nic nie zmieniam.','OK, I am not changing anything.'));
const confirmOp=(op,r={})=>{ // one confirmation question for any proposed change
  const bad=check(op);if(bad)return say(bad);
  if(op.kind=='invoice'&&(S.inv.some(i=>i.no==op.no)||R.flatMap(invoices).some(i=>i.no==op.no)))return say(L('Ta faktura jest już zapisana. Zakup policzę tylko raz.','This invoice is already saved. I will count the purchase only once.'),{res:1});
  ask(op.kind=='price'||!r.text?describe(op):r.text,[{l:r.yes||L('Tak, zrób to','Yes, do it'),op},{l:r.no||L('Anuluj','Cancel'),op:null}],{dish:op.pic?'dish':null,invoice:'read',mail:'text',review:'review'}[op.kind],op,op.r);
};
const fix=i=>ask(i.q,i.opts,i.extra,i.data,i.r);
async function choose(i,o,typed){
  const m=S.msgs[i],x=m?.opts[o];if(!x||m.done!=null||busy||typing)return;
  if(m.free){
    (m.used??=[]).push(o);how='button';S.talk=S.lang;
    if(x.go){const q=reviewAsk(x.go.r,x.go.i);return ask(q.q,q.opts,q.extra,q.data,q.r)}
    const key=JSON.stringify(x.op),k=issues('all').find(z=>z.opts.some(y=>JSON.stringify(y.op)==key));return k?fix(k):confirmOp(clone(x.op));
  }
  m.done=o;if(!typed){how='button';S.talk=S.lang;me(x.l)}tick();
  if(x.pick)return confirmOp(clone(x.op));
  if(x.op)await run(x.op);else nothing();
}
const tick=()=>{const n=EV[S.ev];if(S.now+1<(n?n.t:1439))advance(S.now+1)};
const showAn=(k,x,p)=>{const a=analyze(k,x,p);say('',{an:{title:a.title,pts:a.pts,chart:a.chart,more:a.more},opts:a.opts,free:1,r:x=='all'?null:x})};
async function send(text,o={}){
  text=text.trim();if((!text&&!o.photo)||busy||typing)return;
  const e=epoch,ph=o.photo;how=o.how||'text';openChat();
  me(text||T('Zdjęcie w załączniku.','Photo attached.'),{photo:ph,voice:how=='voice'});tick();
  if(o.dup)return say(L('Ta faktura przyszła już mailem. Zakup policzę tylko raz.','This invoice already came by email. I will count the purchase only once.'),{res:1});
  let r;typing=true;draw();
  if(o.fast||!ai){S.talk=/كم|شحال/.test(text)?'ar':/cu[aá]nto/i.test(text)?'es':S.lang;await wait(o.k?600:350);if(e!=epoch)return;r=o.k?{type:'an',k:o.k,x:S.r,p:S.p}:rules(text,ph,o.r)}
  else try{r=await think(text,ph)}catch(x){
    if(e!=epoch)return;
    if(x.code=='not_granted'){ai=null;aiImg=false;labels()}
    S.talk=S.lang;r=rules(text,ph);
  }
  if(e!=epoch)return;typing=false;
  const p=lastAsk();
  if(r.type=='an')return showAn(r.k,r.x,r.p);
  if(r.type=='analysis'){
    const rows=(Array.isArray(r.chart?.rows)?r.chart.rows:[]).slice(0,8).filter(z=>isFinite(z.value)).map(z=>[String(z.label),+z.value,String(z.text??z.value)]);
    const op=r.op&&!check(r.op)?r.op:null;
    return say('',{an:{title:String(r.title||r.text||''),pts:(Array.isArray(r.points)?r.points:[]).slice(0,6).map(z=>({t:String(z.t??z),bad:!!z.bad})),chart:rows.length>1?{rows,cap:r.chart.cap&&String(r.chart.cap)}:null,more:(r.more||[]).slice(0,2).map(String)},opts:op?[{l:String(r.yes||tx(L('Pokaż propozycję','Show the proposal'))),op}]:[],free:1});
  }
  if(r.type=='approve')return p<0?say(L('Nie mam teraz nic do zatwierdzenia.','There is nothing to approve right now.')):choose(p,S.msgs[p].opts[r.opt]?r.opt:0,1);
  if(r.type=='reject'){if(p>=0)S.msgs[p].done=-1;return r.text?say(r.text):nothing()}
  if(r.type=='where')return ask(L('W którym lokalu?','In which restaurant?'),R.map(z=>({l:z.s,op:{...r.op,pic:ph,r:z.id},pick:1})));
  if(r.type=='propose'){if(r.op?.kind=='dish'&&ph)r.op.pic=ph;return confirmOp(r.op,r)}
  say(r.text||T('Nie mam odpowiedzi.','I have no answer.'));
}
function next(){
  const n=EV[S.ev];if(!n||busy||typing)return;
  advance(n.t);S.ev++;S.talk=S.lang;S.page=n.page;S.r=n.r;S.p=n.p||7;n.run();draw();
}
function drift(i,c){ // someone changed a menu by hand, outside Rebot
  const r=S.r,x=item(r,i).c[c],n=item(r,i).n;if(!x||busy||typing)return;
  x.on=!x.on;S.log.unshift({at:S.now,r,t:L(`${n.pl||n}: ${x.on?'włączone':'wyłączone'} w ${cname(c)}`,`${n.en||n}: turned ${x.on?'on':'off'} in ${cname(c,'en')}`),who:L('Zmiana poza Rebotem','Changed outside Rebot')});
  draw();const e=epoch;
  if(!x.on)setTimeout(()=>{if(e!=epoch||x.on||busy)return;ask(L(`${n.pl||n}: ktoś wyłączył to danie w ${cname(c)}. Włączyć je z powrotem?`,`${n.en||n}: someone turned this dish off in ${cname(c,'en')}. Turn it back on?`),[{l:L('Tak, włącz','Yes, turn it on'),op:{kind:'avail',r,items:[i],on:true,ch:[c]}},NO('Zostaw wyłączone','Leave it off')],null,null,r)},900);
}

// ---------- drawing ----------
function bubble(m,i){
  let h=`<span class="at">${m.me?(m.voice?T('Głosowo, ','By voice, '):''):'Rebot, '}${clock(m.at)}${m.r?`<b>${esc(rest(m.r).n)}</b>`:''}</span>`;
  if(m.photo)h+=`<img class="photo" src="${esc(m.photo)}" alt="${T('Załączone zdjęcie','Attached photo')}">`;
  if(m.an){const a=m.an;h+=`<h3 dir="auto">${esc(tx(a.title))}</h3>${a.chart?`${a.chart.cap?`<small>${esc(tx(a.chart.cap))}</small>`:''}${hbars(a.chart.rows.map(z=>[z[0],z[1],esc(tx(z[2]))]))}`:''}<ul class="pts" dir="auto">${a.pts.map(p=>`<li class="${p.bad?'bad':''}">${esc(tx(p.t))}</li>`).join('')}</ul>`}
  else h+=`<p dir="auto">${esc(tx(m.t))}</p>`;
  if(m.extra)h+=EXTRA[m.extra](m.data);
  if(m.chs){
    h+=chsList(m.chs);const v=Object.values(m.chs),w=Object.keys(m.chs).filter(c=>m.chs[c]=='wait');
    if(!v.includes('run')){
      let b=w.length&&!m.undone?`<button class="go" data-retry="${i}">${T('Ponów: ','Retry: ')+w.map(c=>rest(c)?rest(c).s:cname(c)).join(', ')}</button>`:'';
      if(m.prev&&!m.undone&&!S.msgs.slice(i+1).some(x=>x.chs))b+=`<button class="txt" data-undo="${i}">${T('Cofnij','Undo')}</button>`;
      if(b)h+=`<div class="acts">${b}</div>`;
    }
  }
  if(m.opts?.length){
    if(m.free)h+=`<div class="acts">${m.opts.map((o,k)=>m.used?.includes(k)?'':`<button data-m="${i}" data-o="${k}">${esc(tx(o.l))}</button>`).join('')}</div>`;
    else h+=m.done==null?`<div class="acts">${m.opts.map((o,k)=>`<button class="${k||o.pick?'':'go'}" data-m="${i}" data-o="${k}" ${busy?'disabled':''}>${esc(tx(o.l))}</button>`).join('')}</div>`:m.done<0?`<div class="acts"><small>${m.done==-2?T('Załatwione inną zmianą','Settled by another change'):T('Odrzucone','Declined')}</small></div>`:'';
  }
  if(m.an?.more?.length&&i==S.msgs.length-1)h+=`<div class="more">${m.an.more.map((q,k)=>`<button data-q="${k}">${esc(tx(q))}</button>`).join('')}</div>`;
  return `<div class="m ${m.me?'me':m.an?'an':m.chs||m.res?'res':''} ${i>=seen?'new':''}">${h}</div>`;
}
function chips(){
  const c=[],a=lastAsk(),b=a>=0&&S.msgs[a].opts[0].op,q=(pl,en,o)=>c.push([T(pl,en),o||{}]);
  if(b?.kind=='avail'&&b.items.length==2)q('Tak, bułki już są. Włącz burgery.','Yes, the buns are here. Turn burgers on.');
  q('Gdzie tracimy pieniądze?','Where are we losing money?',{k:'loss'});
  const P={home:[['Na co dziś zwrócić uwagę?','What needs attention today?','home'],['Jak idzie sprzedaż?','How are sales going?','sales']],sales:[['Które dania zarabiają najwięcej?','Which dishes earn the most?','menu'],['Porównaj kampanie','Compare campaigns','mkt']],menu:[['Które dania mają najniższą marżę?','Which dishes have the lowest margin?','menu'],['Co zmieniła konkurencja?','What did competitors change?','comp']],rev:[['Na co skarżą się goście?','What do guests complain about?','rev'],['Kiedy kuchnia jest przeciążona?','When is the kitchen overloaded?','kit']],kit:[['Kiedy kuchnia jest przeciążona?','When is the kitchen overloaded?','kit']],sup:[['Którzy dostawcy podnieśli ceny?','Which suppliers raised prices?','sup']],money:[['Które potrącenia wyjaśnić?','Which deductions should we query?','money']],mkt:[['Która reklama się opłaca?','Which ad pays off?','mkt']],comp:[['Co zmieniła konkurencja?','What did competitors change?','comp']],hist:[['Na co dziś zwrócić uwagę?','What needs attention today?','home']]}[S.page];
  P.forEach(p=>q(p[0],p[1],{k:p[2]}));
  if(['all','bistro'].includes(S.r))q('Zmień cenę burgera na 32 zł w kasie i we wszystkich aplikacjach','Change the burger price to 32 zł on the till and in all apps',{r:'bistro'});
  if(['all','pierogi'].includes(S.r)&&!item('pierogi','nb'))q('Dodaj pierogi z cebulką. Pięć sztuk za 29 zł. Zdjęcie w załączniku.','Add pierogi with onions. Five pieces for 29 zł. Photo attached.',{r:'pierogi',photo:PIC});
  q('Zamknij dziś lokal na Rynku o 20.00','Close the Rynek restaurant at 20:00 today',{r:'bistro'});
  if(S.done.fv&&!S.dup)q('Mam papierową fakturę od piekarni','I have a paper invoice from the bakery',{dup:1});
  c.push(['¿Cuánto hemos vendido hoy?',{}],['شحال بعنا اليوم؟',{}]);
  return c;
}
function draw(){
  const f=document.activeElement,fk=f&&f!=document.body&&!f.id&&Object.keys(f.dataset).length?f.tagName+Object.entries(f.dataset).map(([k,v])=>`[data-${k}="${CSS.escape(v)}"]`).join(''):null;
  const n=EV[S.ev],lg=$('log'),cnt=issues('all').length;
  lg.innerHTML=S.msgs.map(bubble).join('')+(typing?'<div class="m"><div class="dots"><i></i><i></i><i></i></div></div>':'');
  if(S.msgs.length!=seen||typing||busy){lg.scrollTop=lg.scrollHeight;const l=lg.lastElementChild;if(l&&!typing&&l.offsetHeight>lg.clientHeight-20)lg.scrollTop=l.offsetTop-8}
  seen=S.msgs.length;
  $('nav').innerHTML=NAV().map(([k,l])=>`<button data-p="${k}" ${S.page==k?'aria-current="page"':''}>${I(ICON[k])}<span>${l}</span>${k=='home'&&cnt?`<em>${cnt}</em>`:''}</button>`).join('');
  if(innerWidth<900){const a=$('nav').querySelector('[aria-current]'),s=document.querySelector('.side');if(s.dataset.k!=S.page){s.dataset.k=S.page;s.scrollLeft+=a.getBoundingClientRect().left-70}}
  $('rs').innerHTML=`<button data-r="all" aria-pressed="${S.r=='all'}">${T('Wszystkie','All')}</button>`+R.map(r=>`<button data-r="${r.id}" aria-pressed="${S.r==r.id}">${mini(r.id)}${r.s}</button>`).join('');
  {const a=$('rs').querySelector('[aria-pressed=true]'),s=$('rs');if(s.dataset.k!=S.r){s.dataset.k=S.r;s.scrollLeft+=a.getBoundingClientRect().left-s.getBoundingClientRect().left-60}}
  $('per').innerHTML=[[1,T('Dziś','Today')],[7,T('7 dni','7 days')],[30,T('30 dni','30 days')]].map(([k,l])=>`<button data-per="${k}" aria-pressed="${S.p==k}">${l}</button>`).join('');
  $('per').hidden=!['home','sales','menu'].includes(S.page)||(S.page=='menu'&&S.r=='all');
  $('clock').textContent=clock(S.now);$('ev').textContent=S.ev?tx(EV[S.ev-1].n):'';
  $('next').textContent=n?T('Dalej: ','Next: ')+clock(n.t):T('Koniec dnia','End of day');$('next').disabled=!n||busy>0||typing;$('next').title=n?tx(n.n):'';
  $('strip').innerHTML=EV.map((e,i)=>`<li class="${i==S.ev-1?'now':i<S.ev?'past':''}" data-tip="${clock(e.t)} ${esc(tx(e.n))}"></li>`).join('');
  const v=$('view'),k=v.dataset.k,key=S.page+S.r,y=v.scrollTop,sx=[...v.querySelectorAll('.scroll,.street')].map(e=>e.scrollLeft);
  v.innerHTML=PAGES[S.page]();v.dataset.k=key;
  if(k==key){v.scrollTop=y;[...v.querySelectorAll('.scroll,.street')].forEach((e,i)=>e.scrollLeft=sx[i]||0)}else v.scrollTop=0;
  drawLines();
  chipList=chips();const cx=$('chips').scrollLeft;$('chips').innerHTML=chipList.map((c,i)=>`<button data-k="${i}" dir="auto" ${busy||typing?'disabled':''}>${esc(c[0])}</button>`).join('');$('chips').scrollLeft=cx;
  const l=S.msgs.at(-1),op=S.msgs.filter(m=>m.opts&&!m.free&&m.done==null).length;$('peekt').textContent=l?(tx(l.an?l.an.title:l.t)).split('\n')[0]:'';$('peekn').textContent=op||'';$('peekn').hidden=!op;
  if(fk)document.querySelector(fk)?.focus({preventScroll:true});
}
function labels(){
  document.documentElement.lang=S.lang;
  $('lang').textContent=T('English','Polski');$('reset').textContent=T('Zacznij od nowa','Start over');$('note').textContent=T('Dane przykładowe','Mock data');
  $('say').placeholder=ai?T('Zapytaj lub zleć, w dowolnym języku','Ask or give an order in any language'):T('Zapytaj Rebota','Ask Rebot');$('say').setAttribute('aria-label',$('say').placeholder);
  for(const [i,a,b] of [['send','Wyślij','Send'],['mic','Mów','Speak'],['clip','Dodaj zdjęcie dania lub faktury','Attach a dish or invoice photo'],['hide','Schowaj rozmowę','Hide chat'],['peek','Otwórz rozmowę z Rebotem','Open the chat with Rebot']]){$(i).setAttribute('aria-label',T(a,b));if(i!='peek')$(i).title=T(a,b)}
}
function begin(d){
  let lang=S?.lang;if(!lang)try{lang=localStorage.rebotLang}catch{}
  epoch++;busy=0;typing=false;seen=0;S=d?.v==2?d:fresh(lang=='en'?'en':'pl');
  for(const m of S.msgs)for(const c in m.chs||{})if(m.chs[c]=='run')m.chs[c]='wait';
  labels();if(d?.v!=2){S.ev=1;EV[0].run()}draw();
}
// ---------- events ----------
$('next').onclick=next;$('reset').onclick=()=>begin();
$('lang').onclick=()=>{S.lang=T('en','pl');S.talk=S.lang;try{localStorage.rebotLang=S.lang}catch{}labels();draw()};
$('hide').onclick=()=>{body.remove('chatOn');body.add('chatOff');drawLines()};
$('peek').onclick=()=>{openChat();$('log').scrollTop=$('log').scrollHeight;drawLines()};
$('nav').onclick=e=>{const b=e.target.closest('[data-p]');if(b){S.page=b.dataset.p;draw()}};
$('per').onclick=e=>{const b=e.target.closest('[data-per]');if(b){S.p=+b.dataset.per;draw()}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b&&!b.closest('#log')){S.r=b.dataset.r;draw()}});
$('view').onclick=e=>{
  const b=e.target.closest('button');if(!b||busy||typing)return;const d=b.dataset;
  if(d.i)return drift(d.i,d.c);
  if(d.wd){S.wd=+d.wd;return draw()}
  if(d.an){const n=NAV().find(x=>x[0]==d.an)[1];return send(T('Przeanalizuj: ','Analyze: ')+n.toLowerCase()+(S.r=='all'?T(', wszystkie lokale',', all restaurants'):', '+rest(S.r).n),{fast:1,k:d.an})}
  if(d.fix){const i=issues('all').find(i=>i.id==d.fix);if(i){openChat();fix(i)}return}
  if(d.rep){const [r,i]=d.rep.split(':');openChat();const q=reviewAsk(r,+i);return ask(q.q,q.opts,q.extra,q.data,r)}
};
$('log').onclick=e=>{
  const b=e.target.closest('button');if(!b||busy||typing)return;const d=b.dataset;
  if(d.m)return choose(+d.m,+d.o);
  if(d.q){const q=tx(S.msgs.at(-1).an.more[d.q]);return send(q,{fast:!ai||typeof S.msgs.at(-1).an.more[d.q]!='string'})}
  const m=S.msgs[d.retry??d.undo];if(!m)return;how='button';
  if(d.retry)push(m,Object.keys(m.chs).filter(c=>m.chs[c]=='wait'),1).then(()=>{const t=title(m.op);log(L('Ponowiono. '+t.pl,'Retried. '+t.en),1,null,m.op.r);draw()});
  if(d.undo){m.undone=1;run({kind:'restore',r:m.op.r,ch:m.op.ch,prev:m.prev})}
};
$('chips').onclick=e=>{const b=e.target.closest('button');if(!b)return;const [t,o]=chipList[b.dataset.k];if(o.dup)S.dup=1;send(t,{...o,fast:1})};
const tt=$('tt');
document.addEventListener('pointermove',e=>{const b=e.target.closest?.('[data-tip]');if(!b)return tt.hidden=true;tt.textContent=b.dataset.tip;tt.hidden=false;const w=tt.offsetWidth;tt.style.left=Math.max(8,Math.min(innerWidth-w-8,e.clientX-w/2))+'px';tt.style.top=(e.clientY<70?e.clientY+20:e.clientY-tt.offsetHeight-14)+'px'});
document.addEventListener('focusin',e=>{const b=e.target.closest?.('[data-tip]');if(!b)return tt.hidden=true;const r=b.getBoundingClientRect();tt.textContent=b.dataset.tip;tt.hidden=false;tt.style.left=Math.max(8,Math.min(innerWidth-tt.offsetWidth-8,r.left))+'px';tt.style.top=Math.max(8,r.top-tt.offsetHeight-6)+'px'});
const setPhoto=p=>{photo=p;$('att').hidden=!p;$('att').innerHTML=p?`${T('Zdjęcie dołączone','Photo attached')} <button class="txt" type="button">${T('Usuń','Remove')}</button>`:''};
$('att').onclick=e=>e.target.closest('button')&&setPhoto(null);
$('clip').onclick=()=>$('file').click();
$('file').onchange=async()=>{
  const f=$('file').files[0];$('file').value='';if(!f)return;
  try{const b=await createImageBitmap(f),k=Math.min(1,1400/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);setPhoto(c.toDataURL('image/jpeg',.85))}
  catch{say(L('Nie udało się otworzyć tego zdjęcia.','I could not open that photo.'))}
};
$('form').onsubmit=async e=>{e.preventDefault();if(live)await dict.stop().catch(()=>{});if(busy||typing)return;const t=$('say').value,p=photo;$('say').value='';setPhoto(null);const h=voiced?'voice':'text';voiced=false;send(t,{photo:p,how:h})};
$('mic').onclick=()=>{if(live)return dict.stop();$('mic').dataset.base=$('say').value;dict.start().catch(x=>{if(x.code=='not_granted')$('mic').hidden=true})};
new ResizeObserver(()=>S&&drawLines()).observe($('view'));
const boot=d=>{begin(d?.S);if(d?.draft)$('say').value=d.draft;window.claude?.hot?.snapshot?.(()=>({S,draft:$('say').value}))};
if(window.claude?.hot?.ready)window.claude.hot.ready(boot);else boot(window.claude?.hot?.data);
if(window.claude?.use){
  claude.use('sample').then(async s=>{if(!s)return;ai=s;try{aiImg=!!(await s.limits()).images}catch{}labels()});
  claude.use('dictation').then(d=>{if(!d)return;dict=d;$('mic').hidden=false;
    const join=t=>[$('mic').dataset.base,t].filter(Boolean).join(' ');
    d.onPartial(({text})=>{$('say').value=join(text)});
    d.onFinal(({text})=>{$('say').value=$('mic').dataset.base=join(text);voiced=true});
    d.onState(({state})=>{live=state=='listening';$('mic').classList.toggle('on',live)});
  });
}
}
