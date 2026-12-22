// Mock data for five fictional restaurants. Everything on screen is computed from this file.
// To demo with other restaurants, edit the arrays here; pages and analyses follow.
const L=(pl,en)=>({pl,en});
const CH={pos:{n:'Kasa POS',e:'Till (POS)'},uber:{n:'Uber Eats'},glovo:{n:'Glovo'},bolt:{n:'Bolt Food'},wolt:{n:'Wolt'},pyszne:{n:'Pyszne.pl'}};
const APPS=['uber','glovo','bolt','wolt','pyszne'],ALL=['pos',...APPS];
const DAILY={pos:90,uber:44,glovo:38,bolt:24,wolt:31,pyszne:34};
const FEE={uber:.30,glovo:.30,bolt:.27,wolt:.28,pyszne:.26}; // sample contract rates
const HRS=[11,12,13,14,15,16,17,18,19,20,21];
const TODAY=new Date(2026,11,22); // a Tuesday
const H_LUNCH=[.07,.15,.14,.07,.04,.05,.09,.13,.13,.09,.04],H_EVE=[.03,.07,.08,.05,.04,.06,.11,.18,.19,.13,.06],H_DAY=[.10,.19,.17,.10,.07,.07,.09,.09,.06,.04,.02];

// menu: id, pl, en, price, ingredient cost, share of revenue, change vs previous period
// supply: line name, unit, weekly quantity, old price, new price, weeks since the change (0 = this week, -1 = no change)
const R=[
{id:'bistro',n:'Bistro Rynek',s:'Rynek',kind:L('Burgery i lunch','Burgers and lunch'),k:1,aov:[48,62],grow:.02,wk:[1.05,.9,1,1,1.05,1.25,1.3],hw:H_LUNCH,cooks:[2,4,4,2,2,2,3,4,4,3,2],
 menu:[['burger','Burger','Burger',30,11.5,.26,.02],['cheese','Cheeseburger','Cheeseburger',34,13,.22,.04],['fries','Frytki','Fries',12,2.4,.10,.01],['caesar','Sałatka Cezar','Caesar salad',29,10.5,.12,-.03],['wrap','Wrap z kurczakiem','Chicken wrap',28,10,.09,.05],['nugg','Nuggetsy','Nuggets',22,7.5,.07,0],['soup','Zupa dnia','Soup of the day',16,3.5,.06,.08],['lemon','Lemoniada','Lemonade',11,2,.05,-.1],['brown','Brownie','Brownie',17,7.9,.03,-.22]],
 sup:[{n:L('Piekarnia Kłos','Kłos Bakery'),no:1187,l:[['Bułki do burgerów','Burger buns','szt.',500,2,2.4,0]]},{n:L('Masarnia Dąb','Dąb Butchers'),no:842,l:[['Wołowina','Beef','kg',38,42,42,-1],['Bekon','Bacon','kg',9,36,38,1]]},{n:L('Warzywa Plon','Plon Vegetables'),no:311,l:[['Ziemniaki','Potatoes','kg',120,2.6,2.6,-1],['Sałata','Lettuce','szt.',40,5.5,6.2,2]]}],
 rate:{uber:4.7,glovo:4.7,bolt:4.6,wolt:4.8,pyszne:4.6},topics:{glovo:[9,1,1,0,6],google:[7,0,1,1,5]},
 rev:[['google',5,1,'praise','Najlepszy burger przy Rynku. Obsługa szybka i miła.','Best burger near the square. Fast and friendly service.',1],['glovo',3,2,'missing','Zabrakło sosu do frytek, reszta w porządku.','The dip for the fries was missing, the rest was fine.',0],['uber',4,3,'praise','Smaczne i ciepłe. Porcja mogłaby być większa.','Tasty and warm. The portion could be bigger.',0],['google',2,4,'late','Czekaliśmy na lunch 40 minut.','We waited 40 minutes for lunch.',0],['pyszne',5,5,'praise','Zawsze zamawiam cheeseburgera, nigdy się nie zawiodłem.','I always order the cheeseburger and it never lets me down.',1],['wolt',2,6,'cold','Burger letni, bułka rozmoczona.','The burger was lukewarm and the bun soggy.',0]],
 comp:[['Burgerownia Pod Arkadą','Dodała frytki do zestawu lunchowego','Added fries to its lunch set',0,'burger',31],['Grill Szewska','Podniósł cenę burgera o 2 zł','Raised its burger price by 2 zł',3,'burger',34],['Lunch Bar Mała','Darmowa dostawa od 60 zł','Free delivery over 60 zł',5,'wrap',26]],
 book:{12:8,13:14,18:10,19:16,20:8},crm:[1180,312]},
{id:'pierogi',n:'Pierogi Kazimierz',s:'Kazimierz',kind:L('Kuchnia polska','Polish kitchen'),k:.86,aov:[38,48],grow:.10,wk:[1.2,.85,.92,.95,1,1.2,1.35],hw:H_LUNCH,cooks:[2,3,3,2,2,2,2,3,3,2,2],
 menu:[['ruskie','Pierogi ruskie','Potato and cheese pierogi',27,7.9,.28,.06],['meat','Pierogi z mięsem','Meat pierogi',31,10.2,.21,.03],['spin','Pierogi ze szpinakiem','Spinach pierogi',29,8.1,.12,.09],['berry','Pierogi z jagodami','Blueberry pierogi',28,9.9,.09,.12],['placki','Placki ziemniaczane','Potato pancakes',25,7,.10,-.02],['zurek','Żurek','Sour rye soup',19,5.5,.09,.11],['barszcz','Barszcz','Beetroot soup',15,3,.06,.18],['kompot','Kompot','Fruit compote',9,1.5,.05,.02]],
 sup:[{n:L('Mleczarnia Łąka','Łąka Dairy'),no:2204,l:[['Twaróg','Curd cheese','kg',60,18,21.5,1],['Śmietana','Sour cream','l',30,11,11,-1]]},{n:L('Młyn Stary','Stary Mill'),no:518,l:[['Mąka','Flour','kg',90,3.1,3.1,-1]]},{n:L('Masarnia Dąb','Dąb Butchers'),no:851,l:[['Łopatka','Pork shoulder','kg',35,24,25,2]]}],
 rate:{uber:4.8,glovo:4.8,bolt:4.7,wolt:4.8,pyszne:4.9},topics:{glovo:[8,0,1,0,7],google:[11,0,0,2,9]},
 rev:[['google',5,1,'praise','Smakują jak u babci. Ruskie najlepsze w mieście.','They taste like my grandma’s. Best potato and cheese pierogi in town.',1],['pyszne',5,1,'praise','Ciepłe, świetnie zapakowane, duża porcja.','Warm, well packed and a big portion.',0],['google',3,3,'late','Pyszne, ale w sobotę kolejka na pół godziny.','Delicious, but a half-hour queue on Saturday.',0],['glovo',3,4,'missing','Nie dostałam cebulki, o którą prosiłam.','I did not get the onions I asked for.',0],['uber',5,6,'praise','Żurek rewelacja.','The sour rye soup is fantastic.',1]],
 comp:[['Pierożek na Józefa','Dodał kompot do każdej porcji','Added compote to every portion',1,'ruskie',29],['Babcine Smaki','Nowe pierogi z gęsiną za 36 zł','New goose pierogi for 36 zł',2,'meat',33]],
 book:{13:12,14:10,18:18,19:14},crm:[940,405]},
{id:'forno',n:'Forno Podgórze',s:'Podgórze',kind:L('Pizza z pieca','Oven pizza'),k:1.08,aov:[54,66],grow:.01,wk:[1.15,.8,.88,.92,1,1.5,1.45],hw:H_EVE,cooks:[2,3,3,2,1,2,3,3,3,3,2],
 menu:[['marg','Margherita','Margherita',32,8.9,.22,-.02],['pepp','Pepperoni','Pepperoni',39,13.5,.24,-.04],['funghi','Funghi','Funghi',37,11.5,.12,-.05],['cheese4','Cztery sery','Four cheeses',41,19.6,.11,-.01],['prosc','Prosciutto','Prosciutto',44,20.4,.12,.02],['foc','Focaccia','Focaccia',18,4,.06,.03],['tira','Tiramisu','Tiramisu',21,7,.06,.06],['garlic','Sos czosnkowy','Garlic dip',5,1,.03,0],['lemo','Lemoniada','Lemonade',12,2.2,.04,-.08]],
 sup:[{n:L('Nabiał Italia','Italia Dairy'),no:7710,l:[['Mozzarella','Mozzarella','kg',55,29,33,2],['Parmezan','Parmesan','kg',6,78,78,-1]]},{n:L('Wędliny Sapori','Sapori Meats'),no:466,l:[['Pepperoni','Pepperoni','kg',14,46,46,-1],['Prosciutto','Prosciutto','kg',8,92,96,1]]},{n:L('Warzywa Plon','Plon Vegetables'),no:329,l:[['Pomidory pelati','Peeled tomatoes','puszka',80,7.4,7.4,-1]]}],
 rate:{uber:4.6,glovo:4.9,bolt:4.6,wolt:4.7,pyszne:4.7},topics:{glovo:[12,4,2,1,4],google:[8,3,1,1,3]},
 rev:[['google',2,1,'cold','Pizza dotarła zimna, a sosu w ogóle nie było w torbie.','The pizza arrived cold and there was no dip in the bag.',0],['glovo',2,3,'cold','Pizza zimna, ser zastygł. Szkoda, bo kiedyś było super.','Cold pizza, the cheese had set. A pity, it used to be great.',0],['glovo',1,4,'late','W piątek czekałem półtorej godziny.','I waited an hour and a half on Friday.',0],['glovo',2,4,'cold','Smaczna, ale letnia. Kurier mówił, że długo stała.','Tasty but lukewarm. The courier said it had been standing for a while.',0],['google',5,5,'praise','Na miejscu genialna. Ciasto idealne.','Brilliant when you eat in. Perfect dough.',1],['wolt',4,6,'praise','Pepperoni bardzo dobra, polecam.','Very good pepperoni, I recommend it.',0]],
 comp:[['Pizzeria Kalwaryjska','Druga pizza za pół ceny we wtorki','Second pizza half price on Tuesdays',0,'marg',30],['Trattoria Most','Podniosła ceny pizzy o 3 zł','Raised pizza prices by 3 zł',6,'pepp',43]],
 book:{18:22,19:34,20:20,21:6},crm:[1420,520]},
{id:'ramen',n:'Ramen Zabłocie',s:'Zabłocie',kind:L('Kuchnia japońska','Japanese kitchen'),k:.72,aov:[52,64],grow:.05,wk:[1.15,.88,.95,1,1.02,1.25,1.3],hw:H_EVE,cooks:[1,2,2,1,1,1,2,3,3,2,1],
 menu:[['shoyu','Shoyu ramen','Shoyu ramen',42,13,.25,.05],['tonk','Tonkotsu ramen','Tonkotsu ramen',46,17.9,.24,.08],['miso','Miso wege','Veggie miso',41,11,.14,.1],['gyoza','Gyoza','Gyoza',24,7,.13,.03],['kara','Karaage','Karaage',27,9.5,.09,.01],['don','Donburi','Donburi',38,14,.08,-.06],['eda','Edamame','Edamame',16,4.5,.03,0],['mochi','Mochi','Mochi',18,8.6,.02,-.35],['tea','Herbata sencha','Sencha tea',10,1,.02,.04]],
 sup:[{n:L('Makarony Udon','Udon Noodles'),no:905,l:[['Makaron ramen','Ramen noodles','kg',70,14,14,-1]]},{n:L('Masarnia Dąb','Dąb Butchers'),no:866,l:[['Boczek','Pork belly','kg',28,31,33,0]]},{n:L('Import Kaito','Kaito Imports'),no:134,l:[['Pasta miso','Miso paste','kg',8,38,38,-1],['Nori','Nori','op.',12,24,24,-1]]}],
 rate:{uber:4.7,glovo:4.8,bolt:4.7,wolt:4.9,pyszne:4.7},topics:{glovo:[6,0,0,1,5],google:[9,0,1,0,8]},
 rev:[['google',5,1,'praise','Bulion gotowany jak trzeba. Wrócimy.','A proper slow-cooked broth. We will be back.',1],['uber',1,2,'late','Zamówienie anulowane po 20 minutach bez wyjaśnienia.','Order cancelled after 20 minutes with no explanation.',0],['wolt',5,3,'praise','Makaron osobno, nic się nie rozmoczyło. Brawo.','Noodles packed separately, nothing went soggy. Well done.',0],['google',3,5,'missing','Zabrakło jajka w tonkotsu.','The egg was missing from my tonkotsu.',0],['glovo',5,6,'praise','Gyoza chrupiące nawet w dowozie.','Crispy gyoza even on delivery.',1]],
 comp:[['Noodle Bar Lipowa','Lunch z ramenem tańszy o 5 zł','Ramen lunch cheaper by 5 zł',1,'shoyu',37],['Tokyo Corner','Wyprzedane tonkotsu od piątku','Tonkotsu sold out since Friday',2,'tonk',48]],
 book:{18:10,19:18,20:14},crm:[610,198]},
{id:'miska',n:'Miska Krowodrza',s:'Krowodrza',kind:L('Bowle i sałatki','Bowls and salads'),k:.62,aov:[42,52],grow:.22,wk:[.7,1.1,1.12,1.1,1.1,1.05,.75],hw:H_DAY,cooks:[2,3,3,2,1,1,1,1,1,1,1],
 menu:[['falaf','Miska z falafelem','Falafel bowl',34,9.8,.24,.14],['chick','Miska z kurczakiem','Chicken bowl',37,13,.22,.1],['poke','Poke z łososiem','Salmon poke',42,21.8,.20,.16],['tofu','Miska z tofu','Tofu bowl',35,11,.12,.08],['humm','Hummus z pitą','Hummus and pita',22,5.5,.08,.04],['lent','Zupa z soczewicy','Lentil soup',17,3.5,.06,.2],['smoo','Smoothie','Smoothie',18,6,.04,-.12],['juice','Sok wyciskany','Fresh juice',15,6.2,.04,.02]],
 sup:[{n:L('Ryby Fiord','Fiord Fish'),no:3390,l:[['Łosoś','Salmon','kg',22,79,88,1]]},{n:L('Warzywa Plon','Plon Vegetables'),no:340,l:[['Awokado','Avocado','szt.',160,4.2,3.8,1],['Ciecierzyca','Chickpeas','kg',25,9,9,-1]]}],
 rate:{uber:4.8,glovo:4.8,bolt:4.8,wolt:4.9,pyszne:4.8},topics:{glovo:[7,0,1,0,6],google:[6,0,0,0,6]},
 rev:[['google',5,1,'praise','Świeże, sycące i ładnie podane.','Fresh, filling and nicely served.',1],['wolt',5,2,'praise','Mój stały lunch do biura.','My regular office lunch.',0],['glovo',3,3,'missing','Zapomnieliście o dressingu.','You forgot the dressing.',0],['uber',5,4,'praise','Poke z łososiem najlepsze w okolicy.','Best salmon poke in the area.',0]],
 comp:[['Green Point','Nowa miska z indykiem za 35 zł','New turkey bowl for 35 zł',2,'chick',35],['Salad Lab','Zamknięte w weekendy do marca','Closed at weekends until March',4,'falaf',36]],
 book:{12:10,13:12},crm:[720,356]}
];
const rest=id=>R.find(r=>r.id==id);
const TOP=['cold','missing','late','praise'],TOPN={cold:L('Zimne dania','Cold food'),missing:L('Brak dodatków','Missing items'),late:L('Długie czekanie','Long waits'),praise:L('Pochwały','Praise')};
const SRC={...Object.fromEntries(APPS.map(c=>[c,CH[c].n])),google:'Google Maps'};
// what the platform took beyond the contract
const DISC={ramen:{uber:{pct:.03,t:L('Prowizja 33% zamiast 30% z umowy','33% commission instead of the 30% in the contract')}},forno:{glovo:{amt:214,t:L('Trzy zwroty bez numerów zamówień','Three refunds with no order numbers')}},bistro:{wolt:{amt:96,t:L('Promocja potrącona dwa razy','Promotion deducted twice')}}};
// id, restaurant, channel, name, spend, orders, revenue, discounts, running
const CAMP=[
 ['c1','bistro','Meta Ads',L('Burger po pracy','After-work burger'),620,48,2976,240,1],['c2','bistro','SMS',L('Wtorkowy lunch, 15 grudnia','Tuesday lunch, 15 December'),41,21,1302,252,0],
 ['c3','pierogi','Google Ads',L('Pierogi na Kazimierzu','Pierogi in Kazimierz'),480,61,2928,0,1],['c4','pierogi','E-mail',L('Zestaw świąteczny','Christmas set'),30,44,2640,220,1],
 ['c5','forno','TikTok Ads',L('Pizza w piątek','Friday pizza'),900,19,1254,190,1],['c6','forno','E-mail',L('Druga pizza −30%','Second pizza −30%'),30,24,1584,310,0],
 ['c7','ramen','Meta Ads',L('Ramen na mróz','Ramen for cold days'),540,37,2368,0,1],['c8','miska','Meta Ads',L('Lunch do biura','Office lunch'),410,52,2704,130,1],['c9','miska','E-mail',L('Miska tygodnia','Bowl of the week'),25,33,1716,165,1]
].map(([id,r,ch,n,spend,ord,rev,disc,on])=>({id,r,ch,n,spend,ord,rev,disc,on}));

// ---------- history: 60 days x 5 restaurants x 6 channels x 11 hours, seeded so it never changes ----------
const rnd=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(),16777619);h^=h>>>13;h=Math.imul(h,1540483477);h^=h>>>15;return (h>>>0)/4294967296};
const dayOf=d=>new Date(2026,11,22+d);
const TREND={forno:{glovo:-.19},pierogi:{pyszne:.12},miska:{wolt:.1}}; // last seven days
const slot=(r,wd,h)=>r.id=='bistro'&&wd==2&&(h==14||h==15)?.55:1;
const base=(r,c,wd,i)=>DAILY[c]*r.k*r.wk[wd]*r.hw[i]*slot(r,wd,HRS[i]);
function hourly(r,d,c,i){
  const wd=dayOf(d).getDay();
  let v=base(r,c,wd,i)*(1+r.grow*d/30)*(.93+.14*rnd(r.id+c+d))*(.87+.26*rnd('w'+r.id+d));
  if(d>=-7)v*=1+(TREND[r.id]?.[c]||0);
  if(d==-1&&r.id=='bistro'&&c!='pos'&&HRS[i]>=18)v*=.5; // buns ran out last night
  return v;
}
const DAY={};
for(const r of R)for(let d=-60;d<0;d++)for(const c of ALL){
  let s=0;for(let i=0;i<11;i++)s+=hourly(r,d,c,i);
  const o=Math.round(s);DAY[r.id+d+c]={o,v:Math.round(o*r.aov[c=='pos'?0:1]*(.97+.06*rnd('v'+r.id+c+d)))};
}
const RS=x=>x=='all'?R:[rest(x)];
function agg(x,a,b,chs=ALL){let v=0,o=0;for(const r of RS(x))for(let d=a;d<=b;d++)for(const c of chs){const e=DAY[r.id+d+c];v+=e.v;o+=e.o}return {v,o}}
const pct=(a,b)=>b?Math.round((a/b-1)*100)||0:0;
const span=p=>p==30?[-30,-1,-60,-31]:[-7,-1,-14,-8];
function dishes(r,p){
  const [a,b,c,d]=span(p),now=agg(r.id,a,b).v,was=agg(r.id,c,d).v,W=r.menu.reduce((s,m)=>s+m[5]*(1+m[6]),0),W0=r.menu.reduce((s,m)=>s+m[5],0);
  return r.menu.map(m=>{const v=now*m[5]*(1+m[6])/W,v0=was*m[5]/W0;return {id:m[0],n:L(m[1],m[2]),price:m[3],cost:m[4],v,u:Math.round(v/m[3]),ch:pct(v,v0),mg:Math.round((1-m[4]/m[3])*100),profit:v*(1-m[4]/m[3])}});
}
const heat=(x,p)=>{ // average orders per hour for each weekday
  const [a,b]=p==30?[-28,-1]:[-7,-1],g=Array.from({length:7},()=>Array(11).fill(0)),n=(b-a+1)/7;
  for(const r of RS(x))for(let d=a;d<=b;d++){const w=dayOf(d).getDay();for(let i=0;i<11;i++)for(const c of ALL)g[w][i]+=hourly(r,d,c,i)/n}
  return g;
};
const load=(r,wd)=>HRS.map((h,i)=>{ // orders per cook and the preparation time that follows from it
  const o=ALL.reduce((s,c)=>s+base(r,c,wd,i),0),k=r.cooks[i]+(S?.extra?.[r.id+wd+h]||0),q=o/k;
  return {h,o:Math.round(o),k,q,min:Math.round(12+Math.max(0,q-10)*2.1)};
});
function settle(r,c){ // week 14-20 December
  const g=agg(r.id,-8,-2,[c]).v,fee=g*FEE[c],cor=Math.round(g*.008*rnd('k'+r.id+c)),x=DISC[r.id]?.[c],dif=x?x.amt||Math.round(g*x.pct):0;
  return {g,fee,cor,dif,t:x?.t,pay:g-fee-cor-dif};
}
const invoices=r=>r.sup.flatMap((s,j)=>[0,1,2,3].map(w=>{
  const lines=s.l.map(l=>({n:L(l[0],l[1]),u:l[2],q:l[3],p:l[6]>=w&&l[6]>=0?l[5]:l[4],was:l[6]==w?l[4]:null}));
  return {r:r.id,j,w,no:'FV/'+(s.no-w*(7+j*3)),sup:s.n,d:-w*7-(j?j*2-1:0),lines,total:lines.reduce((a,l)=>a+l.q*l.p,0)};
})).sort((a,b)=>b.d-a.d);
const PL=(n,a,b,c)=>n==1?a:n%10>1&&n%10<5&&(n%100<12||n%100>14)?b:c,ZAM=n=>n+' '+PL(n,'zamówienie','zamówienia','zamówień');
const rises=x=>RS(x).flatMap(r=>r.sup.flatMap((s,j)=>s.l.filter(l=>l[6]>=0&&l[5]>l[4]&&(r.id!='bistro'||j||S.done.fv)).map(l=>({r:r.id,j,sup:s.n,n:L(l[0],l[1]),u:l[2],q:l[3],a:l[4],b:l[5],w:l[6],month:Math.round(l[3]*(l[5]-l[4])*4),up:pct(l[5],l[4])})))).sort((a,b)=>b.month-a.month);
const campRes=c=>{const m=rest(c.r).menu,mg=m.reduce((s,i)=>s+i[5]*(1-i[4]/i[3]),0)/m.reduce((s,i)=>s+i[5],0);return {cpo:c.spend/c.ord,net:c.rev*mg-c.disc-c.spend}};
