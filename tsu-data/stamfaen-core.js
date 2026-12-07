// ---- Stamfaen family core: read a Stamfaen word, send it to each daughter by rule, ablaut, compounds, legality ----
// Rules from Stamfaen_Language_Family_Reference_Draft10 (§2–§7, §14) and the approved roots of 5 Dec 2026.
// Every rule is listed in RULES with its section so the forge can show why a form came out the way it did.
var SF=(function(){
var VOW="a e è i o u y æ ê ã".split(" ");
function isV(s){return !!s&&s.v;}
// ---------- reading a Stamfaen word into segments ----------
// prenasal units (mb nd ng nz) are one segment when a vowel follows or the word starts with them (§2.6.1, §2.6.6)
function seg(w){
 w=String(w||"").normalize("NFC");var cap=/^[A-ZÆÞÐ]/.test(w);w=w.toLowerCase();
 w=w.replace(/þ|th/g,"θ").replace(/ð|dh/g,"ð").replace(/ae/g,"æ");
 var out=[],i=0;
 while(i<w.length){var c=w[i],n=w[i+1],n2=w[i+2];
  if(VOW.indexOf(c)>=0){out.push({s:c,v:true});i++;continue;}
  if((c==="m"&&n==="b")||(c==="n"&&(n==="d"||n==="g"||n==="z"))){
   var vAfter=n2&&VOW.indexOf(n2)>=0;
   if(vAfter||(i===0&&n2)){out.push({s:c+n,v:false,pn:true});i+=2;continue;}
   if(c==="n"&&n==="g"){out.push({s:"ŋ",v:false});i+=2;continue;}}
  if(/[a-zθðŋ]/.test(c)){out.push({s:c,v:false});i++;continue;}
  out.push({s:c,v:false,x:true});i++;}
 out.cap=cap;return out;}
function clone(S){var o=S.map(function(x){return {s:x.s,v:x.v,pn:x.pn,x:x.x};});o.cap=S.cap;return o;}
function join(S){var w=S.map(function(x){return x.s;}).join("");return S.cap?w.charAt(0).toUpperCase()+w.slice(1):w;}
function iv(S,i){return isV(S[i-1])&&isV(S[i+1]);}
function initial(S,i){return i===0;}
function final(S,i){return i===S.length-1;}
// legal Stamfaen onset clusters (§2.6.1); obstruent + l counted with obstruent + r
var ONSET2=["hv","fj","kj","sv","hj","gr","kr","br","dr","tr","pr","fr","sk","st","sp","bl","kl","gl","fl","pl","þr"];
// ---------- the sound check for Stamfaen roots (§2.6) ----------
function check(w){var S=seg(w),bad=[],warn=[],raw=String(w).toLowerCase();
 // word-initial cluster
 var k=0;while(S[k]&&!S[k].v&&!S[k].pn)k++;
 if(k>=2){var cl=S.slice(0,k).map(function(x){return x.s;}).join("").replace(/θ/g,"þ");
  if(k===2&&ONSET2.indexOf(cl)<0)bad.push("onset "+cl+"- is not one of the allowed clusters (§2.6.1); repair with a vowel, as tvi → tuvi");
  if(k===3&&!/^s(tr|kr|kv|pr)$/.test(cl))bad.push("triple onset "+cl+"- is disfavoured (§2.6.1)");
  if(k>3)bad.push("too many consonants at the start");}
 // gemination
 for(var i=1;i<S.length;i++)if(!S[i].v&&S[i].s===S[i-1].s)bad.push("doubled "+S[i].s+": Stamfaen has no gemination (§2.6.3)");
 // ng before a vowel is a prenasal; plain ŋ only in coda (§2.6.6) – nothing to flag, the reader handles it
 if(/y(?=[aeiouæ])|[aeiou]y[aeiou]/.test(raw.replace(/ae/g,"æ")))bad.push("y is a vowel; the consonant is j (§2.6.5)");
 if(/-/.test(raw))warn.push("native compounds are written closed, without hyphens (§2.6.7)");
 // consonant runs inside the word
 var run=0,mx=0;S.forEach(function(x){if(x.v){run=0;}else{run+=x.pn?1:1;mx=Math.max(mx,run);}});
 if(mx>=4)warn.push("four consonants in a row: Stamfaen normally repairs this");
 if(!S.some(isV))bad.push("no vowel");
 return {ok:!bad.length,bad:bad,warn:warn};}
// ---------- daughters ----------
// each step: function(S,opts) mutates and returns a note if it fired
function step(log,name,sec,fired){if(fired)log.push(name+" ("+sec+")");}
function each(S,f){var n=0;for(var i=0;i<S.length;i++){if(f(S[i],i))n++;}return n;}
function vowelMap(S,m){return each(S,function(x){if(x.v&&m[x.s]!=null&&x.s!==m[x.s]){x.s=m[x.s];return true;}});}
function raenRule(S,log){var w=join(S).toLowerCase(),j=w.indexOf("ræn");
 if(j<0)return;var k=0;for(var i=0;i<S.length;i++){if(k===j+1&&S[i].s==="æ"){S[i].s="a";log.push("the ruler root raen keeps a: Raen → Ran, Fjolraen → Sholrana (confirmed, Éné 7 Dec 2026)");return;}k+=S[i].s.length;}}
// Rejfên (§3)
function rej(w,o){o=o||{};var S=clone(seg(w)),log=[];
 if(o.raen!==false)raenRule(S,log);
 step(log,"ae → ê","§3.1",vowelMap(S,{"æ":"ê"}));
 step(log,"y → i","§3.1",vowelMap(S,{y:"i"}));
 if(!o.ceremonial&&!o.royal){
  step(log,"prenasal at the start of a word drops its nasal: mb nd ng nz → b d g z","§3.2",each(S,function(x,i){if(x.pn&&i===0){x.s=x.s.slice(1);x.pn=false;return true;}}));
  step(log,"prenasal inside a word drops its stop instead: mb → m, nd → n, ng → ng /ŋ/, nz → n (Éné, 7 Dec 2026: grombys → gromis); royal words keep it","Éné 7 Dec 2026",each(S,function(x,i){if(x.pn&&i>0){x.s=x.s==="ng"?"ŋ":x.s.charAt(0);x.pn=false;return true;}}));}
 if(!o.sacred)step(log,"r between vowels → l","§3.2",each(S,function(x,i){if(x.s==="r"&&iv(S,i)){x.s="l";return true;}}));
 var f=join(S).replace(/θ/g,"th").replace(/ð/g,"dh").replace(/ŋ/g,"ng");
 return {w:f,formal:f,log:log};}
// Lyndfên + Sharafên + Kannafên (§4)
function lyn(w,o){o=o||{};var S=clone(seg(w)),log=[],d=o.dialect||"lyn";
 if(d==="kan"&&/^hvane/i.test(w)){log.push("hvane → vanje is a Kannafên word from Rejfê contact (§1.1)");S=clone(seg(w.replace(/^hvane/i,"vanje")));}
 if(o.raen!==false)raenRule(S,log);
 var fv=-1;for(var q=0;q<S.length;q++)if(S[q].v){fv=q;break;}
 step(log,"ae → è in the stressed first syllable, ê elsewhere (Éné, 7 Dec 2026: maera → mèla, Nosmaera → Nosmêla)","§4.2",each(S,function(x,i){if(x.s==="æ"){x.s=i===fv?"è":"ê";return true;}}));
 // triple clusters lose the middle consonant unless the last two make a legal onset
 var n=0;for(var i=1;i<S.length-1;i++){var a=S[i-1],b=S[i],c=S[i+1];
  if(!a.v&&!b.v&&!c.v&&!a.pn&&!b.pn&&!c.pn&&ONSET2.indexOf((b.s+c.s).replace("θ","þ"))<0&&!(a.s==="j"&&isV(S[i-2]))){S.splice(i,1);n++;i--;}}
 step(log,"triple cluster: middle consonant drops (skv → sv)","§4.3",n);
 var s0=S[0]&&S[0].s,s1=S[1]&&S[1].s;
 if(s0==="h"&&s1==="v"){S.splice(0,2,{s:"w",v:false});log.push("hv- → w- (§4.3)");}
 else if(s0==="h"&&s1==="j"){if(S[2]&&S[2].s==="a"){S.splice(0,3,{s:"h",v:false},{s:"a",v:true},{s:"j",v:false});log.push("hja- → haj- (j and a swap places: Hjamblynd → Hajmblynd) (§4.3, §10.2)");}
  else{S.splice(0,2,{s:"h",v:false},{s:"a",v:true},{s:"j",v:false});log.push("hj- → haj- (§4.3)");}}
 else if(s0==="k"&&s1==="j"){S.splice(0,2,{s:"ch",v:false});log.push("kj- → ch- (§4.3)");}
 else if(s0==="f"&&s1==="j"){S.splice(0,2,{s:"sh",v:false});log.push("fj- → sh- (§4.3)");}
 n=0;for(i=0;i<S.length-1;i++)if(S[i].s==="s"&&S[i+1].s==="v"){S.splice(i,1);n++;}
 step(log,"sv → v","§4.3",n);
 if(S[0]&&S[0].s==="j"){S[0].s="dj";log.push("word-initial j → dj /ʒ/ (§4.3)");}
 n=0;for(i=0;i<S.length-1;i++)if(S[i].s==="d"&&S[i+1].s==="r"){S.splice(i+1,0,{s:"è",v:true});n++;}
 step(log,"dr → dèr","§4.3",n);
 step(log,"þ → s, ð → d","§4.3",each(S,function(x){if(x.s==="θ"){x.s="s";return true;}if(x.s==="ð"){x.s="d";return true;}}));
 var snap=S.map(function(x){return x.v;}),ivAt=function(i){return snap[i-1]&&snap[i+1];};
 step(log,"between vowels: g → gh, r → l, d → nd, b → v","§4.3",each(S,function(x,i){if(!ivAt(i)||x.pn)return;
  if(x.s==="g"){x.s="gh";return true;}if(x.s==="r"&&!o.sacred){x.s="l";return true;}if(x.s==="d"){x.s="nd";return true;}if(x.s==="b"){x.s="v";return true;}}));
 if(o.name&&!S[S.length-1].v){var z=S.length;
  if(z>2&&!S[z-2].v){var keep=/^(l|n)$/.test(S[z-2].s)?z-2:z-1;S.splice(keep===z-2?z-1:z-2,1);log.push("a name's final two consonants simplify before -a: Staenhild → Stênhila, Rosvaern → Rovêna (confirmed, Éné 7 Dec 2026)");}
  S.push({s:"a",v:true});log.push("consonant-final title or name opens with -a, after the r → l rule (Ser → Sera, Hvandaer → Wandêra) (§4.3)");}
 if(S[0]&&isV(S[1])&&(S[0].s==="b"||S[0].s==="g")){S[0].s=S[0].s==="b"?"mb":"ng";log.push("word-initial b → mb, g → ng (simple onsets only) (§4.3)");}
 var f=join(S).replace(/ŋ/g,"ng");
 if(d==="sha"&&/^byn$/i.test(w))f="mbi";
 return {w:f,formal:f,log:log};}
// Mylzhfã (§5)
var RETRO={t:"ṭ",d:"ḍ",n:"ṇ",l:"ḷ",s:"ṣ",z:"ʐ"};
function myl(w,o){o=o||{};var S=clone(seg(w)),log=[],i,n;
 step(log,"u → y, y → uu (the swap), ae → ãn","§5.1",vowelMap(S,{u:"y",y:"uu","æ":"ãn"}));
 // clusters
 n=0;for(i=0;i<S.length-1;i++){var a=S[i].s,b=S[i+1].s;
  if(a==="s"&&b==="t"&&S[i+2]&&S[i+2].s==="r"&&isV(S[i+3])){S.splice(i,3,{s:"ṣ",v:false},{s:"a",v:true});n++;continue;}
  if(a==="s"&&b==="k"){S.splice(i,2,{s:"ṣ",v:false});n++;continue;}
  if(a==="g"&&b==="r"){S.splice(i,2,{s:"ġ",v:false});n++;continue;}
  if((a==="h"&&b==="v")||(a==="s"&&b==="v")){S.splice(i,1);n++;continue;}
  if((a==="f"||a==="k")&&b==="j"){S.splice(i+1,1);n++;continue;}
  if(a==="h"&&b==="j"){S.splice(i,2,{s:"yh",v:false});n++;continue;}}
 step(log,"clusters: sk → ṣ, str → ṣa, gr → gh, hv sv → v, fj kj → f k, hj → yh","§5.2",n);
 n=0;for(i=1;i<S.length-1;i++)if(S[i].s==="r"&&isV(S[i-1])&&!S[i+1].v&&RETRO[S[i+1].s.charAt(0)]&&!S[i+1].pn){S[i+1].s=RETRO[S[i+1].s];S.splice(i,1);n++;}
 step(log,"r before a consonant curls it back (retroflex) and disappears","§5.2",n);
 n=0;for(i=0;i<S.length-1;i++)if(S[i].s==="l"&&S[i+1].s==="d"){S.splice(i,2,{s:"lzh",v:false});n++;}
 step(log,"ld → lzh","§5.2",n);
 var snap=S.map(function(x){return x.v;}),L=S.length;
 function ivA(i){return snap[i-1]&&snap[i+1];}
 each(S,function(x,i){if(x.pn)return;var s=x.s,v=null,why=null;
  if(s==="p"){v="ph";why="p → ph";}
  else if(s==="b"){v="bh";why="b → bh (implosive)";}
  else if(s==="t"&&ivA(i)){v="θ";why="t between vowels → th";}
  else if(s==="d"&&i===0){v="ð";why="word-initial d → dh";}
  else if(s==="d"&&ivA(i)){v="ḍ";why="d between vowels → ḍ";}
  else if(s==="g"||s==="ġ"){v="gh";why="g → gh (implosive)";}
  else if(s==="h"){v="ħ";why="standalone h → ħ";}
  else if(s==="z"){v=(i===0||i===L-1)?"zr":"zh";why="z → zr at the edges, zh inside";}
  else if(s==="j"){v="yh";why="j → yh";}
  else if(s==="l"&&ivA(i)){v="ll";why="l between vowels → dark ll";}
  else if(s==="l"&&i===L-1&&i>0){v="lh";why="word-final l → lh";}
  else if(s==="r"&&ivA(i)){v="ɽ";why="r between vowels → retroflex tap";}
  else if(s==="r"&&i===L-1&&snap[i-1]){var pv=S[i-1].s;
   if(/^(e|è|i|y)$/.test(pv)){S[i-1].s=pv==="è"?"èe":pv+pv;v="";why="final r after a front vowel lengthens it";}
   else{v="";why="final r after a back vowel drops";}}
  if(v!=null){x.s=v;log.push(why+" (§5.2)");}});
 S=S.filter(function(x,i){return x.s!==""&&!(x.s==="n"&&S[i-1]&&S[i-1].s==="ãn");});S.cap=/^[A-Z]/.test(String(w));
 var formal=join(S),plain=formal.replace(/θ/g,"th").replace(/ð/g,"dh").replace(/ṣ/g,"sh").replace(/ṇ/g,"rn").replace(/ḍ/g,"rd").replace(/ṭ/g,"rt").replace(/ḷ/g,"rl").replace(/ʐ/g,"zr").replace(/ħ/g,"hq").replace(/ɽ/g,"rdr").replace(/ŋ/g,"ng");
 formal=formal.replace(/θ/g,"θ").replace(/ɽ/g,"ɽ").replace(/ŋ/g,"ng");
 return {w:formal,formal:formal,plain:plain,log:dedupe(log)};}
// Dorrwfø (§6)
function dor(w,o){o=o||{};var S=clone(seg(w)),log=[],L;
 step(log,"u → w (ɯ), y → ʊ, ae → ø","§6.1",vowelMap(S,{u:"ɯ",y:"ʊ","æ":"ø"}));
 L=S.length;var snap=S.map(function(x){return x.v;});function ivA(i){return snap[i-1]&&snap[i+1];}
 each(S,function(x,i){if(x.pn)return;var s=x.s,v=null,why=null;
  if(s==="p"){v="ɸ";why="p → ɸ (tusks)";}
  else if(s==="b"){v="β";why="b → β, written vh (tusks)";}
  else if(s==="m"&&(o.mh==="all"||(i===0&&o.mh!==false))){v="mˠ";why="root-initial m → mh (Éné, 7 Dec 2026: start of a root, and so in place names built from roots)";}
  else if(s==="l"&&i===0&&!o.particle){v="ɬ";why="word-initial l → lh";}
  else if(s==="l"&&i===L-1){v="ɫ";why="word-final l → dark l (lf)";}
  else if(s==="r"&&ivA(i)){v="ʀ";why="r between vowels → uvular rr";}
  else if(s==="r"&&i===L-1){v="r̥";why="word-final r → voiceless rh";}
  else if(s==="d"&&i===L-1){v="ð";why="word-final d → dh";}
  if(v!=null){x.s=v;log.push(why+" (§6.2–6.3)");}});
 var formal=join(S).replace(/ŋ/g,"ng");
 var plain=formal.replace(/β/g,"vh").replace(/ɸ/g,"ph").replace(/mˠ/g,"mh").replace(/ɬ/g,"lh").replace(/ɫ/g,"lf").replace(/ʀ/g,"rr").replace(/r̥/g,"rh").replace(/ɯ/g,"w").replace(/θ/g,"th").replace(/ð/g,"dh");
 formal=formal.replace(/θ/g,"þ");
 return {w:plain,formal:formal,plain:plain,log:dedupe(log)};}
function dedupe(a){return a.filter(function(x,i){return a.indexOf(x)===i;});}
function stam(w){var S=seg(w);return {w:String(w),formal:join(S).replace(/θ/g,"þ").replace(/ð/g,"ð").replace(/æ/g,"ae").replace(/ŋ/g,"ng"),log:[]};}
var LANGS={sf:{name:"Stamfaen",f:stam},rej:{name:"Rejfên",f:rej},lyn:{name:"Lyndfên",f:function(w,o){return lyn(w,Object.assign({},o,{dialect:"lyn"}));}},
 sha:{name:"Sharafên",f:function(w,o){return lyn(w,Object.assign({},o,{dialect:"sha"}));}},kan:{name:"Kannafên",f:function(w,o){return lyn(w,Object.assign({},o,{dialect:"kan"}));}},
 myl:{name:"Mylzhfã",f:myl},dor:{name:"Dorrwfø",f:dor}};
function derive(w,lang,o){return LANGS[lang].f(w,o||{});}
function all(w,o){var r={};Object.keys(LANGS).forEach(function(k){r[k]=derive(w,k,o);});return r;}
// ---------- compounds: daughter root + daughter root (§2.6.8) ----------
function compound(roots,lang,o){o=o||{};var parts=roots.map(function(r,i){return derive(r,lang,i<roots.length-1?Object.assign({},o,{name:false}):o).w;}),w=parts[0],log=[];
 for(var i=1;i<parts.length;i++){var b=parts[i];
  if(w.slice(-1)===b.charAt(0)&&!/[aeiouyèêw]/.test(b.charAt(0))){b=b.slice(1);log.push("doubled consonant at the seam simplifies (§2.6.3)");}
  if((lang==="lyn"||lang==="sha"||lang==="kan")&&/s$/.test(w)&&/^v/.test(b)){b="a"+b;log.push("Lyndfên puts -a- between s and v at a seam, so sv → v cannot swallow the s (Demas + vènder → Demasavènder)");}
  if(lang==="myl"&&/[aeiouyàèò]$/.test(w)&&/^l[aeiouyèà]/.test(b)){b="l"+b;log.push("Mylzhfã re-applies its l rule across the seam: l between vowels → ll");}
  w+=b;}
 return {w:w,parts:parts,log:log};}
// ---------- ablaut (§2.3, §3.3, §4.4, §5.3, §6.4): the past tense and other grades ----------
var ABL={sf:[["i","æ","e","è"],["a","o","u","y"]],rej:[["i","ê","aj","è"],["a","o","u","i"]],lyn:[["i","ê","œj","è"],["a","o","u","y"]],
 sha:[["i","ê","œj","è"],["a","o","u","y"]],kan:[["i","ê","øj","è"],["a","o","u","y"]],myl:[["i","ãn","e","è"],["a","o","y","uu"]],dor:[["i","ø","e","è"],["a","o","ɯ","ʊ"]]};
function ablautVowel(v,lang){var C=ABL[lang];for(var c=0;c<2;c++){var k=C[c].indexOf(v);if(k>=0)return C[c][(k+1)%4];}return null;}
// shift the first (root) vowel one step along its cycle; Rejfên i is in both cycles: the front cycle wins (lim → lêd)
function ablaut(w,lang){var vs=["uu","ãn","œj","øj","aj","ae","æ","è","ê","a","e","i","o","u","y","ɯ","ʊ","ø"];
 for(var i=0;i<w.length;i++){for(var k=0;k<vs.length;k++){if(w.substr(i,vs[k].length)===vs[k]){var v=vs[k]==="ae"?"æ":vs[k],n=ablautVowel(v,lang);
   if(n==null)return w;if(lang==="sf"&&n==="æ")n="ae";return w.slice(0,i)+n+w.slice(i+vs[k].length);}}}return w;}
// ---------- plain-text spelling for comparing with the sources ----------
function plain(s){return String(s||"").normalize("NFC").toLowerCase().replace(/β/g,"vh").replace(/ɸ/g,"ph").replace(/mˠ/g,"mh").replace(/ɬ/g,"lh").replace(/ɫ/g,"lf").replace(/ʀ/g,"rr").replace(/r̥/g,"rh")
 .replace(/ɯ/g,"w").replace(/þ|θ/g,"th").replace(/ð/g,"dh").replace(/ṣ/g,"sh").replace(/ṇ/g,"rn").replace(/ḍ/g,"rd").replace(/ṭ/g,"rt").replace(/ḷ/g,"rl").replace(/ʐ/g,"zr").replace(/ħ/g,"hq").replace(/ɽ/g,"rdr").replace(/ġ/g,"gh");}
function fold(s){return plain(s).normalize("NFD").replace(/[̀́̂]/g,"").normalize("NFC");}
return {seg:seg,check:check,derive:derive,all:all,compound:compound,ablaut:ablaut,ablautVowel:ablautVowel,ABL:ABL,LANGS:LANGS,plain:plain,fold:fold,ONSET2:ONSET2};
})();
if(typeof module!=="undefined")module.exports=SF;
