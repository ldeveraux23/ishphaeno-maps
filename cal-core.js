// Calendar and clock math for every culture in the almanac. No page code here; cal-ui.js draws it.
// Base: real elapsed time. Every realm's first day starts at midnight, New York winter time (05:00 UTC).
// Rules and sources: realms-calendars.html and earth-calendar.html. Change a rule there first, then here.
(function(root){
'use strict';
var H=3600000,D=24*H,NY=5*H;
function utc(y,m,d){var t=new Date(0);t.setUTCFullYear(y,m-1,d);return t.getTime()}   // y is astronomical: 1 BCE = 0
function isLeap(y){return y%4===0&&(y%100!==0||y%400===0)}
function mod(a,n){return((a%n)+n)%n}
function jdToMs(jd){return(jd-2440587.5)*D}

/* ---------- time zones ---------- */
var fmts={};
function offsetAt(zone,ms){
 if(ms<utc(1900,1,1))ms=utc(2001,1,15);               // before clocks were standardised, use the zone's winter time
 var f=fmts[zone]||(fmts[zone]=new Intl.DateTimeFormat('en-US',{timeZone:zone,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'}));
 var o={};f.formatToParts(new Date(ms)).forEach(function(p){o[p.type]=+p.value});
 return Date.UTC(o.year,o.month-1,o.day,o.hour,o.minute,o.second)-Math.floor(ms/1000)*1000}
function wall(ms,zone){var t=new Date(ms+offsetAt(zone,ms));
 return{y:t.getUTCFullYear(),m:t.getUTCMonth()+1,d:t.getUTCDate(),h:t.getUTCHours(),mi:t.getUTCMinutes(),s:t.getUTCSeconds(),wd:t.getUTCDay()}}
function fromWall(w,zone){var t=utc(w.y,w.m,w.d)+(w.h||0)*H+(w.mi||0)*60000+(w.s||0)*1000,g=t-offsetAt(zone,t);return t-offsetAt(zone,g)}

/* ---------- Nọk ---------- */
var NOK_M=['‘Anpémọnai','Zíngámọnai','Yémòmọnai','‘Omímọnai','Čibíkumọnai','Lòbárạdímọnai','Mbòmọnai','Nèbémọnai','Khósúmọnai','Wòtómọnai','Rábímọnai','Kwọnákhạmọnai','Khèmọnai'];
var NOK_W=['‘Ègúdíma','Khósúdíma','‘Ògùdíma','Hóshédíma','Háshùdíma','‘Úbètídíma'];
var NOK_S=[['Wákíkèpèn','Pathkeeper'],['‘Ikhukikòbí','Fireshed'],['Nògbàtízójàn','Rootbearer'],['Hírètámín','Stormscribe'],['Mèmògùkín','Skyshaper'],['Rádíkaní','Solheart'],['Zhíwanògbàtí','Ghostroot'],['Nèbémí','Veilborn'],['Kwoirádíkhùtạra','Eclipseguard'],['Móhónikómbụn','Stoneweaver'],['Nímusákhéyí','Nightglow'],['Kaníshạng’shạng','Heartforged'],['Daimùtèzun','The Dreamwalker']];
var NOK_F=[[1,10,10,'Báweijạnémís','Day of promise, discipline and resolutions'],[2,1,1,'Khùmäyítánéka','Balance of the Moon, the spring equinox festival'],[2,5,5,'Mùtùmímís','Children’s Day'],[3,1,1,'Wòmíbùsù','Rising Waters, the start of the flooding season'],[3,27,27,'Shëdítátíkamís','Kindness and Service Day'],[4,10,10,'Thímùjạnùmís','Founders’ Day'],[5,1,1,'Wòmíseiró','Waters’ Rest, when the flooding ends'],[5,20,20,'Zhawézónímís','The Death and Life Festival'],[5,30,30,'Rạdíkhèti','The Longest Light, the summer solstice festival'],[6,14,14,'Rạdí‘ówáné','The Sun Festival'],[7,30,30,'‘Égékhèm’ärạmís','Sacred Eternal Mother Day'],[8,1,1,'Kwómüyí','First cold'],[9,1,1,'Naudùyítánéka','Balance of the Dark, the autumn equinox festival'],[9,16,18,'Fómíka’ówáné','The Harvest Festival'],[9,30,30,'Khùmówáné','The Moon Festival'],[10,10,16,'Tikhètùbẹsé','The Great Shifting, a week of closeness to animal spirits'],[11,15,15,'Bízháwạmís','Love and Family Day'],[11,30,30,'Khùmikhèti','The Longest Night, the winter solstice festival'],[12,1,1,'Rïkhákhètímís','The Grand Rebirth, when many acolytes are initiated'],[13,1,1,'Khèmärạmís','Sacred Eternal Day'],[13,2,2,'Zhèmídíyèkhèm','Sacred Day of Wisdom and Sharing'],[13,3,3,'Wạkùnézóníkhèm','Sacred Day of Life’s Eternal Cycle'],[13,4,4,'Shëraikhèm','Strength of the Sacred, for warriors and war games'],[13,5,5,'Kwínòfùmakhèm','Sacred Memory of Ancestors'],[13,6,6,'Kòbíkhèm','Sacred Release Day, in leap years only']];
// School calendar, primary to secondary: [from month, day, to month, day, id, name, meaning, kind]. kind: 1 term, 0 break.
// Breaks come first so they win over the term they sit in. The closing break runs 17 days, over Khèmọnai and into the new year.
var NOK_K=[[1,1,1,6,'','Kaiméshònítisei','the closing break, until the new school year opens',0],[2,1,2,6,'k2','Kwóbémémánèkh’tisei','the first mid-term break',0],[4,9,4,11,'k3','Founders’ Day break','three days for Thímùjạnùmís',0],[5,14,5,21,'k4','Zhawézónímís break','eight days to prepare and celebrate',0],[6,13,6,16,'k5','Sun Festival break','four days for Rạdí‘ówáné',0],[6,17,6,24,'k5b','Summer break','eight free days between the Sun Festival and the summer term',0],[6,25,7,30,'k6','Büyémánèkh','the summer term, for camps, capstones and apprenticeships',1],[9,1,9,6,'k8','Kwíbémémánèkh’tisei','the second mid-term break',0],[9,16,9,18,'k9','Harvest Festival break','three days for Fómíka’ówáné',0],[9,29,10,1,'k10','Moon Festival break','three days for Khùmówáné',0],[10,10,10,16,'k11','Tikhètùbẹsé break','a week for the Great Shifting',0],[12,1,12,6,'k12','Grand Rebirth break','a week for Rïkhákhètímís',0],[12,25,13,6,'k13','Kaiméshònítisei','the closing break between school years',0],[1,7,6,12,'k1','Kwómánèkh','the first main term',1],[8,1,12,24,'k7','Kwímánèkh','the last main term',1]];
// Name days: [month, day, name, meaning]. Who each day honours is private and stays out of this file.
var NOK_N=[[1, 9, "Gùkítaidíyí", "Meaning “Guiding Light”"],
 [1, 20, "Fábúrí", "The Nọk form of Fabrice"],
 [2, 12, "‘Éfạbíyá", "Meaning “Rare Beauty”"],
 [2, 20, "Zhépéma", "Meaning “Wise Advisor”"],
 [2, 25, "Yü'èn", "The Nọk form of Euan"],
 [3, 5, "Mwétím", "Meaning “Glory”"],
 [3, 15, "Yírímá", "Meaning “Shining Flower”"],
 [3, 25, "Dámoyí", "Meaning “Precious Warrior”"],
 [5, 10, "Rayómètù", "Meaning “Noble Child”"],
 [5, 14, "Rayómá", "Meaning “Noble Spirit”"],
 [6, 3, "Kùnóyíro", "Meaning “Brave as a Lion”"],
 [8, 12, "Nákhai", "Name day"],
 [9, 8, "Shirákhai", "Meaning “Enduring Shadow”"],
 [9, 15, "Kimányí", "The Nọk form of Kymani"],
 [11, 7, "Wófeimùn", "Meaning “Free Person”"],
 [11, 8, "Yírímu", "Meaning “Bright Night”"],
 [11, 23, "‘Ádọné", "The Nọk form of Adonis"],
 [12, 5, "Münòyí", "Meaning “Holy Warrior”"]];
function nokSchool(m,d){var n=m*100+d,k=NOK_K.filter(function(x){return n>=x[0]*100+x[1]&&n<=x[2]*100+x[3]})[0];
 return{id:k[4],name:k[5],mean:k[6],brk:!k[7],first:n===k[0]*100+k[1]&&!!k[4],main:k[4]==='k1'||k[4]==='k7'}}
function nokStart(y){return utc(y,2,isLeap(y)?5:4)}      // the year that opens in Gregorian February of y
function nokOf(y,m,d){var t=utc(y,m,d),s=t>=nokStart(y)?y:y-1,n=Math.round((t-nokStart(s))/D);return{g:s,m:Math.floor(n/30)+1,d:n%30+1}}
function nokGreg(g,m,d){return nokStart(g)+((m-1)*30+d-1)*D}
function nokYear(g){return g>=-378?(g+379)+' Shòní':(-378-g-1)+' Kishòní'}
function nokEv(m,d,names){
 var e=NOK_F.filter(function(f){return f[0]===m&&d>=f[1]&&d<=f[2]}).map(function(f){return{id:f[3],name:f[3],mean:f[4],first:d===f[1]}});
 (names||[]).forEach(function(n){if(n[0]===m&&n[1]===d)e.push({id:n[2],name:n[2],mean:n[3],first:true,nameday:true})});return e}
var nok={id:'nok',name:'Nọk',where:'Earth',cols:6,names:NOK_N,
 at:function(ms,zone){
  var w=wall(ms,zone),n=nokOf(w.y,w.m,w.d),sac=n.m===13,part=w.h<5?['nímu','night']:w.h<12?['yènu','morning']:w.h<17?['kwíbiyènu','afternoon']:w.h<21?['kwóbinímu','evening']:['nímu','night'];
  var sc=nokSchool(n.m,n.d),sl=sc.name+', '+sc.mean+(sc.main&&(n.d-1)%6===5?'. No classes on the last day of the week':'');
  var f=sac?NOK_F.filter(function(x){return x[0]===13&&x[1]===n.d})[0]:null;
  return{title:NOK_M[n.m-1]+' '+n.d,year:nokYear(n.g),
   lines:[['Day of the week',sac?f[3]+', outside the six-day week':NOK_W[(n.d-1)%6]+', day '+((n.d-1)%6+1)+' of 6'],['Birth sign',NOK_S[n.m-1][0]+', '+NOK_S[n.m-1][1]],['School',sl]],
   ev:nokEv(n.m,n.d,nok.names),
   clock:{pos:(w.h+w.mi/60+w.s/3600)/24,n:24,major:6,big:pad(w.h)+':'+pad(w.mi)+':'+pad(w.s),sub:part[0]+' ('+part[1]+')',
    words:w.h+' tibüng (hour) · '+w.mi+' tibümètu (minute) · '+w.s+' tibübümètu (second)',
    band:function(i){return i<5||i>=21?'#2c2f5e':i<7||i>=18?'#c97b4a':'#efc55c'}}}},
 block:function(ms,zone){
  var w=wall(ms,zone),n=nokOf(w.y,w.m,w.d),len=n.m===13?(isLeap(n.g+1)?6:5):30,c=[];
  for(var d=1;d<=len;d++){var g=new Date(nokGreg(n.g,n.m,d)),a={y:g.getUTCFullYear(),m:g.getUTCMonth()+1,d:g.getUTCDate(),h:w.h,mi:w.mi,s:w.s};
   c.push({n:d,ms:fromWall(a,zone),on:d===n.d,ev:nokEv(n.m,d,nok.names),sch:nokSchool(n.m,d)})}
  return{title:NOK_M[n.m-1]+', '+nokYear(n.g),heads:n.m===13?null:NOK_W,cells:c}},
 finds:NOK_F.map(function(f){return[f[3],f[3]+': '+f[4]]}),
 schools:NOK_K.filter(function(k){return k[4]}).map(function(k){return[k[4],k[5]+': '+k[6]]}),
 note:'School dates are for primary to secondary students. They attend five days of the six-day week, which gives about 215 class days a year, and 245 for those doing summer training. Universities keep a longer summer term of eight weeks and open later, in Zíngámọnai.'};
function pad(n){return(n<10?'0':'')+n}

/* ---------- Urhmaiia ---------- */
var URH_M=['Hololekhalehe','Hololekhahati','Sorogidailekha','Hololekhatasikena','Arhulekhalehe','Maitamenilekha','Urhmaitasilekha','Arhulekhatasikena','Amaiurhlekhalehe','Amaiurhlekhahati','Aragidailekha','Amaiurhlekhatasikena','Lorelekha'];
var URH_W=['Urhdai','Arhudai','Loredai','Holodai','Aragidai'];
var URH_N=[['Golenuo','new moon, the dark and quiet'],['Miruarhu','the first sliver, a lookout night'],['Zoruarhu','currents begin to quicken'],['Torinai','steady currents, good for travel'],['Amaisona','coral tending'],['Boruhoze','herd tending and grazing'],['Reiasiru','song and Haulorai performance'],['Maisorogi','bonding and gatherings'],['Kauanaua','remembering ancestors'],['Aragihoura','high energy before the full moon'],['Golearagi','full moon, clearest telepathy'],['Haulore','the first wane, a descent night'],['Zairuona','longing, mate calls'],['Kiruholo','the first chill'],['Nakatori','visits to the bone reef'],['Lorenaia','sentry night'],['Zoruhau','deep storm, stay in'],['Soamiru','hunting by lure-light'],['Amaitoma','the stilling before the short day'],['Tomadai','the short, held-breath day']];
var URH_S=[['Holozakha','Winter storm'],['Arhuzakha','Upwelling'],['Amaiurhzakha','Oceanic, the calm and lean season']];
function moon(k){var T=k/1236.85;return jdToMs(2451550.09766+29.530588861*k+0.00015437*T*T)}     // mean new moon
function moonAtOrAfter(ms){var k=Math.round((ms/D+2440587.5-2451550.09766)/29.530588861)-2;while(moon(k)<ms)k++;return k}
function urhOpen(y){return moonAtOrAfter(utc(y,12,26)-(2026-y)/71.6*D)}  // first new moon once Antares is back at dawn; the star slips one day in 71.6 years
function urhOf(ms){
 var k=moonAtOrAfter(ms);if(moon(k)>ms)k--;
 var y=new Date(ms).getUTCFullYear()+1;while(urhOpen(y)>k)y--;
 var s=urhOpen(y),n=y+951,d=Math.min(19,Math.floor((ms-moon(k))/(36*H)));
 return{n:n,k:k,m:k-s+1,d:d+1,months:urhOpen(y+1)-s,into:ms-moon(k)-d*36*H,start:moon(k)}}
function urhYear(n){return n>0?'Year '+n.toLocaleString('en-US'):(1-n).toLocaleString('en-US')+(n===0?' year':' years')+' before the count'}   // year 1 opens late in 951 BCE, after the Great Flood
function urhEv(u,d){var e=[];
 if(u.m===1&&d===1)e.push({id:'open',name:'The year opens',mean:'The first new moon after Antares returns to the dawn',first:true});
 if(u.m===12&&d===20)e.push({id:'watch',name:'Zorumirunaia',mean:'The watch of Antares'+(u.months===13?'. No star this time, so a leap month follows':''),first:true});
 if(u.m===13&&d===1)e.push({id:'leap',name:'Lorelekha begins',mean:'The leap month, added when the star is not seen',first:true});
 if(u.m===8||u.m===9)e.push({id:'arhu',name:'Arhuzele',mean:'The Upwelling Renewal Festival',first:u.m===8&&d===1});return e}
var urh={id:'urh',name:'Urhmauuri',where:'Urhmaiia',cols:5,
 at:function(ms){
  var u=urhOf(ms),o=u.into/(1.5*H),O=Math.floor(o),j=(o-O)*28,J=Math.floor(j),K=Math.floor((j-J)*28),wa=Math.floor(O/6),se=u.m===13?URH_S[0]:URH_S[Math.floor((u.m-1)/4)];
  return{title:URH_M[u.m-1]+' '+u.d,year:urhYear(u.n)+', month '+u.m+' of '+u.months,
   lines:[['Weekday',URH_W[(u.d-1)%5]+', day '+((u.d-1)%5+1)+' of 5'],['Night name',URH_N[u.d-1][0]+', '+URH_N[u.d-1][1]],['Season',u.m===13?'Between years, in the leap month':se[0]+', '+se[1]]],
   ev:urhEv(u,u.d),
   clock:{pos:o/24,n:24,major:6,big:'Orhdu '+(O+1),sub:(wa<3?'Orhduilun, night '+(wa+1)+' watch':'Orhduaragi, the day watch'),words:'Jorhdu '+J+' of 28 · Kirhdu '+K+' of 28'+(u.d===20?' · a short day of about 16½ Orhdusha':''),
    band:function(i){return i<6?'#16324f':i<12?'#0e2338':i<18?'#1d4a66':'#4fb3bf'}}}},
 block:function(ms){var u=urhOf(ms),c=[];for(var d=1;d<=20;d++)c.push({n:d,ms:u.start+(d-1)*36*H,on:d===u.d,sub:URH_N[d-1][0],ev:urhEv(u,d)});
  return{title:URH_M[u.m-1]+', '+urhYear(u.n).replace(/^Y/,'y'),heads:URH_W,cells:c}},
 finds:[['open','The year opens'],['arhu','Arhuzele: the Upwelling Renewal Festival'],['watch','Zorumirunaia: the watch of Antares'],['leap','Lorelekha: the next leap month']],
 note:'Every region also keeps its own local holidays, set by what happens in its own waters: a plant or plankton bloom, fish spawning and birthing seasons, a whale migration passing through. Holonaizele and Amaiurhzele belong to the winter storm and oceanic seasons, but their exact days are not set.'};

/* ---------- Ishphaeno ---------- */
var ISH0=utc(-999,1,1)+NY,IW=16*D;
var ISH_S=[['Xathruq','Ruxathos','deep crimson','#9c1c2e',13,15,'War, heat and activity'],['Veluphe','Pheluvorath','sulfur yellow-gold','#d8a928',11,13,'Trade, harvest and abundance'],['Seluphera','Phereluthosel','pale silver-white','#c9ced8',6,8,'Rest, negotiation and contracts'],['Zeluth','Voragelu','toxic green','#5da832',4,6,'Growth, transformation and dangerous magic'],['Xaelshe','Xaelmavorath','violet-black','#3b2159',13,15,'Death rites, mourning and remembrance'],['Qoruvrak','Qoruvrath','cobalt blue','#1f4fc4',2,5,'Earthquakes, eruptions, surges and higher chaos']];
var ISH_Q=[['Warm amber','#e09a3c'],['Soft white','#eee8dc'],['Cool blue','#5b93d6'],['Deep violet','#5a3391']];
// Eight months of four weeks. They repeat forever from the Arrival and take no notice of the seasons or the year.
var ISH_M=[['Noxarath', 'the month of the name'], ['Baelorath', 'the month of the bargain'], ['Tobaqarath', 'the month of the pact'], ['Qoshemrath', 'the month of the seal'], ['Kuvanrath', 'the month of keeping the vow'], ['Gaedimrath', 'the month of debt'], ['Phiqarath', 'the month of payment'], ['Thumarath', 'the month of peace']];
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// The season wheel: each year spins a length for each season inside its canon range, and about 15 years in 100 swap two neighbours.
// The spin is seeded by the year number, so every visitor always sees the same history.
function ishYear(n){
 var r=rng(Math.imul(n,2654435761)),o=[0,1,2,3,4,5],s;
 if(r()<0.15){var i=Math.floor(r()*5),t=o[i];o[i]=o[i+1];o[i+1]=t}
 s=o.map(function(x){var a=ISH_S[x];return{s:x,w:a[4]+Math.floor(r()*(a[5]-a[4]+1))}});
 if(n===1)s.unshift({s:5,w:2,arrival:true});return s}
var ishStarts=[0];          // ishStarts[n-1] = week on which year n starts
function ishStart(n){while(ishStarts.length<n){var l=ishStarts.length;ishStarts.push(ishStarts[l-1]+ishYear(l).reduce(function(a,b){return a+b.w},0))}return ishStarts[n-1]}
function ishOf(ms){
 if(ms<ISH0)return null;
 var day=Math.floor((ms-ISH0)/(2*D)),wk=Math.floor(day/8),n=Math.max(1,Math.floor(wk/64));while(ishStart(n+1)<=wk)n++;
 var y=ishYear(n),a=ishStart(n),i=0;while(a+y[i].w<=wk){a+=y[i].w;i++}
 return{day:day,mo:Math.floor(day/32)%8,md:day%32+1,n:n,i:i,se:y[i],s:ISH_S[y[i].s],w:wk-a+1,wd:day%8+1,yw:wk-ishStart(n)+1,into:(ms-ISH0)%(2*D),start:ISH0+a*IW,year:y}}
function ishEv(u,w,d){return w===1&&d===1?[{id:'s'+u.se.s,name:u.se.arrival?'The Arrival':u.s[0]+' begins',mean:u.se.arrival?'A brief Qoruvrak, stirred up in part by the fallen’s own coming':'The sky turns '+u.s[2],first:true}]:[]}
var ish={id:'ish',name:'Ishphaeno',where:'Ishphaeno',cols:8,
 at:function(ms){
  var u=ishOf(ms);if(!u)return{none:'Ishphaeno has not been made yet. Its count begins in 1000 BCE, when the Krang Uthjook ends and the fallen arrive.'};
  var p=u.into/(6*H),P=Math.floor(p),q=Math.floor(P/2),mi=(p-P)*100,inq=(p-q*2)*100,
   st=inq<100?'steady, completely still':inq<175?'pulsing slowly':inq<195?'pulsing faster':'at peak tempo, about to change';
  return{title:ISH_M[u.mo][0]+' '+u.md+', in '+u.s[0],year:'Year '+u.n.toLocaleString('en-US'),
   lines:[['Month',ISH_M[u.mo][0]+', '+ISH_M[u.mo][1]+', '+(u.mo+1)+' of 8'],['Day of the week',u.wd+' of 8'],['Season',u.s[0]+' (formally '+u.s[1]+'), '+u.s[2]+' sky, '+u.se.w+' weeks this year. This is week '+u.w],['Character',u.s[6]],['Week of the year',u.yw+' of '+u.year.reduce(function(a,b){return a+b.w},0)]],
   ev:ishEv(u,u.w,u.wd),year_:u.year,cur:u.i,
   clock:{pos:p/8,n:8,major:2,big:'Period '+(P+1),sub:'Xathaeli: '+ISH_Q[q][0].toLowerCase()+', '+st,words:'Minute '+Math.floor(mi)+' of 100',orb:ISH_Q[q][1],pulse:inq<100?0:inq<175?10:inq<195?6.5:4,
    band:function(i){return ISH_Q[Math.floor(i/2)][1]}}}},
 block:function(ms){var u=ishOf(ms);if(!u)return null;var c=[],a=u.day-u.md+1,seen=[],x,d;
  for(d=0;d<32;d++){x=ishOf(ISH0+(a+d)*2*D);var nw=!d||x.w===1&&x.wd===1;if(nw)seen.push(x.s[0]+', year '+x.n.toLocaleString('en-US'));
   c.push({n:d+1,ms:ISH0+(a+d)*2*D,on:d+1===u.md,ev:ishEv(x,x.w,x.wd),sub:!d?x.s[0]:''})}
  return{title:ISH_M[u.mo][0],sub:'In '+seen.join(', then ')+'. One row is one week of eight days.',cells:c,rows:'Week '}},
 finds:ISH_S.map(function(s,i){return['s'+i,s[0]+' begins: '+s[2]]}),
 note:'The months belong to the contract-keepers: eight months of 32 days that repeat forever, so the same month drifts through every season. People give both, such as “Tobaqarath 12, in Xathruq”. The sky sets the seasons and never repeats itself, so each year’s season lengths are spun at random inside the canon ranges, and about 15 years in 100 change the order. The spin is fixed by the year number, so a date always gives the same answer. Dates ahead are only the scholars’ forecast.'};

/* ---------- Aempaera ---------- */
var EQ=[[[1721139.29189,365242.13740,.06134,.00111,-.00071],[1721233.25401,365241.72562,-.05323,.00907,.00025],[1721325.70455,365242.49558,-.11677,-.00297,.00074],[1721414.39987,365242.88257,-.00769,-.00933,-.00006]],
 [[2451623.80984,365242.37404,.05169,-.00411,-.00057],[2451716.56767,365241.62603,.00325,.00888,-.00030],[2451810.21715,365242.01767,-.11575,.00337,.00078],[2451900.05952,365242.74049,-.06223,-.00823,.00032]]];
function turn(y,i){var n=y>=1000,x=n?(y-2000)/1000:y/1000,c=EQ[n?1:0][i];return jdToMs(c[0]+x*(c[1]+x*(c[2]+x*(c[3]+x*c[4]))))}  // solstices and equinoxes (Meeus)
function snap(ms){return Math.floor((ms-NY)/D)*D+NY}     // seasons turn with the week, which is one Earth day
var WAR0=utc(-1199,1,1)+NY;
function aemOf(ms){
 var y=new Date(ms).getUTCFullYear()+1,i=3;while(snap(turn(y,i))>ms){i--;if(i<0){i=3;y--}}
 var s=snap(turn(y,i)),e=i===3?snap(turn(y+1,0)):snap(turn(y,i+1)),n=Math.floor((ms-s)/(4*H));
 return{roma:i%2===0,start:s,end:e,day:n,weeks:Math.round((e-s)/D),into:(ms-s)%(4*H)}}
function aemEv(u,n){return n===0?[{id:u.roma?'r':'h',name:(u.roma?'Romatoru':'Hevatoru')+' begins',mean:u.roma?'The alive season, Jangshe at full capacity':'The rest season, when the stars show longer',first:true}]:[]}
var aem={id:'aem',name:'Aempaera',where:'Aempaera',cols:6,
 at:function(ms){
  var u=aemOf(ms),h=u.into/(10*60000),h0=Math.floor(h),m=(h-h0)*60,m0=Math.floor(m),ph=h<3||h>=21?'full brightness':h<9?'gradual dimming':h<15?'moonlight level, the stars are out':'gradual brightening';
  var era=ms<WAR0?'Before the Krang Uthjook':ms<ISH0?'Year '+(Math.floor((ms-WAR0)*6/(365.25*D))+1)+' of the Krang Uthjook':'Year '+(Math.floor((ms-ISH0)*6/(365.25*D))+1).toLocaleString('en-US')+' since the Krang Uthjook';
  return{title:(u.roma?'Romatoru':'Hevatoru')+', week '+(Math.floor(u.day/6)+1)+', day '+(u.day%6+1),year:era,
   lines:[['Season',u.roma?'Romatoru, the alive season. The orb stays bright.':'Hevatoru, the rest season. The orb dims more often.'],['Day of the season',(u.day+1)+' of '+u.weeks*6],['Torusheva',ph]],
   ev:aemEv(u,u.day),
   clock:{pos:h/24,n:24,major:6,big:pad(h0)+':'+pad(m0)+':'+pad(Math.floor((m-m0)*60)),sub:'Torusheva at '+ph.replace('gradual ','')+(ph.indexOf('gradual')===0?'':''),words:'A whole day passes in 4 Earth hours',orb:lerp((Math.cos(h/24*2*Math.PI)+1)/2),pulse:0,
    band:function(i){return lerp((Math.cos((i+.5)/24*2*Math.PI)+1)/2)}}}},
 block:function(ms){var u=aemOf(ms),f=Math.floor(u.day/48)*48,c=[];for(var n=f;n<Math.min(f+48,u.weeks*6);n++)c.push({n:n%6+1,ms:u.start+n*4*H,on:n===u.day,ev:aemEv(u,n)});
  return{title:u.roma?'Romatoru':'Hevatoru',sub:'One row is one week, which is one Earth day',cells:c,rows:'Week ',row0:f/6}},
 finds:[['r','Romatoru begins: the alive season'],['h','Hevatoru begins: the rest season']],
 note:'Each season lasts as long as an Earth season, about 548 Aempaera days, and turns with our solstices and equinoxes. Two seasons together make three Aempaera years.'};
function lerp(t){var a=[43,52,92],b=[255,226,140];return'rgb('+a.map(function(x,i){return Math.round(x+(b[i]-x)*t)}).join(',')+')'}

/* ---------- Kanna ---------- */
/* Year 1 opens when Kanna has cooled: 463 Kanna years (268 Earth years) after the impact in 3000 BCE. */
var KD=211.45/192*D,KANI=utc(-2999,1,1)+NY,KAN0=KANI+463*192*KD;
var KAN_L={sf:'Stamfaen',rej:'Rejfê',lyn:'Lyndfê',kan:'Kannafê',myl:'Mylzhfã',dor:'Dorrwfø'};
var KAN_M={"sf":{"c":["Zongkèl","Lyndkèl","Sunggakèl","Brenkèl","Emokèl","Mbunakèl","Fjelkèl","Sidkèl"],"g":["Fjungonde","Rotingonde","Hvanegonde","Kelesigonde","Tuvigonde","Balogonde","Mbalagonde","Heleðgonde","Gromgonde","Kyndogonde","Solengonde","Sidgonde"]},"rej":{"c":["Zongkèl","Lindkèl","Sunggakèl","Brenkèl","Emokèl","Bunakèl","Fjelkèl","Sidkèl"],"g":["Fjungonde","Rotingonde","Hvanegonde","Kelesigonde","Tuvigonde","Balogonde","Balagonde","Heledhgonde","Gromgonde","Kinogonde","Solengonde","Sidgonde"]},"lyn":{"c":["Zongkèl","Lynkèl","Sunggakèl","Brenkèl","Emokèl","Mbunakèl","Shelkèl","Sidkèl"],"g":["Shungonde","Rotingonde","Waneghonde","Kelesighonde","Tuvighonde","Mbaloghonde","Mbalaghonde","Heledgonde","Gromgonde","Kyndoghonde","Solengonde","Sidgonde"]},"kan":{"c":["Zongkèl","Lynkèl","Sunggakèl","Brenkèl","Emokèl","Mbunakèl","Shelkèl","Sidkèl"],"g":["Shungonde","Rotingonde","Vanjeghonde","Kelesighonde","Tuvighonde","Mbaloghonde","Mbalaghonde","Heledgonde","Gromgonde","Kyndoghonde","Solengonde","Sidgonde"]},"myl":{"c":["Zrongkèlh","Luundkèlh","Syngghakèlh","Bhrenkèlh","Emokèlh","Mbynakèlh","Felkèlh","Sidkèlh"],"g":["Fyngonde","Roθingonde","Vaneghonde","Kellesighonde","Tyvighonde","Bhalloghonde","Mballaghonde","Ħelleðghonde","Ghomghonde","Kuundoghonde","Sollengonde","Sidghonde"]},"dor":{"c":["Zongkèlf","Lhʊndkèlf","Swnggakèlf","Vhrenkèlf","Emokèlf","Mbwnakèlf","Fjelkèlf","Sidkèlf"],"g":["Fjwngonde","Rotingonde","Hvanegonde","Kelesigonde","Twvigonde","Vhalogonde","Mbalagonde","Heledhgonde","Gromgonde","Kʊndogonde","Solengonde","Sidgonde"]}};
var KAN_C=['returning sun','grove','summer','burning, the fire season','ember','rainstorm','frost','last sun'],KAN_G=['first','root','tree','joy','two, for the twin moons','flame','abundance','gate, for Skandaer','burial, for Grombaer','remembering','peace','last'];
var KAN_S=['First season','Second season','Third season','Fourth season'];
function kanOf(ms){if(ms<KAN0)return null;var n=Math.floor((ms-KAN0)/KD),y=Math.floor(n/192),d=n%192;return{y:y+1,d:d,cm:Math.floor(d/24),cd:d%24+1,gm:Math.floor(d/16),gd:d%16+1,into:(ms-KAN0)-n*KD,start:KAN0+(n-d)*KD}}
function kanEv(d){var e=[];
 if(d===0)e.push({id:'y',name:'The year opens',mean:'The sun calendar and the moon calendar start together',first:true});
 else if(d%48===0)e.push({id:'t',name:'The calendars meet',mean:'Two sun months and three moon months end together at the turn of the season',first:true});
 if(d===72)e.push({id:'f',name:'Brenkèl begins',mean:'The month of the fire season',first:true});return e}
var kan={id:'kan',name:'Kanna',where:'Kanna',cols:6,lang:'sf',langs:KAN_L,
 at:function(ms){
  var u=kanOf(ms),L=KAN_M[kan.lang];if(!u){var b=Math.ceil((KAN0-ms)/(192*KD));b=b.toLocaleString('en-US')+(b===1?' Kanna year':' Kanna years');return{none:ms<KANI?'This is '+b+' before the present count begins. The Vorfae counted their years by the twelve moon months then, and that older count is not mapped yet.':'This falls in Nilar, the Un-years, '+b+' before the count begins. Nobody kept the years between the impact in 3000 BCE and the cooling of the world 268 Earth years later.'}}
  var h=u.into/KD*24,h0=Math.floor(h),m=(h-h0)*48,m0=Math.floor(m);
  return{title:L.c[u.cm]+' '+u.cd,year:'Year '+u.y.toLocaleString('en-US'),
   lines:[['Sun month',L.c[u.cm]+', '+KAN_C[u.cm]+' (month '+(u.cm+1)+' of 8)'],['Sun week','Day '+(u.d%6+1)+' of 6'],['Moon calendar',L.g[u.gm]+' '+u.gd+', '+KAN_G[u.gm]+' (month '+(u.gm+1)+' of 12)'],['Season',KAN_S[Math.floor(u.d/48)]+' of four']],
   ev:kanEv(u.d),
   clock:{pos:h/24,n:24,major:6,big:pad(h0)+':'+pad(m0)+':'+pad(Math.floor((m-m0)*48)),sub:'24 hours of 48 minutes of 48 seconds',words:'One Kanna hour is about 66 Earth minutes',
    band:function(i){return['#5b2340','#a3452f','#e08a3a','#7c2f3a'][Math.floor(i/6)]}}}},
 block:function(ms){var u=kanOf(ms);if(!u)return null;var L=KAN_M[kan.lang],c=[];for(var i=0;i<24;i++){var d=u.cm*24+i;c.push({n:i+1,ms:u.start+d*KD+1,on:i+1===u.cd,sub:d%16===0?L.g[d/16]:'',ev:kanEv(d)})}
  return{title:L.c[u.cm]+', year '+u.y.toLocaleString('en-US'),sub:'Names inside the squares mark the first day of a moon month',cells:c}},
 finds:[['y','The year opens'],['f','Brenkèl: the fire season month'],['t','The sun and moon calendars meet']],
 note:'Civil life follows the sun calendar. The moon calendar is kept as the religious one, out of reverence for the twin moons that nobody has seen since the impact.'};

/* ---------- search ---------- */
function next(cul,id,ms,zone){var t=ms,b,i,guard=0;
 while(guard++<900){b=cul.block(t,zone);if(!b){t=cul.id==='ish'?ISH0:KAN0+1;ms=t-1;continue}
  for(i=0;i<b.cells.length;i++){var c=b.cells[i];if(c.ms>ms&&(c.ev.some(function(e){return e.id===id&&e.first})||c.sch&&c.sch.first&&c.sch.id===id))return c.ms}
  t=step(cul,t,zone,1)}
 return null}
function step(cul,ms,zone,dir){       // first day of the next or previous block
 var b=cul.block(ms,zone);if(!b)return ms;
 var a=b.cells[0].ms,z=b.cells[b.cells.length-1].ms,gap=b.cells[1].ms-a,w;
 if(cul.id==='nok'){w=wall(dir>0?z:a,zone);w.d+=dir;return cul.block(fromWall(w,zone),zone).cells[0].ms}   // keep the same time of day across clock changes
 if(dir>0)return cul.block(z+gap,zone).cells[0].ms;
 var p=cul.block(a-gap/2,zone)||b;return p.cells[0].ms}
// Years that have passed in one culture between two moments, for ages.
function age(cul,a,b,zone){var x,y;
 if(cul.id==='nok'){x=wall(a,zone);y=wall(b,zone);x=nokOf(x.y,x.m,x.d);y=nokOf(y.y,y.m,y.d);return y.g-x.g-(y.m*100+y.d<x.m*100+x.d?1:0)}
 if(cul.id==='urh'){x=urhOf(a);y=urhOf(b);return y.n-x.n-(y.m*100+y.d<x.m*100+x.d?1:0)}
 if(cul.id==='ish'){x=ishOf(a);y=ishOf(b);if(!x||!y)return null;return y.n-x.n-(y.yw*8+y.wd<x.yw*8+x.wd?1:0)}
 if(cul.id==='aem')return Math.floor((b-a)*6/(365.25*D));
 return Math.floor((b-a)/(192*KD))}
var api={age:age,list:[nok,urh,ish,aem,kan],wall:wall,fromWall:fromWall,next:next,step:step,utc:utc,isLeap:isLeap,ISH_S:ISH_S,
 _:{urhOpen:urhOpen,urhOf:urhOf,ishOf:ishOf,ishYear:ishYear,ishStart:ishStart,turn:turn,aemOf:aemOf,kanOf:kanOf,nokOf:nokOf,moon:moon,KAN_M:KAN_M}};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CalCore=api;
})(this);
