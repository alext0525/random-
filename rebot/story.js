// What Rebot notices (issues) and how the demo day unfolds. Both read the live state.
const NO=(pl,en)=>({l:L(pl,en),op:null});
const list=(a,l)=>{const w=a.map(x=>typeof x=='string'?x:x[l]);return w.length<2?w.join(''):w.slice(0,-1).join(', ')+(l=='pl'?' i ':' and ')+w.at(-1)};
const chs=(cs,l)=>list(cs.map(c=>cname(c,l)),l);
const FV='FV/1187';
const DRAFT={
  cold:L('Przepraszamy za zimny posiłek. Prosimy o numer zamówienia w prywatnej wiadomości. Sprawdzimy, co się stało, i wrócimy z odpowiedzią.','We are sorry your meal arrived cold. Please send us your order number in a private message. We will find out what happened and get back to you.'),
  missing:L('Przepraszamy za brak w zamówieniu. Prosimy o numer zamówienia w prywatnej wiadomości, zwrócimy koszt brakującej pozycji.','We are sorry something was missing. Please send us your order number in a private message and we will refund the missing item.'),
  late:L('Przepraszamy za długie czekanie. Sprawdzamy, co opóźniło kuchnię o tej godzinie. Dziękujemy za sygnał.','We are sorry about the long wait. We are checking what slowed the kitchen down at that time. Thank you for telling us.'),
  praise:L('Bardzo dziękujemy za miłe słowa. Do zobaczenia wkrótce!','Thank you for the kind words. See you soon!')};
const reviewAsk=(r,i)=>{const v=rest(r).rev[i];return {r,q:L('Mam gotową odpowiedź na tę opinię. Opublikować?','I have a reply ready for this review. Publish it?'),opts:[{l:L('Opublikuj odpowiedź','Publish the reply'),op:{kind:'review',r,i,text:DRAFT[v[3]]}},NO('Nie publikuj','Do not publish')],extra:'review',data:{r,i}}};
const mailTo=x=>({kind:'mail',r:x.r,to:x.sup,key:'ask_'+x.r+x.j,text:L(`Dzień dobry, na ostatniej fakturze cena pozycji „${x.n.pl}” wzrosła z ${x.a.toFixed(2).replace('.',',')} zł do ${x.b.toFixed(2).replace('.',',')} zł. Prosimy o wyjaśnienie. Czy przy naszej ilości możliwy jest rabat?`,`Hello, on the latest invoice the price of “${x.n.en}” rose from ${x.a.toFixed(2)} zł to ${x.b.toFixed(2)} zł. Could you explain why? Is a discount possible at our volume?`)});
const setMenu={kind:'dish',r:'ramen',id:'set',n:L('Zestaw 14–16: shoyu i gyoza','Set 14–16: shoyu and gyoza'),price:56,ch:APPS};

function issues(x=S.r){
  const o=[],add=(id,r,page,w,t,s,q,opts,extra,data)=>o.push({id,r,page,w,t,s,q,opts,extra,data});
  for(const r of RS(x)){
    const D=S.d[r.id];
    for(const i of D.items){
      const off=APPS.filter(c=>i.c[c]&&!i.c[c].on);
      if(r.id=='bistro'&&i.id=='cheese')continue;
      if(off.length&&r.id=='bistro'&&i.id=='burger')add('burg',r.id,'menu',100,L('Burgery wyłączone: '+chs(off,'pl'),'Burgers off: '+chs(off,'en')),L('To 42% zamówień w aplikacjach','They are 42% of app orders'),L(`Burgery są nadal wyłączone (${chs(off,'pl')}). Czy bułki już są i mogę je włączyć?`,`Burgers are still off (${chs(off,'en')}). Are the buns here, and can I turn them on?`),[{l:L('Tak, bułki są. Włącz burgery','Yes, we have buns. Turn burgers on'),op:{kind:'avail',r:r.id,items:BURG,on:true,ch:off}},NO('Jeszcze nie','Not yet')]);
      else if(off.length)add('off'+i.id,r.id,'menu',30,L(`${i.n.pl||i.n}: wyłączone w ${chs(off,'pl')}`,`${i.n.en||i.n}: off in ${chs(off,'en')}`),L('W kasie jest nadal w sprzedaży','Still on sale on the till'),L(`${i.n.pl||i.n} jest w sprzedaży na miejscu, ale nie w: ${chs(off,'pl')}. Włączyć?`,`${i.n.en||i.n} is on sale in the restaurant but not in ${chs(off,'en')}. Turn it on?`),[{l:L('Tak, włącz','Yes, turn it on'),op:{kind:'avail',r:r.id,items:[i.id],on:true,ch:off}},NO('Zostaw wyłączone','Leave it off')]);
      const bad=i.c.pos?APPS.filter(c=>i.c[c]&&i.c[c].p!=i.c.pos.p):[];
      if(bad.length)add('pr'+i.id,r.id,'menu',40,L(`${i.n.pl||i.n}: ${zl(i.c[bad[0]].p)} w ${chs(bad,'pl')}, ${zl(i.c.pos.p)} w kasie`,`${i.n.en||i.n}: ${zl(i.c[bad[0]].p)} in ${chs(bad,'en')}, ${zl(i.c.pos.p)} on the till`),L('Różne ceny tego samego dania','Different prices for the same dish'),L(`„${i.n.pl||i.n}” kosztuje ${zl(i.c.pos.p)} w kasie, a ${zl(i.c[bad[0]].p)} w: ${chs(bad,'pl')}. Wyrównać do ceny z kasy?`,`“${i.n.en||i.n}” costs ${zl(i.c.pos.p)} on the till but ${zl(i.c[bad[0]].p)} in ${chs(bad,'en')}. Match it to the till?`),[{l:L('Tak, wyrównaj','Yes, match it'),op:{kind:'price',r:r.id,item:i.id,price:i.c.pos.p,ch:bad}},NO('Tak ma być','This is intended')]);
    }
    if(D.st.uber=='reject')add('rej',r.id,'menu',95,L('Uber Eats: trzy odrzucone zamówienia','Uber Eats: three rejected orders'),L('Wartość 192 zł w 12 minut','Worth 192 zł in 12 minutes'),L('Lokal odrzucił trzy zamówienia w Uber Eats w ciągu 12 minut. Ich wartość to 192 zł. Pozostałe aplikacje przyjmują normalnie. Sprawdź, czy tablet Uber Eats jest włączony.','The restaurant rejected three Uber Eats orders in 12 minutes, worth 192 zł. The other apps are accepting as normal. Check that the Uber Eats tablet is on.'),[{l:L('Tablet działa, sprawdź ponownie','Tablet is on, check again'),op:{kind:'recheck',r:r.id,c:'uber'}},{l:L('Wstrzymaj Uber Eats','Pause Uber Eats'),op:{kind:'pause',r:r.id,c:'uber'}}]);
    if(D.rate.glovo<r.rate.glovo&&!D.rep[0])add('rate',r.id,'rev',90,L('Ocena na Glovo spadła z 4,9 do 4,5','Glovo rating fell from 4.9 to 4.5'),L('Cztery nowe opinie o zimnym jedzeniu','Four new reviews about cold food'),L('Mam gotową odpowiedź na opinię w Google Maps o zimnej pizzy. Opublikować?','I have a reply ready for the Google Maps review about cold pizza. Publish it?'),reviewAsk(r.id,0).opts,'review',{r:r.id,i:0});
    for(const c of APPS){const f=settle(r,c);if(f.dif&&!S.done['claim_'+r.id+c])add('cl'+r.id+c,r.id,'money',60+f.dif/50,L(`${cname(c)} potrącił o ${zl(f.dif)} za dużo`,`${cname(c)} deducted ${zl(f.dif)} too much`),f.t,L(`Rozliczenie ${cname(c)} za 14–20 grudnia nie zgadza się z umową. ${f.t.pl}. Różnica: ${zl(f.dif)}. Wysłać reklamację?`,`The ${cname(c)} settlement for 14–20 December does not match the contract. ${f.t.en}. Difference: ${zl(f.dif)}. Send a claim?`),[{l:L('Wyślij reklamację','Send the claim'),op:{kind:'claim',r:r.id,c,amt:f.dif}},NO('Najpierw sprawdzę','I will check first')])}
    for(const c of CAMP)if(c.r==r.id&&c.on&&!S.camp[c.id]&&campRes(c).net<0){const v=campRes(c);add('ca'+c.id,r.id,'mkt',55,L(`Reklama „${c.n.pl}” traci ${zl0(-v.net)}`,`The “${c.n.en}” ad is losing ${zl0(-v.net)}`),L(`${zl(Math.round(v.cpo))} za jedno zamówienie`,`${zl(Math.round(v.cpo))} per order`),L(`${c.ch}, „${c.n.pl}”: ${zl(c.spend)} wydatków, ${c.ord} zamówień. Po koszcie składników i rabatach kampania jest ${zl0(-v.net)} na minusie. Wstrzymać ją?`,`${c.ch}, “${c.n.en}”: ${zl(c.spend)} spent, ${c.ord} orders. After ingredients and discounts it is ${zl0(-v.net)} in the red. Pause it?`),[{l:L('Wstrzymaj kampanię','Pause the campaign'),op:{kind:'camp',r:r.id,id:c.id}},NO('Niech działa','Keep it running')])}
    const up=rises(r.id)[0];
    if(up&&up.month>=700&&!S.done['ask_'+r.id+up.j]&&(r.id!='bistro'||S.done.fv))add('up'+r.id,r.id,'sup',45+up.month/100,L(`${up.n.pl}: cena wyższa o ${up.up}%`,`${up.n.en}: price up ${up.up}%`),L(`Około ${zl(up.month)} więcej w miesiącu`,`About ${zl(up.month)} more a month`),L(`${up.sup.pl} podniósł cenę: ${up.n.pl}, z ${zl(up.a)} do ${zl(up.b)}. Przy obecnych ilościach to około ${zl(up.month)} więcej miesięcznie. Zapytać o powód i rabat?`,`${up.sup.en} raised a price: ${up.n.en}, from ${zl(up.a)} to ${zl(up.b)}. At current volumes that is about ${zl(up.month)} more a month. Ask about the reason and a discount?`),[{l:L('Zapytaj dostawcę','Ask the supplier'),op:mailTo(up)},NO('Nie teraz','Not now')],'text',{text:mailTo(up).text});
    const k=load(r,5).reduce((a,b)=>b.min>a.min?b:a);
    if(k.min>=40)add('kit'+r.id,r.id,'kit',50,L(`Piątek ${k.h}.00: danie czeka ${k.min} minut`,`Friday ${k.h}:00: ${k.min} minutes per dish`),L(`${ZAM(Math.round(k.q))} na kucharza na godzinę`,`${Math.round(k.q)} orders per cook per hour`),L(`W piątki o ${k.h}.00 na jednego kucharza przypada ${Math.round(k.q)} zamówień, a przygotowanie trwa około ${k.min} minut. Dodać dwie osoby na zmianę 18–20 w najbliższy piątek?`,`On Fridays at ${k.h}:00 each cook handles ${Math.round(k.q)} orders and preparation takes about ${k.min} minutes. Add two people to the 18–20 shift this Friday?`),[{l:L('Zaproponuj zmianę w grafiku','Propose the shift change'),op:{kind:'shift',r:r.id,wd:5,hs:[18,19]}},NO('Zostaw grafik','Leave the schedule')]);
  }
  if(R.some(r=>!S.d[r.id].hol)&&(x=='all'))add('hol','all','menu',52,L('Wigilia: lokale mają zwykłe godziny','Christmas Eve: normal hours everywhere'),L('Za dwa dni, we wszystkich aplikacjach','In two days, in every app'),L('Pojutrze Wigilia, a wszystkie lokale mają w aplikacjach zwykłe godziny. Ustawić zamknięcie o 14.00 we wszystkich pięciu?','The day after tomorrow is Christmas Eve and every restaurant still shows normal hours. Set closing time to 14:00 in all five?'),[{l:L('Tak, zamknij wszystkie o 14.00','Yes, close all at 14:00'),op:{kind:'hol',close:'14:00',ch:R.map(r=>r.id)}},NO('Ustalę później','I will decide later')]);
  return o.sort((a,b)=>b.w-a.w);
}
const raise=id=>{const i=issues('all').find(i=>i.id==id);if(i)ask(i.q,i.opts,i.extra,i.data,i.r);return i};

const EV=[
{t:510,r:'all',page:'home',n:L('Poranny raport','Morning brief'),run(){
  const y=agg('all',-1,-1),w=agg('all',-8,-8),b=agg('bistro',-1,-1,APPS),b0=agg('bistro',-8,-8,APPS);
  say(L(`Dzień dobry. Wczoraj wszystkie lokale sprzedały za ${zl(y.v)}, ${sg(pct(y.v,w.v))} wobec poprzedniego poniedziałku.\n\nUwagę zwraca Bistro Rynek: dostawy ${sg(pct(b.v,b0.v))}. Po 18.00 skończyły się bułki.`,`Good morning. Yesterday all restaurants sold ${zl(y.v)}, ${sg(pct(y.v,w.v))} against the previous Monday.\n\nBistro Rynek stands out: delivery ${sg(pct(b.v,b0.v))}. It ran out of buns after 18:00.`));
  raise('burg');
}},
{t:550,r:'bistro',page:'sup',n:L('Mail z piekarni','Bakery email'),run(){
  S.mails.unshift({at:S.now,r:'bistro',from:L('Piekarnia Kłos','Kłos Bakery'),t:L('Jutro przywieziemy bułki o 12.00 zamiast o 9.00. Prosimy o potwierdzenie.','Tomorrow we will deliver the buns at 12:00 instead of 9:00. Please confirm.'),st:L('Czeka na decyzję','Waiting for your decision'),key:'buns'});
  ask(L('Piekarnia przesuwa jutrzejszą dostawę. Burgery są w menu od 11.00, a bułki dojadą godzinę później. Czy mam poprosić o wcześniejszy transport?','The bakery is moving tomorrow’s delivery. Burgers are on the menu from 11:00 and the buns will arrive an hour later. Shall I ask for an earlier delivery?'),
    [{l:L('Poproś o wcześniejszy transport','Ask for an earlier delivery'),op:{kind:'mail',r:'bistro',to:L('Piekarnia Kłos','Kłos Bakery'),re:'buns',text:L('Dzień dobry, burgery sprzedajemy od 11.00. Czy bułki mogą dotrzeć jutro do 10.30?','Hello, we sell burgers from 11:00. Could the buns arrive by 10:30 tomorrow?')}},
     {l:L('Wyłącz jutro burgery do 12.00','Turn burgers off until 12:00 tomorrow'),op:{kind:'plan',r:'bistro'}},NO('Mamy zapas','We have stock')],'mail',null,'bistro');
}},
{t:620,r:'bistro',page:'sup',n:L('Faktura','Invoice'),run(){
  S.done.fv=1;const x=rises('bistro')[0];
  ask(L(`Z poczty przyszła faktura ${FV}. Piekarnia podniosła cenę bułki z 2,00 zł do 2,40 zł. Za 500 bułek zapłacisz o 200 zł więcej.`,`Invoice ${FV} arrived by email. The bakery raised the price of a bun from 2.00 zł to 2.40 zł. You will pay 200 zł more for 500 buns.`),
    [{l:L('Zapytaj piekarnię o podwyżkę','Ask the bakery about the increase'),op:{...mailTo(x),then:'acct'}},{l:L('Przekaż do księgowości','Send to accounting'),op:{kind:'acct',r:'bistro',no:FV}}],'invoice',null,'bistro');
}},
{t:765,r:'all',page:'sales',p:1,n:L('Kontrola lunchu','Lunch check'),run(){
  const bad=R.flatMap(r=>{const s=sales(r.id).by;return ALL.filter(c=>s[c].diff!=null&&s[c].diff<=-20).map(c=>({r:r.id,c,d:s[c].diff}))}),s=sales('all');
  if(!bad.length)return say(L(`Lunch idzie normalnie. Lokale sprzedały dotąd za ${zl(s.v)}, ${sg(s.diff)} wobec typowego wtorku. Nic nie musisz robić.`,`Lunch is on track. The restaurants have sold ${zl(s.v)} so far, ${sg(s.diff)} against a typical Tuesday. Nothing for you to do.`));
  const f=l=>bad.map(b=>rest(b.r).n+', '+cname(b.c,l)+' '+sg(b.d)).join('\n'),off=bad.filter(b=>b.r=='bistro'&&b.c!='pos'&&!item('bistro','burger').c[b.c].on).map(b=>b.c);
  const pl='Mniej zamówień niż w typowy wtorek o tej porze:\n'+f('pl')+'\n\nPozostałe kanały pracują normalnie.',en='Fewer orders than on a typical Tuesday at this time:\n'+f('en')+'\n\nThe other channels are normal.';
  if(off.length)ask(L(pl+' Burgery są tam nadal wyłączone. Włączyć?',en+' Burgers are still off there. Turn them on?'),[{l:L('Tak, włącz burgery','Yes, turn burgers on'),op:{kind:'avail',r:'bistro',items:BURG,on:true,ch:off}},NO('Zostaw','Leave it')],null,null,'bistro');
  else say(L(pl,en));
}},
{t:800,r:'ramen',page:'menu',n:L('Odrzucone zamówienia','Rejected orders'),run(){S.d.ramen.st.uber='reject';raise('rej')}},
{t:815,r:'bistro',page:'mkt',n:L('Wtorkowy lunch','Tuesday lunch'),run(){
  const c=rest('bistro').crm;
  ask(L(`We wtorki między 14.00 a 16.00 Bistro sprzedaje o 45% mniej niż w inne dni o tej porze. W bazie jest ${c[1]} gości, którzy zamawiali lunch i zgodzili się na SMS. Wysłać im ofertę?`,`On Tuesdays between 14:00 and 16:00 Bistro sells 45% less than on other days at that time. ${c[1]} guests in the database have ordered lunch and agreed to texts. Send them an offer?`),
    [{l:L(`Wyślij do ${c[1]} gości`,`Send to ${c[1]} guests`),op:{kind:'sms',r:'bistro',n:c[1]}},NO('Nie dziś','Not today')],'text',{text:L('Masz już plan na lunch? Dziś od 14.00 do 16.00 do burgera dorzucamy frytki. Podaj kod WTOREK. Bistro Rynek','Lunch plans? Today from 14:00 to 16:00 we add fries to every burger. Use the code WTOREK. Bistro Rynek')},'bistro');
}},
{t:910,r:'forno',page:'rev',n:L('Spadek oceny','Rating drop'),run(){
  if(S.d.ramen.st.uber){S.d.ramen.st={};S.log.unshift({at:S.now,r:'ramen',t:L('Uber Eats znów przyjmuje zamówienia','Uber Eats is accepting orders again'),who:L('Wykryte automatycznie','Detected automatically')})}
  S.d.forno.rate.glovo=4.5;
  say(L('Ocena Forno Podgórze na Glovo spadła z 4,9 do 4,5 w ciągu tygodnia. W czterech nowych opiniach goście piszą o zimnej pizzy. Podobne uwagi są w Google Maps.\n\nW piątki wieczorem kuchnia jest tam przeciążona. To wskazówka, nie dowód. Sprawdź, ile pizza czekała na kuriera.','Forno Podgórze’s Glovo rating fell from 4.9 to 4.5 in a week. Four new reviews mention cold pizza. Google Maps has similar comments.\n\nThe kitchen there is overloaded on Friday evenings. That is a hint, not proof. Check how long the pizza waited for the courier.'),{r:'forno'});
  raise('rate');
}},
{t:990,r:'ramen',page:'money',n:L('Rozliczenie','Settlement'),run(){raise('clramenuber')||say(L('Rozliczenia za ubiegły tydzień są sprawdzone.','Last week’s settlements are checked.'))}},
{t:1050,r:'all',page:'menu',n:L('Godziny świąteczne','Holiday hours'),run(){raise('hol')||say(L('Godziny na Wigilię są już ustawione.','Christmas Eve hours are already set.'))}},
{t:1335,r:'all',page:'home',p:1,n:L('Podsumowanie','Day summary'),run(){
  const s=sales('all'),w=S.log.reduce((a,l)=>a+(l.ok||0),0),a=S.log.filter(l=>l.ok!=null).length,o=issues('all').length;
  const best=R.map(r=>[r,sales(r.id).diff]).sort((a,b)=>b[1]-a[1])[0];
  let sm=['',''];
  if(S.done.sms){const f=h=>ALL.reduce((x,c)=>x+(S.d.bistro.sold[c][h]||0)-base(rest('bistro'),c,2,h-11),0),x=Math.round(f(14)+f(15));sm=[`\n\nPo SMS-ie Bistro miało od 14.00 do 16.00 o ${ZAM(x)} więcej niż w typowy wtorek.`,`\n\nAfter the text message Bistro had ${x} more orders than on a typical Tuesday between 14:00 and 16:00.`]}
  say(L(`Koniec dnia. Pięć lokali sprzedało za ${zl(s.v)}, ${sg(s.diff)} wobec typowego wtorku. Najlepiej: ${best[0].n} (${sg(best[1])}).${sm[0]}\n\nTwoje zgody: ${a}. Wykonane zmiany i wysyłki: ${w}. Na jutro zostało spraw: ${o}.`,`End of day. The five restaurants sold ${zl(s.v)}, ${sg(s.diff)} against a typical Tuesday. Best: ${best[0].n} (${sg(best[1])}).${sm[1]}\n\nWith ${a} approvals from you I made ${w} changes and sends. Left for tomorrow: ${o}.`));
}}];
const THEN={
  acct(){ask(L('Przekazać fakturę '+FV+' do księgowości?','Send invoice '+FV+' to accounting?'),[{l:L('Przekaż','Send'),op:{kind:'acct',r:'bistro',no:FV}},NO('Wstrzymaj','Hold it')],null,null,'bistro')},
  posts(op){ask(L('Z tego samego zdjęcia mam dwa posty. Opublikować?','I made two posts from the same photo. Publish them?'),[{l:L('Opublikuj oba','Publish both'),op:{kind:'posts',r:op.r}},NO('Bez postów','No posts')],'posts',op,op.r)}
};
const POSTS=op=>/pierog/i.test(tx(op.n))?{ig:L('Złociste brzegi, cebulka prosto z patelni. Kto dziś wpada na pierogi?','Golden edges, onions straight from the pan. Who is coming for pierogi today?'),fb:L(`Od dziś serwujemy pierogi z cebulką. Pięć sztuk za ${zl(op.price)}. Zjecie je u nas albo zamówicie z dostawą.`,`From today we serve pierogi with onions. Five for ${zl(op.price)}. Eat in or order delivery.`)}
 :{ig:L(`Nowość w menu: ${tx(op.n)}. Kto dziś wpada?`,`New on the menu: ${tx(op.n)}. Who is coming today?`),fb:L(`Od dziś w menu: ${tx(op.n)} za ${zl(op.price)}. Na miejscu i z dostawą.`,`New from today: ${tx(op.n)} for ${zl(op.price)}. Eat in or order delivery.`)};
