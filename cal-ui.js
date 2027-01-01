// Draws the calendar and clock page (realms-calendar-clock.html) from cal-core.js.
(function(){
'use strict';
var C=CalCore,$=function(i){return document.getElementById(i)},NS='http://www.w3.org/2000/svg';
var MON=['January','February','March','April','May','June','July','August','September','October','November','December'],DAY=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
var mine='';try{mine=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
var zones=[['America/New_York','New York (almanac time)'],['America/Chicago','Chicago'],['America/Denver','Denver'],['America/Los_Angeles','Los Angeles'],['UTC','UTC'],['Europe/London','London'],['Europe/Copenhagen','Copenhagen'],['Africa/Douala','Cameroon'],['Africa/Cairo','Cairo'],['Asia/Kolkata','India'],['Asia/Tokyo','Tokyo'],['Australia/Sydney','Sydney']];
if(mine&&!zones.some(function(z){return z[0]===mine}))zones.push([mine,'Your time ('+mine.replace(/_/g,' ')+')']);
var S={ms:Date.now(),zone:zones[0][0],live:true,cul:C.list[0],drawn:''};
if(window.CAL_NAMEDAYS)C.list[0].names=window.CAL_NAMEDAYS;
var STORY=window.CAL_EVENTS||[];   // optional dated events: [year, month, day, last day, date text, text, kind, status]
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function opt(s,v,t){var o=el('option','',t);o.value=v;s.appendChild(o)}
function year(y){return y>0?(y<1000?y+' CE':''+y):(1-y)+' BCE'}
function greg(ms,full){var w=C.wall(ms,S.zone);return(full?DAY[w.wd]+', ':'')+(full?MON[w.m-1]:MON[w.m-1].slice(0,3))+' '+w.d+(full?', '+year(w.y):'')}
function hm(ms){var w=C.wall(ms,S.zone);return(w.h%12||12)+':'+(w.mi<10?'0':'')+w.mi+(w.h<12?' am':' pm')}

zones.forEach(function(z){opt($('zone'),z[0],z[1])});
MON.forEach(function(m,i){opt($('mon'),i+1,m)});
function fields(tick){var w=C.wall(S.ms,S.zone);
 [['mon',w.m],['day',w.d],['yr',w.y>0?w.y:1-w.y],['era',w.y>0?'CE':'BCE'],['tm',('0'+w.h).slice(-2)+':'+('0'+w.mi).slice(-2)]].forEach(function(f){if(!tick||document.activeElement!==$(f[0]))$(f[0]).value=f[1]})}
function read(){
 var y=parseInt($('yr').value,10),d=parseInt($('day').value,10),m=+$('mon').value,t=($('tm').value||'12:00').split(':'),bce=$('era').value==='BCE';
 if(!(y>=1&&y<=9999))return err('Type a year from 1 to 9999.');
 var a=bce?1-y:y,max=m===2?(C.isLeap(a)?29:28):[4,6,9,11].indexOf(m)>=0?30:31;
 if(!(d>=1&&d<=max))return err(MON[m-1]+' '+year(a)+' has '+max+' days.');
 err('');S.live=false;S.ms=C.fromWall({y:a,m:m,d:d,h:+t[0],mi:+t[1]},S.zone);draw(true)}
function err(t){$('err').textContent=t}
function go(ms){var y=C.wall(ms,S.zone).y;if(y>9999||y< -9998)return;S.live=false;S.ms=ms;err('');draw(true)}
['mon','day','yr','era','tm'].forEach(function(i){$(i).addEventListener('change',read)});
$('zone').addEventListener('change',function(){S.zone=this.value;draw(true)});
$('now').addEventListener('click',function(){S.live=true;S.ms=Date.now();err('');draw(true)});
function shift(n){var w=C.wall(S.ms,S.zone);w.d+=n;go(C.fromWall(w,S.zone))}
$('pd').addEventListener('click',function(){shift(-1)});$('nd').addEventListener('click',function(){shift(1)});

/* ---------- dial ---------- */
function mk(t,a){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);return e}
function arc(a,b,r0,r1){function p(t,r){t=t*2*Math.PI-Math.PI/2;return(100+r*Math.cos(t)).toFixed(2)+' '+(100+r*Math.sin(t)).toFixed(2)}
 return'M'+p(a,r1)+'A'+r1+' '+r1+' 0 0 1 '+p(b,r1)+'L'+p(b,r0)+'A'+r0+' '+r0+' 0 0 0 '+p(a,r0)+'Z'}
var hand,orb;
function dial(c){var s=$('dial');s.textContent='';
 for(var i=0;i<c.n;i++)s.appendChild(mk('path',{d:arc(i/c.n,(i+1)/c.n,74,92),fill:c.band(i),stroke:'var(--panel)','stroke-width':1}));
 for(i=0;i<c.n;i+=c.major)s.appendChild(mk('path',{d:arc(i/c.n-.002,i/c.n+.002,70,97),fill:'var(--ink)'}));
 orb=null;if(c.orb){orb=mk('circle',{cx:100,cy:100,r:36,fill:c.orb,stroke:'var(--line)'});s.appendChild(orb)}
 hand=mk('path',{d:'M100 27L92.5 46L100 42L107.5 46Z',fill:'var(--ink)',stroke:'var(--panel)','stroke-width':1.5});s.appendChild(hand)}
function tickDial(c){hand.setAttribute('transform','rotate('+(c.pos*360).toFixed(3)+' 100 100)');
 if(orb){orb.setAttribute('fill',c.orb);orb.style.animation=c.pulse?'calpulse '+c.pulse+'s ease-in-out infinite':'none'}}

/* ---------- cards, details and grid ---------- */
C.list.forEach(function(c){
 var b=el('button','ccard');b.type='button';b.id='card-'+c.id;b.setAttribute('role','tab');b.setAttribute('aria-controls','panel');
 b.appendChild(el('b','',c.name));b.appendChild(el('span','cd'));b.appendChild(el('span','ct'));
 b.addEventListener('click',function(){pick(c)});
 b.addEventListener('keydown',function(e){var k={ArrowRight:1,ArrowLeft:-1}[e.key];if(!k)return;e.preventDefault();var n=C.list[(C.list.indexOf(c)+k+C.list.length)%C.list.length];pick(n);$('card-'+n.id).focus()});
 $('cards').appendChild(b)});
function pick(c){S.cul=c;try{history.replaceState(null,'','#'+c.id)}catch(e){}
 var f=$('find');f.textContent='';opt(f,'','Choose one');[['Festivals and seasons',c.finds],['Name days',(c.names||[]).map(function(n){return[n[2],n[2]+': '+n[3]]})],['School calendar',c.schools||[]],['Dated events',STORY.map(function(v,i){return v[2]?['@'+i,v[4]+': '+(v[5].length>60?v[5].slice(0,57)+'…':v[5])]:0}).filter(Boolean)]].forEach(function(g){if(!g[1].length)return;var o=el('optgroup');o.label=g[0];g[1].forEach(function(x){opt(o,x[0],x[1])});f.appendChild(o)});
 $('key').hidden=!c.schools;
 $('langbox').hidden=!c.langs;draw(true)}
var ks=C.list.filter(function(c){return c.langs})[0];
Object.keys(ks.langs).forEach(function(k){opt($('lang'),k,ks.langs[k])});
$('lang').addEventListener('change',function(){ks.lang=this.value;draw(true)});
$('find').addEventListener('change',function(){var v=this.value;if(!v)return;if(v[0]==='@'){var q=STORY[+v.slice(1)];this.value='';return go(C.fromWall({y:q[0],m:q[1],d:q[2],h:12},S.zone))}var t=C.next(S.cul,v,S.ms,S.zone);this.value='';
 if(t==null)return err('That one does not come up again in the years this page covers.');go(t);$('big').scrollIntoView({block:'nearest'})});
$('pb').addEventListener('click',function(){go(C.step(S.cul,S.ms,S.zone,-1))});
$('nb').addEventListener('click',function(){go(C.step(S.cul,S.ms,S.zone,1))});
function grid(){
 var c=S.cul,b=c.block(S.ms,S.zone),g=$('grid');g.textContent='';$('gridwrap').hidden=!b;if(!b)return;
 $('gt').textContent=b.title;$('gs').textContent=b.sub||'';
 g.style.setProperty('--cols',c.cols);g.className='cgrid'+(b.rows?' rows':'');
 if(b.heads)b.heads.forEach(function(h){g.appendChild(el('div','ch',h))});
 b.cells.forEach(function(x,i){
  if(b.rows&&i%c.cols===0){var r=el('div','rl',b.rows+(Math.floor(i/c.cols)+1+(b.row0||0)));if(c.id==='aem'){r.appendChild(el('br'));r.appendChild(document.createTextNode(greg(x.ms)))}g.appendChild(r)};
  var e=el('button','cell'+(x.on?' on':'')+(x.ev.length?' ev':''));e.type='button';
  e.appendChild(el('b','',x.n));
  e.appendChild(el('span','g',c.id==='aem'?hm(x.ms):greg(x.ms)));
  if(x.sch){if(x.sch.brk)e.className+=' brk';if(x.sch.first)e.appendChild(el('span','sc',x.sch.name))}
  if(x.sub)e.appendChild(el('span','nm',x.sub));
  var f=x.ev.filter(function(v){return v.first||c.id==='nok'})[0];if(f)e.appendChild(el('span','en',f.name));
  var st=c.id==='nok'?onDay(C.wall(x.ms,S.zone)):[];if(st.length)e.appendChild(el('span','st-n',st.length+(st.length>1?' events':' event')));
  e.title=greg(x.ms,true)+', '+hm(x.ms)+(x.sch?'\nSchool: '+x.sch.name+', '+x.sch.mean:'')+x.ev.map(function(v){return'\n'+v.name+': '+v.mean}).join('')+st.map(function(v){return'\n'+v[4]+': '+v[5]}).join('');
  if(x.on)e.setAttribute('aria-current','date');
  e.addEventListener('click',function(){go(x.ms)});g.appendChild(e)})}
/* ---------- dated events, only where the page supplies them ---------- */
function onDay(w){return STORY.filter(function(v){return v[2]&&v[1]===w.m&&w.d>=v[2]&&w.d<=v[3]})}
function story(w){var s=$('story');if(!s)return;s.textContent='';s.hidden=!STORY.length||!w;if(s.hidden)return;
 var on=onDay(w).sort(function(a,b){return(b[0]===w.y)-(a[0]===w.y)}),yr=STORY.filter(function(v){return v[0]===w.y&&on.indexOf(v)<0}).sort(function(a,b){return(b[1]===w.m)-(a[1]===w.m)||a[1]-b[1]||a[2]-b[2]});
 function row(v){var p=el('p','sev');p.appendChild(el('b','',v[4]));p.appendChild(el('span','tag',v[6]));if(v[7])p.appendChild(el('span','st '+(v[7]==='Open'?'open':'estimate'),v[7]));p.appendChild(el('span','',v[5]));return p}
 s.appendChild(el('h3','','In the story'));
 if(on.length)on.forEach(function(v){s.appendChild(row(v))});else s.appendChild(el('p','none','Nothing in the timeline is dated to '+MON[w.m-1]+' '+w.d+'.'));
 if(yr.length){var d=el('details');d.open=!on.length&&yr.length<4;d.appendChild(el('summary','','Also in '+year(w.y)+' ('+yr.length+')'));yr.forEach(function(v){d.appendChild(row(v))});s.appendChild(d)}}
function draw(force){
 if(S.live)S.ms=Date.now();
 var at=C.list.map(function(c){return c.at(S.ms,S.zone)}),i=C.list.indexOf(S.cul),a=at[i],w=C.wall(S.ms,S.zone);
 C.list.forEach(function(c,j){var b=$('card-'+c.id),x=at[j];set(b.children[1],x.none?'Before the count':x.title);set(b.children[2],x.none?'':x.clock.big)});
 set($('earth'),greg(S.ms,true)+', '+hm(S.ms));
 if(a.none){if(force){head();$('big').textContent='Before the count';$('byear').textContent='';$('lines').textContent='';$('evs').textContent='';$('evs').appendChild(el('p','',a.none));$('clockbox').hidden=true;story(w);grid();fields()}return}
 var yrs=(Date.now()-S.ms)/31556952e3;if(!S.live&&yrs>=1&&yrs<=130){var n=C.age(S.cul,S.ms,Date.now(),S.zone);if(n!=null)a.lines.push(['Born this day?','You would be '+n.toLocaleString('en-US')+' in '+(S.cul.id==='nok'||S.cul.id==='urh'?S.cul.name:S.cul.where)+' years'])}
 var key=S.cul.id+(S.cul.lang||'')+a.title+a.year+w.d+S.zone;
 if(force||key!==S.drawn){S.drawn=key;head();fields();$('clockbox').hidden=false;
  $('big').textContent=a.title;$('byear').textContent=a.year;dial(a.clock);
  var l=$('evs');l.textContent='';
  if(a.ev.length)a.ev.forEach(function(v){var d=el('div','evt');d.appendChild(el('b','',v.name));if(v.nameday)d.appendChild(el('span','tag','Name day'));d.appendChild(el('span','',v.mean));l.appendChild(d)});
  else l.appendChild(el('p','none','No holiday on this day.'));
  story(w);grid()}
 if(force||key!==S.lk||S.cul.id==='aem'){S.lk=key;var L=$('lines');
  if(L.dataset.k!==JSON.stringify(a.lines)){L.dataset.k=JSON.stringify(a.lines);L.textContent='';a.lines.forEach(function(x){L.appendChild(el('dt','',x[0]));L.appendChild(el('dd','',x[1]))})}}
 if(S.live&&w.s===0)fields(true);
 set($('cbig'),a.clock.big);set($('csub'),a.clock.sub);set($('cwords'),a.clock.words);tickDial(a.clock)}
function set(e,t){if(e.textContent!==t)e.textContent=t}
function head(){C.list.forEach(function(c){var on=c===S.cul,b=$('card-'+c.id);b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});
 $('panel').setAttribute('aria-labelledby','card-'+S.cul.id);
 $('now').setAttribute('aria-pressed',S.live);$('now').textContent=S.live?'Showing now':'Back to now';
 $('cnote').textContent=S.cul.note||'';$('cnote').hidden=!S.cul.note;$('lines').dataset.k=''}
pick(C.list.filter(function(c){return'#'+c.id===location.hash})[0]||C.list[0]);
setInterval(function(){if(S.live&&!document.hidden)draw()},250);
document.addEventListener('visibilitychange',function(){if(S.live&&!document.hidden)draw(true)});
})();
