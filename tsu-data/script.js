/* Draws Nọk and Urhmauuri words in their own scripts, with the romanization small underneath.
   Used by the translator box and the root forges. Letters traced from Éné's notebook charts (img/script-*.jpg).
   TSUSCRIPT.mark(element, "nok" or "urh", text) fills the element. The romanization stays the element's textContent,
   so copying, swapping and reading candidates back still work. Words with letters the script lacks stay plain. */
window.TSUSCRIPT=(function(){
/* Simplified Nọk Script, drawn from Éné's notebook chart. nokText('Thímù’obu') -> {d, w}; every syllable is 40 tall. */
const NV={a:'0 24,9 0,20 24',á:'20 0,10 9,0 24|10 9,19 24',ä:'0 24,9 0,20 24|.9 17',à:'8 0,11 9,0 24|11 9,22 24',ạ:'0 24,9 0,20 24|6 16,13 16',
é:'19 0,19 10,4 12,4 26',ë:'19 0,19 10,4 12,4 26|.9 3',è:'20 0,20 12,4 12,4 26|11 1,11 12',ẹ:'4 0,4 12,17 13,17 26',e:'4 26,4 10,17 0,16 11,4 14',
i:'0 0,20 0|10 0,10 24',í:'4 0,16 0|0 6,20 6|10 6,10 24',ï:'0 0,20 0|10 0,10 24|.16 12',ì:'0 0,20 0|10 0,10 24|0 24,20 24',ị:'0 0,20 0|10 0,10 24|2 13,18 13',
u:'0 0,10 24,20 0',ú:'2 1,2 14,16 12|23 0,10 26',ü:'2 1,2 14,16 12|23 0,10 26|.10 5',ù:'0 0,10 24,20 0|.10 7',ụ:'0 0,10 24,20 0|6 6,14 6',
o:'2 8,20 8,20 24,2 24,2 8|11 0,11 8',ó:'2 10,20 7,20 24,2 24,2 10|11 8,18 0',ö:'2 4,20 4,20 24,2 24,2 4|.11 14',ò:'2 8,20 8,20 24,2 24,2 8|11 8,6 0|7 16,15 16',ọ:'2 4,20 4,20 24,2 24,2 4|7 14,15 14',
ai:'0 24,9 0,20 24,0 24',ei:'0 0,18 0,18 11,6 12,6 26',oi:'0 0,22 0|11 0,11 8|3 8,19 8,19 24,3 24,3 8',au:'0 0,10 24,20 0|6 7,14 7|10 1,10 7'},
/* consonant: strokes, then the box its vowel sits in (x0 y0 x1 y1), then its width alone */
NC={b:['2 0,24 -1,24 14,2 16',[2,19,24,40],24],d:['24 0,3 1,3 15,24 15',[3,19,24,40],24],k:['2 0,24 8,2 16',[3,19,24,40],24],g:['24 0,2 8,24 16',[3,19,24,40],24],
sh:['0 10,8 10,8 0,24 0,24 10,32 10',[6,14,26,40],32],zh:['0 10,10 10,16 0,22 9,32 9',[6,14,26,40],32],h:['0 13,9 1,16 13,27 0',[3,17,24,40],26],ch:['4 0,12 9,22 0|12 9,2 17,22 17',[2,20,23,40],24],
j:['0 0,20 0,1 17|5 7,20 12,19 40',[26,14,45,40],20],ny:['0 20,12 40,12 6,34 0',[18,13,38,40],34],č:['0 9,28 7,27 40|9 0,14 8',[4,15,22,40],28],
kh:['0 0,4 40,13 23,20 40,28 19',[7,0,25,18],28],m:['0 40,0 0,33 0,33 40',[7,9,26,36],33],mw:['0 40,0 0,33 0,33 40|33 0,41 13,54 -2',[7,9,26,36],54],nw:['0 40,0 3,24 0,24 13,34 11,29 24',[6,13,22,40],34],gw:['16 0,2 20,18 17,13 40,25 36',[31,14,50,40],25],
n:['0 40,0 0,28 0',[8,9,27,40],28],w:['0 40,0 3,16 12,29 0',[8,16,28,40],29],
t:['0 0,18 0,18 40',[24,14,43,40],18],th:['0 0,24 0,30 8,40 0|12 0,12 40',[19,14,39,40],40],z:['2 0,20 0,10 14,20 14,20 40',[26,14,45,40],20],r:['0 24,0 38,13 38,13 9,25 0',[20,14,39,40],25],
y:['0 0,12 17,24 0|12 17,12 40',[20,15,39,40],24],ng:['0 40,0 6,23 0,18 9',[8,14,28,40],23],ngw:['0 40,0 2,14 0,12 14,25 4,36 0',[17,17,36,40],36],kw:['0 2,12 19,21 3,26 13,37 0|12 19,12 40',[20,17,40,40],37],
gb:['12 0,1 20,18 16,17 37,0 39',[24,12,43,40],18],p:['0 40,0 0,15 8,6 16',[16,14,34,40],15],s:['12 0,2 18,16 18,16 40',[21,12,40,40],16],f:['4 0,4 40|4 16,18 13',[13,18,32,40],18],"'":['0 6,0 1,13 0,13 15',[15,8,35,40],14]};
NC.c=NC.k; /* c is a dialect spelling of k (Taucùmù) */
/* punctuation from Éné's page (the cup set): cho . kè ? zo ! chei , chónẹ (decimal, type ·) kúmúz “ ” */
const NP={'.':['1 16,0 29,14 26,16 14|.7 36',16],'?':['0 18,11 30,25 31,31 16',31],'!':['0 19,10 32,26 31,31 19|17 14,18 30',31],',':['0 19,9 12,18 18|5 20,7 34|13 19,14 34',18],'·':['1 16,0 29,14 26,14 15',14],'“':['17 0,3 10,16 18|3 10,5 28,0 40|5 28,14 40',17],'”':['0 2,14 1,6 14|14 1,14 26,8 40|14 26,22 38',22]};
function nokText(t){const Z=t.normalize('NFC').toLowerCase().replace(/[‘’]/g,"'"),re=/ngw|ny|mw|nw|gw|ng|kh|ch|sh|zh|th|kw|gb|ai|ei|oi|au|./gu,K=Z.match(re);let d='',x=0,w=0;
const pen=(s,f)=>s.split('|').map(p=>{if(p[0]==='.'){const[a,b]=f(...p.slice(1).split(' ').map(Number));return`M${a.toFixed(1)} ${b.toFixed(1)}h.01`}return'M'+p.split(',').map(q=>f(...q.split(' ').map(Number)).map(v=>+v.toFixed(1)).join(' ')).join('L')}).join('');
for(let i=0;i<K.length;i++){const c=K[i];if(c===' '||c==='-'){x+=16;continue}if(NP[c]){d+=pen(NP[c][0],(a,b)=>[x+a,b]);x+=NP[c][1]+8;continue}const C=NC[c];if(!C){if(NV[c]){d+=pen(NV[c],(a,b)=>[x+a,b*1.3+8]);x+=30}else console.warn('no letter',c,t);continue}
const v=NV[K[i+1]];d+=pen(C[0],(a,b)=>[x+a,b]);if(v){const[a,b,e,f]=C[1],s=(f-b)/26;d+=pen(v,(p,q)=>[x+a+p*(e-a)/23,b+q*s]);x+=Math.max(C[2],e)+8;i++}else x+=C[2]+8}
return{d,w:x-8}}
/* Urhtsorna shell form (handwritten), traced by Claude from Éné's chart (img/script-urhtsorna-shell.jpg).
   Type romanized Urhmauuri: urhS(text,h)= inline svg, urhG(text,x,y,h)= svg group, urhW(text,h)= width.
   Boxes: crown top about 0, baseline 100. Each stroke is a list of points, smoothed. */
const UC=[[0,30],[6,13],[17,5],[29,12],[42,25],[56,24],[68,15],[76,2]];
const ci=(x,y,r)=>[...Array(11)].map((_,i)=>[x+r*Math.sin(i*.6283),y-r*Math.cos(i*.6283)]);
const UB={
p:[[[76,2],[78,32],[72,64],[58,86],[36,93],[20,83],[18,66],[28,50]],[[-2,68],[10,55],[26,49],[44,51]]],
t:[[[76,2],[79,32],[75,62],[60,85],[36,95],[14,87],[7,69],[17,56],[32,55],[44,62]],[[26,57],[27,68],[35,74]]],
k:[[[76,2],[81,32],[79,62],[67,85],[48,91],[34,83],[30,67],[35,52]],[[-2,48],[20,47],[42,51],[60,58]]],
b:[[[76,2],[80,32],[79,62],[66,86],[48,93],[34,84],[31,67],[37,50]],[[60,52],[38,49],[21,52],[19,66],[11,77],[2,74],[3,60],[20,52]]],
d:[[[76,2],[79,32],[75,64],[62,87],[43,95],[27,86],[22,69],[30,55],[46,52],[57,61],[53,73],[42,76],[29,70]]],
g:[[[76,2],[80,32],[79,62],[66,86],[52,93],[39,82],[35,66],[42,47]],[[64,51],[38,46],[15,46],[3,49],[0,59],[8,65],[16,58],[15,46]]],
rh:[[[76,2],[76,24],[75,42],[67,64],[70,85],[81,91],[90,80],[85,58],[75,42]]],
kh:[[[76,2],[71,28],[67,60],[70,84],[80,90],[92,72],[98,42],[95,32],[86,46],[74,76]]],
s:[[[76,2],[67,16],[65,31],[79,41],[91,58],[87,80],[71,93],[55,88],[48,72],[44,61]],[[44,61],[43,76],[37,87]]],
z:[[[76,2],[67,16],[65,31],[79,41],[91,58],[87,80],[71,93],[56,88],[48,74],[45,62],[34,62],[27,74],[32,85],[43,80],[47,66]]],
sh:[[[76,2],[70,16],[71,29],[86,31],[97,48],[95,74],[82,91],[66,95],[57,88],[49,94],[42,86]]],
h:[[[76,2],[70,14],[84,27],[95,50],[93,74],[79,92],[62,102]]],
ts:[[[76,2],[75,36],[71,70],[54,93],[36,95],[28,80],[38,58],[57,45],[74,46],[84,58],[91,45],[106,42]]],
tsh:[[[76,2],[76,40],[73,70],[58,90],[42,90],[37,77],[50,63],[74,58],[97,56],[110,38],[109,16],[100,3]]],
dz:[[[76,2],[76,36],[72,68],[56,88],[38,89],[32,76],[42,57],[60,45],[77,46],[88,57],[98,36],[112,29],[115,40],[104,50],[89,46]]],
m:[[[76,2],[78,32],[79,62],[70,87],[51,97],[32,87],[25,62],[34,40],[52,30],[69,35],[78,50]],[[72,90],[58,86],[48,76]]],
n:[[[76,2],[79,32],[76,64],[62,89],[42,97],[29,84],[29,56],[41,34],[58,26],[77,29]],[[74,70],[82,80],[92,70],[102,74],[110,60]]],
ng:[[[76,2],[78,34],[77,62],[69,87],[50,95],[34,85],[30,65],[40,47],[60,42],[77,44]],[[77,64],[54,64],[54,79]]],
ny:[[[76,2],[79,32],[79,62],[70,87],[51,97],[32,87],[25,62],[34,40],[52,30],[69,35],[78,50]],[[50,52],[58,60],[50,70],[54,80],[62,82]]],
l:[[[76,2],[75,28],[67,52],[56,70],[45,90]],[[67,52],[78,68],[90,90]]],
lh:[[[76,2],[80,24],[73,44],[57,60],[45,76],[38,94]],[[73,44],[86,55],[92,72],[90,86],[79,91],[72,82],[79,72],[90,74]]],
r:[[[76,2],[78,40],[75,74],[65,92],[49,96],[42,86],[52,73]]],
rr:[[[76,2],[73,18],[66,34],[54,42],[70,38],[80,50],[79,76],[69,92],[38,91]]],
y:[[[76,2],[77,24],[66,41],[44,46],[26,56],[16,74],[12,94]]],
a:[[[76,2],[77,40],[73,94]]]};
/* where a mark sits: right edge near the baseline, bottom x */
const UR={h:88,rh:92,kh:88,s:88,z:88,sh:90,ts:80,tsh:84,dz:86,n:84,l:92,lh:96,rr:80,y:44,a:74};
const UX={y:44,h:66,rh:78,kh:78,l:66,lh:64,a:74};
const UV={
i:()=>[[[62,-2],[49,-3],[41,8],[45,20],[56,24]]],
e:()=>[ci(92,-2,8.5)],
o:c=>[ci((UR[c]||78)+14,90,8.5)],
u:c=>c==='a'?[[[52,25],[56,50],[51,74],[37,80],[25,75]]]:[[[(UX[c]||60)+4,92],[(UX[c]||60)+8,103],[(UX[c]||60)-2,111],[(UX[c]||60)-13,107]]],
uu:c=>c==='a'?[[[52,25],[56,50],[45,70],[31,76],[27,68],[44,60],[94,54]]]:[[[(UX[c]||60),94],[(UX[c]||60)+7,103],[(UX[c]||60)-14,111],[(UX[c]||60)-10,117],[(UX[c]||60)+32,103]]],
ii:()=>[[[36,18],[30,2],[42,-12],[64,-15],[80,-7],[83,8],[92,14],[106,2]]]};
const UP={'.':[[[[0,92],[16,87],[26,82]],ci(33,80,9)],44],',':[[[[6,72],[2,88],[12,98],[24,94],[26,78],[22,70]],[[24,76],[12,82],[14,90]]],30],
'?':[[[[0,72],[8,90],[22,96],[32,86],[24,76],[14,82],[16,92]],[[32,86],[40,70]]],42],'!':[[[[10,52],[14,76],[8,94],[1,86],[10,76],[20,80],[32,74],[37,85],[28,94],[18,84]]],40],
'…':[[[[0,88],[30,86],[52,84],[56,76],[50,72]]],60],':':[[[[4,66],[4,48]],[[4,48],[20,47]],[[4,94],[4,80]],[[4,80],[14,79]]],22]};
const UCN=['tsh','rh','kh','sh','ts','dz','ng','ny','lh','rr'];
/* syllables: consonant with its vowel (a unmarked); any vowel after a written vowel gets its own crown; final rh is plain rh */
function urhT(t){t=t.toLowerCase().replace(/j/g,'y').replace(/ʉ/g,'uu').replace(/ɨ/g,'ii').replace(/ʁ/g,'rh').replace(/\.\.\./g,'…');const o=[];let i=0;
 const vow=()=>{const w=t.substr(i,2);if(w==='uu'||w==='ii'){i+=2;return w}if('aeiou'.includes(t[i])&&t[i])return t[i++];return ''};
 while(i<t.length){if(t[i]===' '){o.push([' ']);i++;continue}if(UP[t[i]]){o.push(['.',t[i]]);i++;continue}
  let c=UCN.find(k=>t.startsWith(k,i))||(UB[t[i]]&&t[i]!=='a'?t[i]:'');if(c){i+=c.length;o.push([c,vow()]);continue}
  const v=vow();if(v)o.push(['a',v]);else i++}return o}
const ucr=p=>{let d=`M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c,k=6;d+=`C${(b[0]+(c[0]-a[0])/k).toFixed(1)} ${(b[1]+(c[1]-a[1])/k).toFixed(1)} ${(c[0]-(e[0]-b[0])/k).toFixed(1)} ${(c[1]-(e[1]-b[1])/k).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`}return d};
function urhD(t){let x=0,d='';for(const g of urhT(t)){if(g[0]===' '){x+=44;continue}
 let S,w;if(g[0]==='.'){[S,w]=UP[g[1]];x+=4}else{S=[UC,...UB[g[0]],...(UV[g[1]]?UV[g[1]](g[0]):[])];w=Math.max(...S.flat().map(p=>p[0]))}
 for(const s of S)d+=ucr(s.map(p=>[p[0]+x,p[1]]));x+=w+13}return[d,Math.max(0,x-13)]}

const NOKRE=/ngw|ny|mw|nw|gw|ng|kh|ch|sh|zh|th|kw|gb|ai|ei|oi|au|./gu;
function draw(lang,w){w=w.normalize("NFC").toLowerCase().replace(/[‘’]/g,"'");
 if(lang==="nok"){const k=w.match(NOKRE)||[];if(!k.some(x=>NC[x]||NV[x])||!k.every(x=>NC[x]||NV[x]||NP[x]||x==="-"))return null;
  const n=nokText(w);return{d:n.d,x:-3,y:-4,w:n.w+6,h:48,s:3.4,e:33};}
 if(lang==="urh"){if(!/[a-zʉɨʁ]/.test(w)||/[^aeiouptkbdgszhmnlryjʉɨʁ.,?!…:'-]/.test(w))return null;
  const n=urhD(w.replace(/-/g," "));return{d:n[0],x:-6,y:-20,w:n[1]+12,h:142,s:6.8,e:88};}
 return null;}
/* height in em is the same for every word, so letters line up across a sentence */
function svg(g){const s=1.12/g.e;return'<svg class="scr-s" aria-hidden="true" focusable="false" viewBox="'+[g.x,g.y,g.w.toFixed(1),g.h].join(" ")+'" style="width:'+(g.w*s).toFixed(3)+'em;aspect-ratio:'+g.w.toFixed(1)+"/"+g.h+'"><path d="'+g.d+'" stroke-width="'+g.s+'"/></svg>';}
let css=0;
function style(){if(css)return;css=1;const s=document.createElement("style");
 s.textContent=".scr-u{display:inline-flex;flex-direction:column;align-items:flex-start;vertical-align:top;max-width:100%;line-height:1.2}.scr-s{display:block;max-width:100%;height:auto;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;overflow:visible}.scr-r{font-size:max(13px,.5em);font-weight:500;opacity:.85;max-width:100%;overflow-wrap:anywhere}.clash .scr-s{opacity:.45}.clash .scr-r{text-decoration:line-through}";
 document.head.appendChild(s);}
function mark(el,lang,text){style();text=String(text);el.textContent="";
 text.split(/(\s+)/).forEach(w=>{if(!w)return;const g=/\S/.test(w)&&draw(lang,w);
  if(!g){el.appendChild(document.createTextNode(w));return;}
  const u=document.createElement("span");u.className="scr-u";u.innerHTML=svg(g);
  const r=document.createElement("span");r.className="scr-r";r.textContent=w;u.appendChild(r);el.appendChild(u);});
 return el;}
return{mark:mark,has:l=>l==="nok"||l==="urh",draw:draw};})();
