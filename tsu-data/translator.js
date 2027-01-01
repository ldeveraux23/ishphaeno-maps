// ---- TSU translator box: shared by every Root Forge ----
// Translates between English, Nọk, Urhmauuri, Selo, Vatraxu and Vatrahu by matching meanings in the inventories.
// The home forge's language can fill gaps from the forge's current candidate list.
// Phrasebook first (whole approved lines, sentence by sentence), then word for word. No grammar rules yet.
var TSUTR=(function(){
var LANGS={en:"English",nok:"Nọk",urh:"Urhmauuri",selo:"Selo",vx:"Vatraxu",vh:"Vatrahu"};
var FORGED={nok:1,urh:1,selo:1,vx:1,vh:1};
var NAMEY=/name|place|season|weekday|night|deit|god|pantheon|seat|estate|cit(y|ies)|calendar|month|clock|family|people|title/i;
var IRR={was:"be",were:"be",is:"be",are:"be",am:"be",been:"be",being:"be",went:"go",gone:"go",goes:"go",saw:"see",seen:"see",gave:"give",given:"give",took:"take",taken:"take",made:"make",came:"come",ate:"eat",eaten:"eat",drank:"drink",ran:"run",said:"say",told:"tell",knew:"know",known:"know",thought:"think",found:"find",got:"get",had:"have",has:"have",did:"do",does:"do",done:"do",felt:"feel",left:"leave",met:"meet",heard:"hear",slept:"sleep",spoke:"speak",wrote:"write",written:"write",read:"read",sang:"sing",sung:"sing",fought:"fight",bought:"buy",brought:"bring",built:"build",taught:"teach",caught:"catch",fell:"fall",fallen:"fall",flew:"fly",grew:"grow",held:"hold",kept:"keep",lost:"lose",sat:"sit",stood:"stand",swam:"swim",threw:"throw",understood:"understand",woke:"wake",won:"win",wore:"wear",died:"die",lay:"lie",children:"child",men:"man",women:"woman",people:"person",feet:"foot",teeth:"tooth",mice:"mouse",lives:"life",wives:"wife",knives:"knife",leaves:"leaf",wolves:"wolf",me:"i",him:"he",her:"she",us:"we",them:"they",my:"i",your:"you",his:"he",our:"we",their:"they",better:"good",best:"good",worse:"bad",worst:"bad"};
var NUMW={zero:"0",one:"1",two:"2",three:"3",four:"4",five:"5",six:"6",seven:"7",eight:"8",nine:"9",ten:"10",eleven:"11",twelve:"12",twenty:"20",hundred:"100",thousand:"1000"};
var SKIP={a:1,an:1,the:1,to:1,of:1};
function fold(s){return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");}
function low(s){return String(s).toLowerCase().normalize("NFC");}
function sup(s){return String(s).replace(/([a-zA-Zàèìòùáéíóúäëïöü])([123])(?=$|[\s\-])/g,function(m,a,d){return a+"¹²³"[d-1];});}
function seloKey(s){return low(sup(s)).replace(/-/g,"");}
function seloBare(s){return seloKey(s).replace(/[¹²³]/g,"");}
// split a gloss into English terms
function terms(m){if(!m)return [];m=String(m);if(/ \+ /.test(m))return [];
 m=m.replace(/\([^)]*\)/g," ").replace(/[“”"‘’!?.]/g,"").replace(/[‘’]/g,"'");
 var out=[];m=String(m).replace(/^\s*\d+\.\s*/,"");m.split(/[,;\/]| or /).forEach(function(p){p=low(p).trim().replace(/\s+/g," ").replace(/^(to be |to |a |an |the )(?=\S)/,function(x){return x==="to be "?"":"";});
  if(p&&p.split(" ").length<=5)out.push(p);});
 return out;}
// ---- build the indexes ----
var D={};
function prep(lex){
 function add(code,rows){var byEn=new Map(),byW=new Map(),list=[];
  rows.forEach(function(r,i){var e={w:r.w,m:r.m,sec:r.sec||"",vh:r.vh||"",seed:r.seed||"",layer:r.layer||"",i:i};list.push(e);
   var ts=terms(r.m),whole=low(String(r.m).replace(/\([^)]*\)/g,"")).trim().replace(/^(to |a |the )/,"");
   ts.forEach(function(t,j){var sc=(t===whole?4:3)-(j>0?0.5:0)-(NAMEY.test(e.sec)?2:0)-(/^[A-ZÀ-Ý]/.test(e.w)?1:0)-(r.st==="retired"?5:0);
    if(!byEn.has(t))byEn.set(t,[]);byEn.get(t).push({e:e,sc:sc-i/1e5});});
   var k=code==="selo"?seloKey(r.w):low(r.w).replace(/[~^]/g,"");if(!byW.has(k))byW.set(k,[]);byW.get(k).push(e);
   var k2=k.replace(/[.,!?;:"“”]/g,"");if(k2!==k){if(!byW.has(k2))byW.set(k2,[]);byW.get(k2).push(e);}
   var f=code==="selo"?seloBare(r.w):fold(r.w).replace(/[~^.,!?;:"“”]/g,"");if(f!==k){if(!byW.has(f))byW.set(f,[]);byW.get(f).push(e);}});
  byEn.forEach(function(a){a.sort(function(x,y){return y.sc-x.sc;});});
  D[code]={byEn:byEn,byW:byW,list:list};}
 add("nok",(lex.nok||[]).map(function(r){return {w:r[0],m:r[1],sec:r[2]};}));
 add("urh",(lex.urh||[]).map(function(r){return {w:r[0],m:r[1],sec:r[2]};}));
 add("selo",(lex.selo||[]).map(function(r){return {w:r[0],m:r[1],seed:r[2],st:r[3],sec:r[4],layer:r[5]};}));
 add("vx",(lex.vx||[]).map(function(r){return {w:r[0],m:r[1],vh:r[2],sec:r[3],st:r[4]};}));
 add("vh",(lex.vx||[]).filter(function(r){return r[2];}).map(function(r){return {w:String(r[2]).replace(/^~/,""),m:r[1],vh:r[0],sec:r[3],st:r[4]};}));
 // any other language: rows [word, meaning, section]; its display name comes from lex._names
 Object.keys(lex).forEach(function(c){if(c==="_names"||c==="_phrases"||D[c]||["nok","urh","selo","vx"].indexOf(c)>=0)return;if(lex._names&&lex._names[c])LANGS[c]=lex._names[c];
  add(c,(lex[c]||[]).map(function(r){return {w:r[0],m:r[1],sec:r[2]||""};}));});
 prepPhrases(lex._phrases);phraseWords(lex._phrases);
 // Selo words borrowed from a Vatraxu word
 D.borrow=new Map();D.selo.list.forEach(function(e){if(e.layer!=="Vatraxu")return;var s=low(e.seed).replace(/^vatraxu\s+/,"").split(/[\s(,:;]/)[0].replace(/-$/,"");if(s){if(!D.borrow.has(s))D.borrow.set(s,[]);D.borrow.get(s).push(e);}});
}
// English word → candidate lemmas
function lemmas(t){var o=[t];function p(x){if(x&&o.indexOf(x)<0&&!/^(for|of|in|on|at|to|by|an|as|or|if|so|no)$/.test(x))o.push(x);}
 if(IRR[t])p(IRR[t]);if(NUMW[t])p(NUMW[t]);
 if(/ies$/.test(t))p(t.slice(0,-3)+"y");if(/es$/.test(t))p(t.slice(0,-2));if(/s$/.test(t)&&!/ss$/.test(t))p(t.slice(0,-1));
 if(/ied$/.test(t))p(t.slice(0,-3)+"y");if(/ed$/.test(t)){p(t.slice(0,-2));p(t.slice(0,-1));if(/(.)\1ed$/.test(t))p(t.slice(0,-3));}
 if(/ing$/.test(t)){p(t.slice(0,-3));p(t.slice(0,-3)+"e");if(/(.)\1ing$/.test(t))p(t.slice(0,-4));}
 if(/ly$/.test(t))p(t.slice(0,-2));if(/er$/.test(t))p(t.slice(0,-2));if(/est$/.test(t))p(t.slice(0,-3));if(/(.)\1er$/.test(t))p(t.slice(0,-3));if(/(.)\1est$/.test(t))p(t.slice(0,-4));if(/ier$/.test(t))p(t.slice(0,-3)+"y");if(/iest$/.test(t))p(t.slice(0,-4)+"y");if(/[^e]er$/.test(t))p(t.slice(0,-1));if(/est$/.test(t))p(t.slice(0,-2));
 if(t==="i"||t==="me")p("i");return o;}
function enLook(code,phrase){var d=D[code];if(!d)return null;var c=d.byEn.get(phrase);return c&&c.length?c:null;}
// tokens of English input → [{src, keys:[terms], skip}]
function fromEnglish(txt){var w=expand(low(txt)).replace(/[‘’]/g,"'").replace(/[^\p{L}0-9'\s-]/gu," ").split(/\s+/).filter(Boolean),out=[],i=0;
 while(i<w.length){var hit=null;
  for(var n=Math.min(5,w.length-i);n>=2&&!hit;n--){var ph=w.slice(i,i+n).join(" ");if(anyEn(ph))hit={src:w.slice(i,i+n).join(" "),keys:[ph],n:n};}
  if(!hit){var t=w[i];hit={src:t,keys:lemmas(t),n:1,skip:!!SKIP[t]};}
  out.push(hit);i+=hit.n;}
 return out;}
function anyEn(ph){return Object.keys(D).some(function(c){return c!=="vh"&&D[c]&&D[c].byEn&&D[c].byEn.has(ph);});}
// tokens of conlang input → [{src, keys, from:entry}]
function fromLang(code,txt){var d=D[code],w=String(txt).trim().split(/\s+/).filter(Boolean),out=[],i=0;
 function look(s){var k=code==="selo"?seloKey(s):low(s).replace(/[.,!?;:"“”]/g,"").replace(/[~^]/g,"");var h=d.byW.get(k);
  if(!h){k=code==="selo"?seloBare(s):fold(s).replace(/[.,!?;:"“”~^]/g,"");h=d.byW.get(k);}return h;}
 while(i<w.length){var hit=null;
  for(var n=Math.min(3,w.length-i);n>=1&&!hit;n--){var h=look(w.slice(i,i+n).join(" "));if(h)hit={src:w.slice(i,i+n).join(" "),from:h[0],alts:h,keys:terms(h[0].m),n:n};}
  if(!hit)hit={src:w[i],keys:[],n:1,unknown:true};
  out.push(hit);i+=hit.n;}
 return out;}
// ---- one translation ----
// ---- contractions: I'm → I am, don't → do not ----
var CONTR={"won't":"will not","can't":"can not","cannot":"can not","ain't":"is not","let's":"let us","shan't":"shall not"};
var SLANG={gonna:"going to",wanna:"want to",gotta:"got to",tryna:"trying to",imma:"i am going to",ima:"i am going to",ya:"you",u:"you",ur:"your",yall:"you all","y'all":"you all",ye:"yes",yea:"yeah",nah:"no",cuz:"because",dnd:"do not disturb",thx:"thanks",ty:"thank you",pls:"please",plz:"please"};
var CASUAL_RE=/(^|[^\p{L}'])(gonna|wanna|gotta|tryna|imma|ima|ya|u|ur|yall|y'all|ye|yea|yeah|nah|cuz|dnd|thx|ty|pls|plz|ain't|lol|yo|kinda|sorta)(?=$|[^\p{L}'])/iu;
function isCasual(s){return CASUAL_RE.test(String(s).replace(/[‘’]/g,"'"));}
function expand(s){s=String(s).replace(/[‘’]/g,"'").replace(/(^|[^\p{L}'])(y'all|\p{L}+)(?=$|[^\p{L}'])/giu,function(m,a,w){var l=w.toLowerCase();return SLANG[l]?a+SLANG[l]:m;});s=String(s).replace(/[‘’]/g,"'");
 return s.replace(/\b[a-z]+'[a-z]+\b/gi,function(m){var l=m.toLowerCase();if(CONTR[l])return CONTR[l];
  return l.replace(/n't$/," not").replace(/'m$/," am").replace(/'re$/," are").replace(/'ve$/," have").replace(/'ll$/," will").replace(/'d$/," would").replace(/'s$/," is");});}
// ---- phrasebook: whole approved lines (lex._phrases), matched before word for word ----
var PB={en:new Map(),enSlot:[],w:{},cas:{}};
function enNorm(s){return (" "+expand(low(s)).replace(/[^a-z0-9\s*]/g," ")+" ").replace(/ (yo|lol|bro|hey yo|um|uh|oh) /g," ").replace(/\s+/g," ").trim();}
function wNorm(s){return fold(sup(s)).replace(/[¹²³]/g,"").replace(/[.,!?;:"“”¡¿…()\-–—]/g," ").replace(/[‘’`]/g,"'").replace(/\s+/g," ").trim();}
function slotRe(pat,norm){var pre=norm(pat.split("*")[0]);var re=new RegExp("^"+pat.split("*").map(function(x){return norm(x).replace(/[.*+?^${}()|[\]\\]/g,"\\$&");}).join(" ?(.+?) ?")+"$");re.pre=pre?pre.split(" ").length:0;return re;}
function prepPhrases(list){(list||[]).forEach(function(p){
 p.en.forEach(function(e){var cz=e.charAt(0)==="~";if(cz)e=e.slice(1);var k=enNorm(e);if(cz)PB.cas[k]=1;if(k.indexOf("*")<0){if(!PB.en.has(k))PB.en.set(k,[]);PB.en.get(k).push(p);}else PB.enSlot.push({re:slotRe(e,enNorm),p:p});});
 Object.keys(p.t).forEach(function(c){p.t[c].forEach(function(v){if(!PB.w[c])PB.w[c]={ex:new Map(),slot:[]};[v.w].concat(v.c?[v.c]:[]).forEach(function(vw){
  if(vw.indexOf("*")<0){var k=wNorm(vw);if(!PB.w[c].ex.has(k))PB.w[c].ex.set(k,[]);PB.w[c].ex.get(k).push(p);}else PB.w[c].slot.push({re:slotRe(vw,wNorm),p:p});});});});});}
function phraseWords(list){(list||[]).forEach(function(p){Object.keys(p.t).forEach(function(c){var d=D[c];if(!d)return;p.t[c].forEach(function(v){if(v.w.indexOf("*")>=0)return;
 var e={w:v.w.replace(/[.!?]+$/,""),m:p.en[0],sec:"Phrasebook"+(v.n?" · "+v.n:""),i:d.list.length};d.list.push(e);
 p.en.forEach(function(en){var k=enNorm(en);if(k.indexOf("*")>=0||k.indexOf(" ")>=0)return;if(!d.byEn.has(k))d.byEn.set(k,[]);d.byEn.get(k).unshift({e:e,sc:9});});
 var kw=low(e.w);if(!d.byW.has(kw))d.byW.set(kw,[]);d.byW.get(kw).push(e);var kf=fold(e.w).replace(/[.,!?;:"“”~^]/g,"");if(kf!==kw){if(!d.byW.has(kf))d.byW.set(kf,[]);d.byW.get(kf).push(e);}});});});}
function cut(s,re,m){var w=(re.src==="en"?expand(s):s).trim().split(/\s+/).map(function(x){return x.replace(/^[^\w\u00C0-\u024F\u1E00-\u1EFF'’]+|[.!?,;:]+$/g,"");}).filter(function(x){return x&&!(re.src==="en"&&/^(yo|lol|bro|um|uh|oh)$/i.test(x));});return w.slice(re.pre,re.pre+m.split(" ").length).join(" ");}
function phraseHit(from,to,s){var p=null,slot=null,k,i;
 function ok(q){return to==="en"||(q.t[to]&&q.t[to].length);}function first(a){return a?(a.filter(ok)[0]||null):null;}
 if(from==="en"){k=enNorm(s);p=first(PB.en.get(k));if(!p)for(i=0;i<PB.enSlot.length&&!p;i++){var m=k.match(PB.enSlot[i].re);if(m&&ok(PB.enSlot[i].p)){p=PB.enSlot[i].p;PB.enSlot[i].re.src="en";slot=cut(s,PB.enSlot[i].re,m[1]);}}}
 else{var b=PB.w[from];if(!b)return null;k=wNorm(s);p=first(b.ex.get(k))||(b.ex.get(k)||[])[0]||null;if(!p)for(i=0;i<b.slot.length&&!p;i++){var m2=k.match(b.slot[i].re);if(m2&&ok(b.slot[i].p)){p=b.slot[i].p;slot=cut(s,b.slot[i].re,m2[1]);}}}
 if(!p)return null;
 // the phrase exists in the source language but not in the target: go through its English meaning
 if(to!=="en"&&!(p.t[to]&&p.t[to].length)){var eng=p.en.filter(function(e){return e.charAt(0)!=="~"&&e.indexOf("*")<0;})[0];if(!eng)return null;
  var ph=first(PB.en.get(enNorm(eng)));if(ph)p=ph;else{var tw=translateWords("en",to,eng,{});var got=tw.filter(function(r){return r.kind!=="gap"&&r.kind!=="skip"&&r.opts[0];});
   if(!got.length)return {src:s.trim(),from:null,gloss:eng,opts:[],kind:"gap",note:"“"+eng+"” has no word yet"};
   return {src:s.trim(),from:null,gloss:eng,opts:[{w:tw.map(function(r){return r.kind==="skip"?"":(r.kind!=="gap"&&r.opts[0])?r.opts[0].w:"⟨"+r.gloss+"⟩";}).filter(Boolean).join(" "),why:"via English “"+eng+"”, word for word"}],kind:"phrase",note:""};}}
 var sl=slot;if(slot!=null&&to!==from){try{sl=slot.split(" ").map(function(x){if(/^\p{Lu}/u.test(x))return x;return translateWords(from,to,x,{}).map(function(r){return r.kind==="skip"?"":(r.kind!=="gap"&&r.opts[0])?r.opts[0].w:r.src;}).filter(Boolean).join(" ");}).filter(Boolean).join(" ");}catch(e){sl=slot;}}
 var fill=function(x){return slot!=null?x.replace("*",sl):x.replace("*","___");};
 var opts=to==="en"?p.en.filter(function(e){return e.charAt(0)!=="~";}).map(function(e){return {w:fill(e.charAt(0).toUpperCase()+e.slice(1)),why:"Phrasebook"};}):
  (p.t[to]||[]).map(function(v){var c=(CAS||(from==="en"&&PB.cas[enNorm(s)]))&&v.c;return {w:fill(c?v.c:v.w),why:"Phrasebook"+(c?" · casual (full: "+fill(v.w)+")":v.c?" · casual: "+fill(v.c):"")+(v.n?" · "+v.n:"")};});
 if(from!=="en"&&to!=="en"&&slot==null){(PB.w[from].ex.get(k)||[]).forEach(function(q){if(q!==p&&q.t[to])q.t[to].forEach(function(v){if(!opts.some(function(o){return o.w===v.w;}))opts.push({w:v.w,why:"Phrasebook · also “"+q.en[0]+"”"+(v.n?" · "+v.n:"")});});});}
 if(!opts.length)return null;
 return {src:s.trim(),from:null,gloss:s.trim(),opts:opts,kind:"phrase",note:""};}
// ---- one translation: try the whole text as a phrase, then each sentence, then word for word ----
var CAS=false;
// ---- GRAMMAR (Urhmauuri, Nọk): simple English sentences rebuilt by each language's own rules ----
// Reads one clause: [question word] [aux] subject [aux] [not] verb [object] [place phrase] [adverb] [time].
// Anything it can't read falls back to word for word. Rules follow the inventories (see translator/grammar-rules.md).
var G={};
G.SUBJ={i:"1s",you:"2",he:"3s",she:"3s",it:"3i",we:"1p",they:"3p","you all":"2p"};
G.OBJ={me:"1s",you:"2",him:"3s",her:"3s",it:"3i",us:"1p",them:"3p"};
G.POSS={my:"1s",your:"2",his:"3s",her:"3s",its:"3i",our:"1p",their:"3p"};
G.DET={the:"def",a:"",an:"",this:"this",that:"that",these:"these",those:"those",some:"some",any:"any"};
G.WH={what:1,who:1,where:1,when:1,why:1,how:1,which:1};
G.ADV={"so much":{urh:"omi",nok:"mú'ì"},"very much":{urh:"omi",nok:"mú'ì"},"a lot":{urh:"omi",nok:"mú'ì"},"very":{urh:"omi",nok:"mú'ì"},"much":{urh:"omi",nok:"mú'ì"},"so":{urh:"omi",nok:"mú'ì"},"never":{urh:"ase",nok:"'èsùwù"},"always":{nok:"kwéwù"},"slowly":{urh:"reizo",nok:"ngwáyówù"},"fast":{urh:"reiza"},"quickly":{urh:"reiza"},"again":{}};
G.MOTION=/^(go|went|gone|going|come|came|coming|run|ran|swim|swam|walk|walked|return|returned|travel|travelled|traveled|fly|flew)$/;
G.TIME={today:1,tomorrow:1,yesterday:1,now:1,tonight:1};
G.PREP={in:"in",at:"in",on:"on",to:"to",into:"to",toward:"toward",towards:"toward",by:"by",than:"than",like:"like",without:"without",from:"from",with:"with"};
G.MODAL={can:"can",could:"can",must:"must",should:"should",may:"may",might:"may",would:"would"};
G.AUX={do:"pres",does:"pres",did:"past",will:"fut",shall:"fut"};
G.BE={am:"pres",is:"pres",are:"pres",was:"past",were:"past"};
G.URH={pro:{"1s":"naʉa","2":"tia","3s":"nia","3i":"sa","1p":"bua","2p":"sua","3p":"kʉa"},
 wh:{what:"seila",who:"seilo",when:"seilei",where:"seilai",why:"seilao",how:"seiloi",which:"seilau"},
 time:{today:"soldisha",tomorrow:"aldorilhoni",yesterday:"aldorinaha"},
 dem:{this:"soa",that:"roa",these:"soami",those:"roami"},
 cas:{obj:"na",gen:"da",in:"ka",on:"ka",to:"kao",toward:"kao",by:"re",than:"ze",from:"ze",dat:"ra"}};
G.NOK={pre:{"1s":"mè'","2":"kù","3s":"nù","3i":"nù","1p":"m'","2p":"khạ","3p":"nạ"},
 wh:{what:"čạmá",who:"čùfu",when:"čèdí",where:"čèdei",why:"čòzí",how:"čùfí",which:"čạmá"},
 tense:{pres:"dạ",past:"ki",fut:"bo"},dem:{this:"kéta",that:"kété",these:"kéta",those:"kété"},
 prep:{in:"'ino",on:"ówè",from:"shù",with:"'iyèmạ",to:"",like:"yíno",without:"'iyèsèmù"}};
G.isVerb={nok:function(w){return /^ng['’]/.test(w);},urh:function(w,e){return /ai$/.test(w)&&!/^[A-Z]/.test(w)&&(!e||e.sec==="Verb list"||/^to /i.test(e.m));}};
// look up an English word in the target list: kind "v" verb, "n" anything else
G.looks=function(to,word){var ls=lemmas(word),out=[],d=D[to];ls.forEach(function(l){d.list.forEach(function(e){if(G.isVerb[to](e.w,e)&&new RegExp("^to "+l+"\\b","i").test(e.m)&&out.indexOf(e)<0)out.push(e);});});return out;};
G.look=function(to,word,kind){var ls=lemmas(word),best=null;
 for(var i=0;i<ls.length&&!best;i++){var c=enLook(to,ls[i]);if(!c)continue;
  for(var j=0;j<c.length;j++){var e=c[j].e;if(/^Phrasebook/.test(e.sec))continue;var v=G.isVerb[to](e.w,e);if(kind==="v"?v:!v){best={e:e,lemma:ls[i]};break;}}}
 if(!best&&kind==="v"){var a=G.looks(to,word);if(a.length)best={e:a[0],lemma:word,alts:a.slice(1)};}
 return best;};
// plain "love" in Urhmauuri = maitai (to like); the four love verbs stay as options (Éné 8 Dec 2026)
G.DEFV={urh:{love:"like"}};
G.SYN={urh:{big:"great",large:"great"}};// maua = big in Éné's comparison ruling (8 Dec)
(function(){var look=G.look;G.look=function(to,word,kind){var b=look(to,word,kind);if(!b&&G.SYN[to]){var sy=lemmas(word).filter(function(x){return G.SYN[to][x];})[0];if(sy){b=look(to,G.SYN[to][sy],kind);if(b)b={e:b.e,lemma:sy,alts:b.alts};}}var d=kind==="v"&&G.DEFV[to];if(!b||!d)return b;
 var lm=lemmas(word).filter(function(x){return d[x];})[0];if(!lm)return b;var o=look(to,d[lm],kind);if(!o)return b;
 return {e:{w:o.e.w,m:o.e.m+" (plain “"+lm+"”)",sec:o.e.sec},lemma:b.lemma,alts:[b.e].concat(b.alts||[])};};})();
G.irrPast=function(t){return IRR[t]&&IRR[t]!==t&&!/^(is|are|am|be|has|have|do|does|me|him|her|us|them|my|your|his|our|their|men|women|children|people|feet|teeth|mice|lives|wives|knives|leaves|wolves|better|best|worse|worst)$/.test(t);};
// ---- read the English ----
G.parse=function(txt){var s=expand(low(txt)).replace(/[‘’]/g,"'"),q=/\?\s*$/.test(s);
 var w=s.replace(/[^a-z0-9'\s-]/g," ").split(/\s+/).filter(Boolean),c={q:q,neg:false,tense:"pres",prog:false,pol:false,obj:[],pp:[],adv:[],time:[],wh:null};
 if(w[w.length-1]==="too"&&w.length>2){w.pop();c.also=true;}else if(w[w.length-2]==="as"&&w[w.length-1]==="well"&&w.length>3){w.splice(-2,2);c.also=true;}
 w=w.filter(function(x){if(x==="please"){c.pol=true;return false;}if(G.TIME[x]&&x!=="now"){c.time.push(x);return false;}if(/^(yo|lol|bro|um|uh|oh)$/.test(x))return false;if(/^(maybe|perhaps)$/.test(x)){c.sadv=x;return false;}if(x==="also"){c.also=true;return false;}return true;});
 if(w[0]==="you"&&w[1]==="all"){w.splice(0,2,"you all");}
 var i=0;if(w[0]==="let"&&w[1]==="us"&&w[2]){c.lets=true;c.subj={pro:"1p",src:"let's"};i=2;}
 else if(G.WH[w[0]]){c.wh=w[0];i++;}
 if(i===0&&!q&&w[0]==="do"&&w[1]==="not"&&w[2]&&!G.SUBJ[w[2]]&&G.verbAny(w[2])){c.imp=true;c.neg="not";i=2;}
 else if(G.MODAL[w[i]]&&(c.q||c.wh)&&!c.lets){c.modal=G.MODAL[w[i]];c.inv=true;i++;}
 else if(G.AUX[w[i]]){c.tense=G.AUX[w[i]];c.inv=true;i++;}else if(G.BE[w[i]]&&(c.wh||c.q)&&w.length>i+1){c.tense=G.BE[w[i]];c.be=true;c.inv=true;i++;}
 // subject
 if(c.lets){}
 else if(G.SUBJ[w[i]]){c.subj={pro:G.SUBJ[w[i]],src:w[i]};i++;}
 else if(c.imp){}
 else if(!c.inv&&i===0&&!c.wh&&w.length&&!G.DET[w[0]]&&!G.POSS[w[0]]&&!G.BE[w[0]]&&G.verbAny(w[0])){c.imp=true;}
 else if(!(c.wh==="who"&&!c.inv)){var np=G.np(w,i,true);if(np){c.subj=np;i=np.end;}}
 if(c.wh==="who"&&!c.subj)c.whSubj=true;
 // aux after subject
 if(G.MODAL[w[i]]){c.modal=G.MODAL[w[i]];i++;}
 else if(/^(have|has|had)$/.test(w[i])&&w[i+1]==="to"&&w[i+2]&&G.verbAny(w[i+2])){c.modal="must";if(w[i]==="had")c.tense="past";i+=2;}
 else if(G.AUX[w[i]]){c.tense=G.AUX[w[i]];i++;}
 else if(G.BE[w[i]]){c.tense=G.BE[w[i]];c.be=true;i++;}
 if(w[i]==="not"||w[i]==="never"){c.neg=w[i];i++;}
 if(c.be&&w[i]&&/ing$/.test(w[i])&&G.verbAny(w[i])){c.prog=true;c.be=false;}
 if(c.be&&w[i]==="going"&&w[i+1]==="to"&&w[i+2]&&G.verbAny(w[i+2])){c.be=false;c.tense="fut";i+=2;}
 if(c.be){// copula: what follows is the complement
  while(G.ADV[w[i]]){c.adv.push(w[i]);i++;}
  if(w[i]==="as"&&w[i+1]&&w[i+2]==="as"){var e2=G.OBJ[w[i+3]]&&!w[i+4]?{pro:G.OBJ[w[i+3]],src:w[i+3],end:i+4}:G.np(w,i+3);if(e2){c.eq={adj:w[i+1],np:e2};c.cop=null;i=e2.end;return c;}}
  if((w[i]==="the"&&w[i+1]==="same"&&w[i+2]==="as")||(w[i]==="same"&&w[i+1]==="as")){var j=w[i]==="the"?i+3:i+2,e3=G.OBJ[w[j]]&&!w[j+1]?{pro:G.OBJ[w[j]],src:w[j],end:j+1}:G.np(w,j);if(e3){c.same=e3;c.cop=null;i=e3.end;return c;}}
  if(w[i]==="like"){var e4=G.OBJ[w[i+1]]&&!w[i+2]?{pro:G.OBJ[w[i+1]],src:w[i+1],end:i+2}:G.np(w,i+1);if(e4){c.likeCop=e4;c.cop=null;i=e4.end;return c;}}
  var cp=G.np(w,i);if(!cp&&G.LOCCOP&&(G.PREP[w[i]]||/^(for|of)$/.test(w[i]))){c.cop=null;}else{if(!cp&&!(c.wh&&i>=w.length))return null;c.cop=cp;i=cp?cp.end:i;}}
 else{// main verb
  var v=w[i];if(!v)return null;var base=v;
  if(c.prog)base=v;else if(G.irrPast(v)&&c.tense==="pres"&&!c.inv){c.tense="past";}
  else if(/ed$/.test(v)&&!/eed$/.test(v)&&c.tense==="pres"&&!c.inv&&G.verbAny(v,true))c.tense="past";
  c.verb=v;i++;
  if(w[i]==="to"&&w[i+1]&&G.verbAny(w[i+1])&&!G.DET[w[i+1]]&&!G.POSS[w[i+1]]){c.verb2=w[i+1];i+=2;}// want to eat: second verb
  if(G.OBJ[w[i]]&&!G.POSS[w[i]]||(G.OBJ[w[i]]&&!(w[i+1]&&G.nounish(w[i+1])))){c.obj.push({pro:G.OBJ[w[i]],src:w[i]});i++;}
  var o=G.np(w,i);if(o){if(o.noun==="home"&&!o.det&&!o.poss&&G.MOTION.test(c.verb2||c.verb))c.pp.push({prep:"to",np:o,src:"(to)"});else c.obj.push(o);i=o.end;}}
 // trailing phrases
 while(i<w.length){var x=w[i];
  if(G.PREP[x]){var p=G.np(w,i+1);if(p){c.pp.push({prep:G.PREP[x],np:p,src:x});i=p.end;continue;}}
  if(x==="now"){c.time.push("now");i++;continue;}
  if(G.OBJ[x]&&!c.obj.length){c.obj.push({pro:G.OBJ[x],src:x});i++;continue;}
  if(G.ADV[x+" "+w[i+1]]){c.adv.push(x+" "+w[i+1]);i+=2;continue;}
  c.adv.push(x);i++;}
 return c;};
G.VL=["nok","urh"];G.verbAny=function(x,strict){var ls=lemmas(x);for(var i=0;i<ls.length;i++){if(strict&&i===0)continue;if(G.VL.some(function(c){var e=enLook(c,ls[i]);return e&&e.some(function(y){return G.isVerb[c](y.e.w,y.e);});}))return true;}return false;};
G.nounish=function(x){return !G.PREP[x]&&!G.WH[x]&&!G.AUX[x]&&!G.BE[x]&&x!=="not";};
// noun phrase: [det|poss] [adj]* noun   (adjectives are any words before the last noun-ish word)
G.np=function(w,i,sv){var n={det:"",poss:null,words:[],start:i};
 if(G.DET[w[i]]!=null&&w[i]!==undefined){n.det=G.DET[w[i]];n.spec=1;i++;}else if(G.POSS[w[i]]){n.poss=G.POSS[w[i]];n.spec=1;i++;}
 if(G.OBJ[w[i]]&&n.words.length===0&&!n.det&&!n.poss){return {pro:G.OBJ[w[i]],src:w[i],end:i+1};}
 while(i<w.length&&G.nounish(w[i])&&!G.ADV[w[i]]&&!(w[i]==="a"&&w[i+1]==="lot")&&!G.SUBJ[w[i]]&&!G.OBJ[w[i]]&&w[i]!=="now"&&!(n.words.length&&(G.isVerbWord(w[i])||(/s$/.test(w[i])&&G.verbAny(w[i],true))||(sv&&(G.irrPast(w[i])||G.verbAny(w[i])))))){n.words.push(w[i]);i++;}
 if(!n.words.length&&!(n.det==="this"||n.det==="that"||n.det==="these"||n.det==="those"))return null;
 n.end=i;n.noun=n.words.length?n.words[n.words.length-1]:null;n.adjs=n.words.slice(0,-1);return n;};
G.isVerbWord=function(x){return /ing$|ed$/.test(x)&&G.verbAny(x,true);};
// ---- write it out ----
G.tok=function(src,w,why){return {src:src,from:null,gloss:src,opts:[{w:w,why:why}],kind:"found",note:""};};
G.gap=function(src,to){return {src:src,from:null,gloss:src,opts:[],kind:"gap",note:"no "+LANGS[to]+" word for “"+src+"” yet"};};
// Nọk -büng (class 10, Éné 8 Dec 2026): "the time of X", as a flame measures time: springtime → Kwózọnyíbüng, bedtime → sónébüng
G.BUNG_BASE={bed:"sleep"};G.BUNG_FIX={spring:"Kwózọnyí"};
G.bung=function(x){if(!/^[a-z]{2,}time$/.test(x)||x==="sometime"||x==="anytime"||x==="overtime")return null;var b=x.slice(0,-4);if(G.BUNG_FIX[b])return {w:G.BUNG_FIX[b]+"büng",why:"“"+b+"” + class 10 -büng (the time of)",lemma:x};var vb=!!G.BUNG_BASE[b];b=G.BUNG_BASE[b]||b;
 var h=vb?G.look("nok",b,"v"):(G.look("nok",b,"n")||G.look("nok",b,"v"));if(!h)return null;var w=h.e.w.replace(/^ng['’]/,"");
 return {w:w+"büng",why:"“"+h.e.m+"” + class 10 -büng (the time of)",lemma:x};};
G.word=function(to,x,kind,ctx){if(to==="nok"){var bg=G.look(to,x,kind)?null:G.bung(low(x));if(bg)return bg;}var h=G.look(to,x,kind);if(h)return {w:h.e.w,why:"“"+h.e.m+"”"+(h.e.sec?" · "+h.e.sec:""),lemma:h.lemma,sec:h.e.sec||"",m:h.e.m||""};
 if(ctx&&ctx.fill&&to===ctx.home){var nw=ctx.fill(lemmas(x).slice(-1)[0]);if(nw)return {w:nw,why:"new: picked from this forge's candidates",fresh:1};}return null;};
G.out=function(res,src,r,to,extra,tail){if(!r){res.push(G.gap(src,to));return;}var t=G.tok(src,(extra&&extra.pre||"")+r.w+(tail||""),r.why+(extra&&extra.why?" · "+extra.why:""));if(r.fresh){t.opts[0].fresh=1;t.kind="new";}res.push(t);};
// Urhmauuri verb: stem = infinitive − ai; tense infix sits before the stem's final consonant; politeness replaces -ai
G.urhStem=function(inf,tense){var st=inf.replace(/ai$/,"");if(tense==="pres")return st;var m=st.match(/(kh|rh|ng|ny|lh|ts|sh|dz|[^aeiouʉɨ])$/);if(!m)return st;
 return st.slice(0,-m[1].length)+(tense==="past"?"ma":"shi")+m[1];};
G.urhEnd=function(c){return CAS&&!c.pol?"ai":"o";};
G.urhNP=function(n,cas,to,ctx,res,src){var why=cas?" · +"+cas+" ("+({na:"object",da:"of",ka:"in, at",kao:"toward",ze:"from; than",ra:"to, for",re:"by, by means of"})[cas]+")":"";
 if(n.pro){var p=G.URH.pro[n.pro];res.push(G.tok(n.src,p+(cas||""),"pronoun"+why));return;}
 if(n.det&&G.URH.dem[n.det])res.push(G.tok(n.det==="this"||n.det==="these"?"this":"that",G.URH.dem[n.det],"demonstrative, first in the noun phrase"));
 if(n.poss)res.push(G.tok("of "+n.poss,G.URH.pro[n.poss]+"da","possessor + -da, before the noun"));
 if(n.noun){var r=G.word(to,n.noun,"n",ctx);G.out(res,n.noun,r,to,{why:cas?why.slice(3):""},cas);}
 n.adjs.forEach(function(a){var r=G.word(to,a,"n",ctx);G.out(res,a,r,to,{why:"adjective after the noun, stays bare"});});};
G.urh=function(c,ctx){var res=[],to="urh",end=G.urhEnd(c);
 if(c.sadv)res.push(G.tok(c.sadv,"hozeka","hozeka, maybe (“in the fog”): a sentence adverb, first in the sentence"));
 c.time.forEach(function(t){if(G.URH.time[t])res.push(G.tok(t,G.URH.time[t],"time words stand first"));});
 if(c.wh==="when"||c.wh==="why")res.push(G.tok(c.wh,G.URH.wh[c.wh],"question word; takes no nei"));
 if(c.whSubj)res.push(G.tok("who",G.URH.wh.who,"question word in the subject's place"));
 else if(c.subj&&!c.imp&&!(c.q&&c.subj.pro==="2"))G.urhNP(c.subj,"",to,ctx,res);
 c.pp.forEach(function(p){if(p.prep==="with"){G.urhNP(p.np,"",to,ctx,res);res.push(G.tok("with","me","me: and, with (placement to check)"));return;}
  var cas=p.prep==="to"?(p.np.pro?"ra":"kao"):G.URH.cas[p.prep];G.urhNP(p.np,cas,to,ctx,res);});
 if(c.cop){if(c.cop.noun&&/est$/.test(c.cop.noun)&&c.cop.noun.length>4)res.push(G.tok("-est","katuaze","superlative: katuaze, “from all” (Éné 8 Dec)"));G.urhNP(c.cop,"",to,ctx,res);}
 if(c.wh==="what"&&!c.cop&&!c.whSubj)res.push(G.tok("what",G.URH.wh.what+(c.be?"":"na"),"question word where the answer goes"+(c.be?"":", with the object ending -na")));
 c.obj.forEach(function(o){G.urhNP(o,"na",to,ctx,res);});
 if(c.wh==="where"){var mo=c.verb&&G.MOTION.test(c.verb);res.push(G.tok("where",G.URH.wh.where+(mo?"kao":"ka"),"question word where the answer goes, with "+(mo?"-kao (toward), since the verb is motion":"-ka (in, at)")));}
 if(c.wh==="how")res.push(G.tok("how",G.URH.wh.how,"question word before the verb"));
 c.adv.forEach(function(a){var m=G.ADV[a]&&G.ADV[a].urh;var r=m?{w:m,why:"“"+a+"”"}:G.word(to,a.replace(/ly$/,""),"n",ctx);G.out(res,a,r,to,{why:"adverb, just before the verb"});});
 if(c.also)res.push(G.tok("also","meme","meme, also; with the adverbs before the verb (placement to check)"));
 if(c.neg)res.push(G.tok(c.neg,c.neg==="never"?"ase":"naha",c.neg==="never"?"ase: never":"naha: not, before the verb"));
 var polWhy=end==="o"?"plain polite -o":"informal (keeps -ai)";
 if(c.be||c.cop!==undefined&&!c.verb){var cv=c.tense==="past"?"iraimano":"irai"+(end==="o"?"no":"");if(c.tense==="past"&&end!=="o")cv="iraimanai";
  if(c.tense==="fut")cv=end==="o"?"irashino":"irashinai";
  res.push(G.tok(c.tense==="pres"?"is":c.tense==="past"?"was":"will be",cv,"copula irai, last"+(c.tense==="past"?"; past -ma- infix (Éné 8 Dec)":c.tense==="fut"?"; future -shi- infix (Éné 8 Dec)":"")+" · "+polWhy));}
 else if(c.verb){var hOv=null;
  // helper verbs (Éné 8 Dec): main verb first as a noun with -nana (casual -na), helper LAST with tense + politeness
  if(c.verb2||c.modal==="can"){var mE=c.verb2||c.verb,hm=G.look(to,mE,"v");if(!hm)res.push(G.gap(mE,to));else{var nn=CAS?"na":"nana";var tm=G.tok(mE,hm.e.w+nn,"“"+hm.e.m+"” · main verb as a noun with -"+nn+(CAS?" (casual)":" (casual -na)")+", before the helper");(hm.alts||[]).forEach(function(e){tm.opts.push({w:e.w+nn,why:"“"+e.m+"”"});});res.push(tm);}
   if(c.modal==="can"){hOv={e:{w:"aukai",m:"to be able to (helper)",sec:"Verb list"}};c.verb="can";}}
  var h=hOv||G.look(to,c.verb,"v");if(!h){if(ctx&&ctx.fill&&to===ctx.home){var nw=ctx.fill(lemmas(c.verb).slice(-1)[0]);if(nw&&/ai$/.test(nw))h={e:{w:nw,m:"new candidate",sec:""},fresh:1};}}
  if(!h)res.push(G.gap(c.verb,to));else{
   if(c.prog)res.push(G.tok("(-ing)",c.tense==="past"?"iraimanai":"iraishinai",c.tense==="past"?"past progressive helper (fixed form)":"progressive helper iraishinai (fixed form)"));
   var t=c.prog?(c.tense==="past"?"fut":"pres"):c.tense;var st=G.urhStem(h.e.w,t);var vw=c.imp&&!c.pol&&CAS?h.e.w:st+end;if(c.lets)vw=c.pol?st+"o":h.e.w;if(c.modal==="must")vw=st+"ekh"+(end==="o"?"o":"ai");
   var why="“"+h.e.m+"” · stem "+h.e.w.replace(/ai$/,"-")+(t==="past"?" + past -ma- before the last consonant":t==="fut"?" + future -shi- before the last consonant":"")+" · "+polWhy+(c.imp?" (a command; the polite ending softens it)":"")+(c.lets?" · let's: bua + bare verb (friendly); polite -o makes it a suggestion":"")+(c.modal==="must"?" · must: obligative -ekh- (irhtekho, irhmatekho)":"");
   var tk=G.tok(c.verb,vw,why);if(h.fresh){tk.kind="new";tk.opts[0].fresh=1;}(h.alts||[]).forEach(function(e){tk.opts.push({w:G.urhStem(e.w,t)+end,why:"“"+e.m+"” · same endings"});});res.push(tk);}}
 if(c.q&&!c.wh)res.push(G.tok("?","nei?","yes/no question: nei goes last"));
 else if(c.q&&res.length)res[res.length-1].opts[0].w+="?";
 return res;};
// Nọk: subject prefix + ('èsù) + tense + verb stem; SVO; kè ends a question
// Nọk noun class prefix: kai- (one living thing), wei- (one thing), kau- (living, plural), wai- (things, plural).
// Stacks in front of a body-part n' (kain'kúzí, kaun'bánù); a vowel-first noun takes a glottal (kai'iba'éh); casual clips kai- to k' (k'mémé).
G.NOK_ANIM=/\b(person|people|man|woman|child|children|baby|mother|father|parent|brother|sister|sibling|son|daughter|aunt|uncle|cousin|friend|king|queen|god|goddess|spirit|teacher|student|judge|warrior|hunter|lover|wife|husband|elder|stranger|enemy|soldier|doctor|singer|player)\b/i;
G.nokClass=function(src,r,np){var w=r.w;if(!w||/^[A-ZÀ-Ý]/.test(w)&&!/^['‘’]/.test(w)&&r.sec!=="Animals")return null;
 if(np&&np.det==="any")return {pre:"shai",why:"indefinite prefix shai- (any), in place of the class prefix"};
 if(/^(kai|kau|wei|wai|nai|thà|['‘’]?ä)/i.test(w))return null;
 if(!/^(Nouns|Animals|Parts of the body|Food|Clothing|Parts of a|Instruments|Shapes|Inventory)/.test(r.sec))return null;
 var anim=r.sec==="Animals"||r.sec==="Parts of the body"||/^n['’]/.test(w)||G.NOK_ANIM.test(r.m)||/(mùna|yùn|tùmí|mètù)$/.test(w);
 var pl=(r.lemma&&r.lemma!==low(src)&&!/ss$/.test(src))||(np&&(np.det==="these"||np.det==="those"||np.det==="some"))||/^(people|children|men|women|mice|teeth|feet|geese|folks)$/.test(low(src));
 var p=anim?(pl?"kau":"kai"):(pl?"wai":"wei");var CL={kai:"k'",kau:"ka'",wai:"wí",wei:"w'"};var cas=CAS&&CL[p];var pre=cas?CL[p]:p;
 if(/^[aeiouàáâäèéêëìíîïòóôöùúûüạẹịọụʉ]/i.test(w)){if(!/['’]$/.test(pre))pre+="'";}
 else if(/['’]$/.test(pre)&&/^['‘’]/.test(w))pre=pre.slice(0,-1);
 else if(pre==="ka'"&&/^n['’]/.test(w))pre="ka";
 return {pre:pre,why:"class "+p+"- ("+(anim?"living":"thing")+", "+(pl?"plural":"one")+")"+(cas?", casual "+p+"- → "+CL[p]:"")+(/^n['’]/.test(w)?", stacks before body-part n'":"")};};
G.ALSO=/^(also|too|as well)$/;
G.nokNP=function(n,to,ctx,res){if(n.pro){res.push(G.tok(n.src,G.NOK.pre[n.pro],"object pronoun after the verb"));return;}
 if(n.det&&G.NOK.dem[n.det])res.push(G.tok(n.det,G.NOK.dem[n.det],"demonstrative"));
 if(n.poss){var pp=G.NOK.pre[n.poss].replace(/['’]$/,"");res.push(G.tok("of "+n.poss,pp+(CAS?"'z":"'ö'z"),"possessive particle 'ö'z, before the noun"+(CAS?" · casual 'ö'z → 'z":"")));}
 if(n.noun){var r=G.word(to,n.noun,"n",ctx);var cl=r&&n.spec?G.nokClass(n.noun,r,n):null;// talking in general (no a/the/this/my) → no class prefix
 if(cl)r={w:low(r.w),why:r.why,lemma:r.lemma,fresh:r.fresh};var ex={why:(cl?cl.why:"")+(n.det==="def"?(cl?" · ":"")+"the → -'éh":"")};if(cl)ex.pre=cl.pre;
  var na=n.adjs.length;G.out(res,n.noun,r,to,ex.why||ex.pre?ex:null,n.det==="def"&&r&&!na?"'éh":"");}
 n.adjs.forEach(function(a,k){var r=G.word(to,a,"n",ctx);var last=k===n.adjs.length-1&&n.det==="def";G.out(res,a,r,to,{why:"adjective after the noun"+(last?" · the → -'éh at the end of the phrase":"")},last&&r?"'éh":"");});};
G.nok=function(c,ctx){var res=[],to="nok";
 var subjPre="";
 if(c.whSubj)res.push(G.tok("who",G.NOK.wh.who,"question word in the subject's place"));
 else if(c.subj&&c.subj.pro)subjPre=G.NOK.pre[c.subj.pro];
 else if(c.subj&&!c.imp)G.nokNP(c.subj,to,ctx,res);
 if(c.sadv)res.unshift(G.tok(c.sadv,"sẹzò","sẹzò, maybe; first in the sentence (placement to check)"));
 var tail=function(np){var t=[];if(np.pro)return G.NOK.pre[np.pro];G.nokNP(np,to,ctx,t);return t;};
 if(c.likeCop){if(subjPre)res.push(G.tok(c.subj.src,subjPre.replace(/['’]$/,"")==="mè"?"mè'":subjPre,"subject"));res.push(G.tok("is like","dé","dé: practical likeness, no verb needed (Nùn’kání dé móhóní, her heart is like stone)"));var lt=tail(c.likeCop);if(typeof lt==="string")res.push(G.tok(c.likeCop.src,lt,"pronoun"));else{lt.forEach(function(t){res.push(t);});}return res;}
 if(c.same||c.eq){var np2=c.same||c.eq.np,t2=tail(np2),pre2=subjPre,ng=c.neg?"'èsù":"";if(ng&&/['’]$/.test(pre2))pre2=pre2.slice(0,-1);
  if(c.same){var w2=pre2+ng+"yízòmùyí"+(typeof t2==="string"?t2:"");res.push(G.tok("is the same as",w2,"same as: yí + zòmù + yí (M’yízòmùyínù, we're the same as him)"));}
  else{var ra2=G.word(to,c.eq.adj,"n",ctx);if(!ra2){res.push(G.gap(c.eq.adj,to));return res;}var tv=pre2+ng+G.NOK.tense[c.tense]+"zòmù";if(CAS)tv=tv.replace(/(dạ|ki|bo)zòmù$/,"$1z'");
   res.push(G.tok("is as "+c.eq.adj+" as",tv+"yí"+ra2.w+"yí"+(typeof t2==="string"?t2:""),ra2.why+" · as…as: yí X yí (Nùdạzómùyíshëraiyínù, as strong as him)"));}
  if(typeof t2!=="string")t2.forEach(function(t){res.push(t);});if(c.q)res.push(G.tok("?","kè?","question marker kè, last"));return res;}
 var ALSO=c.also||c.adv.filter(function(a){return G.ALSO.test(a);}).length>0;c.adv=c.adv.filter(function(a){return !G.ALSO.test(a);});
 var neg=c.neg?"'èsù":"",tns=c.imp?"fù":(c.lets||c.modal==="may")?"sẹ":c.modal==="would"?"tá":G.NOK.tense[c.tense],stem,why,src;
 if(c.lets&&!subjPre)subjPre="m'";
 if(c.be||(c.cop!==undefined&&!c.verb)){stem="zòmù";why="ng'zòmù, to be";src=c.tense==="past"?"was":"is";}
 else if(c.verb){if((c.modal==="must"||c.modal==="should")&&!c.verb2){c.verb2=c.verb;c.verbM=c.modal;}
  var h=c.verbM?{e:{w:c.verbM==="must"?"ng'dómé":"ng'dómésí",m:c.verbM==="must"?"to must, to force":"should (ng'dómésí)"}}:G.look(to,c.verb,"v");if(!h&&ctx&&ctx.fill&&to===ctx.home){var nw=ctx.fill(lemmas(c.verb).slice(-1)[0]);if(nw)h={e:{w:"ng'"+nw.replace(/^ng'/,""),m:"new candidate",sec:""},fresh:1};}
  if(!h){res.push(G.gap(c.verb,to));stem=null;}else{stem=h.e.w.replace(/^ng['’]/,"");why="“"+h.e.m+"”";src=c.verbM||c.verb;}}
 if(stem){var pre=subjPre;if(neg&&/['’]$/.test(pre))pre=pre.slice(0,-1);// two glottals meet: one drops
  var gl=/^[aeiouàèìòùáéíóúạẹịọụäëïöü]/i.test(stem)?"'":"";var tnw=tns;if(CAS&&tns==="ki"){tnw="k'";gl="";}var vw=pre+neg+tnw+gl+stem;if(c.modal==="can"){vw=pre+neg+(c.tense==="pres"?"":tnw)+"pó"+gl+stem;why+=" · can: pó- (from ng'pófé) before the stem, as in kùpókhísímè'kè?"+(c.tense==="pres"?"; no dạ, as in the lyric":"");}if(CAS){vw=vw.replace(/'èsù/,"'èz'").replace(/(dạ|ki|bo)zòmù$/,"$1z'");}
  var obF="";if(CAS&&c.obj.length===1&&c.obj[0].pro&&!c.cop&&!c.verb2){obF=G.NOK.pre[c.obj[0].pro];}if(ALSO&&!c.obj.length&&!c.verb2&&!c.cop){obF+="hï";why+=" · also: -hï on the verb (mè'dạtárạhï, I also protect)";}
  res.push(G.tok(src,vw+obF,why+" · "+(subjPre?"pronoun prefix "+subjPre+" + ":"")+(neg?"'èsù (not) + ":"")+(c.imp?"fù- (command)":"tense "+tns+"- ("+({dạ:"present",ki:"past",bo:"future",sẹ:"subjunctive: may, let's (M'sẹpófé, sẹfurúkùrámís)",tá:"conditional: would"})[tns]+")")+(obF?" · object pronoun fused on (casual)":"")+(CAS?" · casual clipping"+(tns==="ki"?" (ki- → k')":""):"")));
  if(c.prog)res[res.length-1].opts[0].why+=" · -ing is plain present in Nọk";
  if(c.verb2){var h2=G.look(to,c.verb2,"v");if(!h2)res.push(G.gap(c.verb2,to));else{var inf=/^ng['’]/.test(h2.e.w)?h2.e.w:"ng'"+h2.e.w;var t2=G.tok("to "+c.verb2,inf,"“"+h2.e.m+"” · second verb stays in the infinitive with ng', after the first (as in 'èsùdạchózai ng'kíwà)");(h2.alts||[]).forEach(function(e){t2.opts.push({w:/^ng['’]/.test(e.w)?e.w:"ng'"+e.w,why:"“"+e.m+"”"});});res.push(t2);}}}
 var thanP=c.pp.filter(function(p){return p.prep==="than";})[0];
 if(c.cop&&c.cop.noun&&!c.cop.adjs.length&&(thanP||/est$/.test(c.cop.noun))){var ra=G.word(to,c.cop.noun,"n",ctx);
  if(!ra)res.push(G.gap(c.cop.noun,to));else if(thanP){var tp=thanP.np;if(tp.pro){res.push(G.tok(c.cop.noun+" than "+tp.src,ra.w+"kó"+G.NOK.pre[tp.pro],ra.why+" · than: kó, joined (Nùdạzómùkèkèkómè', taller than me)"));}
   else{res.push(G.tok(c.cop.noun+" than",ra.w+"kó",ra.why+" · than: kó after the adjective (Nùdạzómùkèkèkómè')"));G.nokNP(tp,to,ctx,res);}}
  else res.push(G.tok(c.cop.noun,ra.w+"shó",ra.why+" · superlative -shó (Nùdạzómùshëraishó, the strongest)"));}
 else if(c.cop)G.nokNP(c.cop,to,ctx,res);
 if(c.wh==="what"&&!c.whSubj)res.push(G.tok("what",G.NOK.wh.what,"question word where the answer goes"));
 c.obj.forEach(function(o){if(CAS&&o.pro&&c.obj.length===1&&!c.cop&&!c.verb2)return;G.nokNP(o,to,ctx,res);});
 c.pp.forEach(function(p){if(p.prep==="than")return;if(p.prep==="like"){p.np.spec=0;p.np.det="";}// similes speak in general: yíno ro
  if(p.prep==="toward"||p.prep==="by"){var tmp=[];if(p.prep==="by"){p.np.det="";p.np.spec=0;}G.nokNP(p.np,to,ctx,tmp);
   if(tmp.length&&tmp[0].kind!=="gap"){if(p.prep==="toward"){var o0=tmp[0].opts[0];if(/Cardinal directions/.test(o0.why))o0.w=o0.w.replace(/'éh$/,"");o0.w="sạ"+(o0.w.charAt(0)==="'"?o0.w:low(o0.w.charAt(0))+o0.w.slice(1));tmp[0].opts[0].why+=" · class 22 sạ- (toward), on the front of the phrase";}
    else{var lt=tmp[tmp.length-1];if(lt.kind!=="gap"){lt.opts[0].w+="wù";lt.opts[0].why+=" · class 16 -wù (by means of)";}}}
   tmp.forEach(function(t){res.push(t);});return;}
  if(p.prep==="in"||p.prep==="to"){var t2=[];G.nokNP(p.np,to,ctx,t2);var hd=t2.filter(function(t){return t.kind!=="gap";}).map(function(t){return t.opts[0].w;}).join(" ");
   if(/(^|\s|ö'z |'z )thá/.test(hd)){t2.forEach(function(t){if(/^thá/.test(t.opts[0].w))t.opts[0].why+=" · thá- already means to/at, so no preposition";res.push(t);});return;}}
  if(p.prep==="without"&&p.np.pro){res.push(G.tok("without "+p.np.src,"'iyèsèmù"+G.NOK.pre[p.np.pro],"without: -sèmù, lacking ('iyèsèmùnù, without him)"));return;}
  var pw=G.NOK.prep[p.prep];if(pw)res.push(G.tok(p.src,pw,"preposition"));else if(p.prep==="to")res.push(G.tok("to","","(to is implied by the order)"));G.nokNP(p.np,to,ctx,res);});
 if(c.wh&&c.wh!=="what"&&c.wh!=="who")res.push(G.tok(c.wh,G.NOK.wh[c.wh],"question word where the answer goes"));
 c.adv.forEach(function(a){var m=G.ADV[a]&&G.ADV[a].nok;var r=m?{w:m,why:"“"+a+"”"}:G.word(to,a.replace(/ly$/,""),"n",ctx);
  if(!m&&r&&/ly$/.test(a)&&!/wù$/.test(r.w))r={w:r.w+"wù",why:r.why+" · class 16 -wù (manner: bèníwù)",lemma:r.lemma};G.out(res,a,r,to,{why:"adverb after the verb"});});
 c.time.forEach(function(t){var NT={tomorrow:"'aikèdíma",today:"dạdíma",yesterday:"kidíma"};var r=NT[t]?{w:NT[t],why:t}:G.word(to,t,"n",ctx);G.out(res,t,r,to,{why:"time word at the end, as in Bofạrùkù 'aikèdíma"});});
 if(ALSO&&(c.obj.length||c.verb2||c.cop)){for(var k=res.length-1;k>=0;k--){if(res[k].kind!=="gap"&&res[k].opts[0].w){res[k].opts[0].w+="hï";res[k].opts[0].why+=" · also: -hï on the end of the clause (búmè'zhawónhï, for the dead too)";break;}}}
 if(c.pol)res.unshift(G.tok("please","Píró,","please"));
 if(c.q){if(CAS){for(var i=res.length-1;i>=0;i--){if(res[i].kind!=="gap"&&res[i].opts[0].w){res[i].opts[0].w+="kè?";res[i].opts[0].why+=" · kè joined (casual question)";return res.filter(function(r){return r.kind==="gap"||r.opts[0].w!=="";});}}}
  res.push(G.tok("?","kè?","question marker kè, last"));}
 return res.filter(function(r){return r.kind==="gap"||r.opts[0].w!=="";});};
// Nọk -bì absolute clause (inventory): "the sun having set, the ritual began" → kairạdíkimạngwébì, wei'ibodạkúmé
G.bi=function(s,ctx){var m=s.match(/^\s*(?:after\s+)?([a-z' ]+?)\s+(?:having\s+([a-z]+)|([a-z]+ing)|([a-z]+ed))\s*,\s*(.+)$/i);if(!m)return null;
 var main=G.run("nok",m[5],ctx);if(!main)return null;var subj=low(m[1]).split(/\s+/),vb=m[2]||m[3]||m[4],tns=m[3]?"dạ":"ki";
 var h=G.look("nok",vb,"v");if(!h)return null;var stem=h.e.w.replace(/^ng['’]/,""),pre;
 if(subj.length===1&&G.SUBJ[subj[0]])pre=G.NOK.pre[G.SUBJ[subj[0]]];
 else{var np=G.np(subj,0,true);if(!np||!np.noun)return null;if(np.det==="def"){np.det="";np.spec=1;}var t=[];G.nokNP(np,"nok",ctx,t);if(t.some(function(x){return x.kind==="gap";}))return null;pre=t.map(function(x){return x.opts[0].w;}).join("");}
 var gl=/^[aeiouàèìòùáéíóúạẹịọụäëïöü]/i.test(stem)?"'":"";var w=pre+tns+gl+stem+"bì,";
 if(main[0]&&main[0].opts&&main[0].opts[0].w){var f=main[0].opts[0].w;if(!/^(Thà|Thá|[A-Z][a-z]*[A-Z])/.test(f))main[0].opts[0].w=f.charAt(0).toLowerCase()+f.slice(1);}w=w.charAt(0)==="'"?w:w.charAt(0).toUpperCase()+w.slice(1);
 return [G.tok(m[1]+" "+(m[2]?"having "+vb:vb),w,"“"+h.e.m+"” · -bì absolute clause: the subject, tense and verb fused, then -bì and a comma (kairạdíkimạngwébì, the sun having set)"+(tns==="dạ"?" · -ing → dạ (weifạhádạnaihírèbì)":""))].concat(main);};
G.run=function(to,s,ctx){if(to==="vx"||to==="vh"){try{G.VL=["nok","urh","sf"];G.LOCCOP=1;G.ORIG=s;var cv=G.parse(G.selPre(s));G.VL=["nok","urh"];G.LOCCOP=0;if(!cv||(!cv.verb&&!cv.be&&!cv.cop))return null;var rv=G.vatra(cv,to);for(var qv=0;qv<rv.length;qv++){if(rv[qv].kind!=="gap"&&rv[qv].opts[0].w){var ov=rv[qv].opts[0];ov.w=ov.w.charAt(0).toUpperCase()+ov.w.slice(1);break;}}rv.grammar=1;return rv;}catch(e){G.VL=["nok","urh"];G.LOCCOP=0;return null;}}
 if(to==="selo"){try{G.VL=["nok","urh","sf"];G.LOCCOP=1;G.ORIG=s;var s2=G.selPre(s),wm=/^\s*where\s+(is|are|was|were)\s+(.+?)\s*\?*\s*$/i.exec(s2);if(wm){var wn=G.np(low(wm[2]).split(/\s+/),0);if(wn&&wn.end===low(wm[2]).split(/\s+/).length){var wo=[];G.selNP(wn,wo,ctx);wo.push(G.tok("where","tsai² u-bi¹","tsai² + u-bi¹, at where: the place word stays where the answer would go, with no ma²"));G.VL=["nok","urh"];G.LOCCOP=0;wo.grammar=1;return wo;}}var cz=G.parse(s2);G.VL=["nok","urh"];G.LOCCOP=0;if(!cz||(!cz.verb&&!cz.be&&!cz.cop))return null;var rz=G.selo(cz,ctx);rz.grammar=1;return rz;}catch(e){G.VL=["nok","urh"];G.LOCCOP=0;return null;}}
 if(G.SFAM[to]){try{G.VL=["nok","urh","sf"];G.LOCCOP=1;G.ORIG=s;s=G.selPre(s);var cs=G.parse(s);if(!cs&&/^\s*(is|are|am|was|were)\s/i.test(s)&&/\?\s*$/.test(s)){var ww=low(s).replace(/[?!.]+\s*$/,"").trim().split(/\s+/),bv=ww.shift(),sn=G.SUBJ[ww[0]]?{end:1}:G.np(ww,0,true);if(sn&&sn.end>=ww.length&&ww.length>1)sn={end:ww.length-1};if(sn&&sn.end<ww.length){cs=G.parse(ww.slice(0,sn.end).join(" ")+" "+bv+" "+ww.slice(sn.end).join(" ")+"?");}}G.VL=["nok","urh"];G.LOCCOP=0;if(!cs||(!cs.verb&&!cs.be&&!cs.cop))return null;var rs=G.sfam(cs,ctx,to);for(var q=0;q<rs.length;q++){if(rs[q].kind!=="gap"&&rs[q].opts[0].w){var oq=rs[q].opts[0];oq.w=oq.w.charAt(0).toUpperCase()+oq.w.slice(1);break;}}rs.grammar=1;return rs;}catch(e){G.VL=["nok","urh"];G.LOCCOP=0;return null;}}
 if(to!=="urh"&&to!=="nok")return null;try{if(to==="nok"){var bb=G.bi(s,ctx);if(bb)return bb;}var c=G.parse(s);if(!c||(!c.verb&&!c.be&&!c.cop))return null;
 if(to==="urh"&&(c.modal==="may"||c.modal==="would"))return null;// no Urhmauuri form yet
 if(to==="urh"&&(c.eq||c.same||c.likeCop||c.pp.some(function(p){return p.prep==="like"||p.prep==="without";})))return null;// no Urhmauuri simile yet
 if(c.modal==="should"&&to==="urh")return null;
 var r=G[to](c,ctx);for(var k=0;k<r.length;k++){if(r[k].kind!=="gap"&&r[k].opts[0].w){var o=r[k].opts[0];o.w=o.w.charAt(0).toUpperCase()+o.w.slice(1);break;}}r.grammar=1;return r;}catch(e){return null;}};
// ---- Stamfaen family grammar (lang-stamfaen-grammar.html; Éné's rulings of 30 Dec 2026) ----
// The sentence is built in Stamfaen, then each word goes to the daughter: inventory form first, else the sound rules (stamfaen core.js).
// Order: SVO; Dorrwfø SOV; Mylzhfã VOS. Particles (ni) + (la lo lu li) sit right before the verb. No person endings.
// Past: the stressed vowel steps round its wheel, then -t / -yd / -et; common verbs are irregular. Present "be" is left out; sal elsewhere.
// Prefixes i- aka- emu- uta- myti- fy- fuse onto the noun; with a pronoun they take its object form. Commands: acute on the last syllable.
G.SFAM={sf:1,rej:1,lyn:1,sha:1,kan:1,myl:1,dor:1};
G.SFP={subj:{"1s":"jek","2":"tho","3s":"hen","3i":"jyn","1p":"bos","2p":"dhi","3p":"hi"},obj:{"1s":"meji","2":"thos","3s":"heni","3i":"jyni","1p":"bono","2p":"dhon","3p":"hing"}};
G.SFIRR={sal:"sod",hab:"hod",gat:"got","kèm":"kid",lim:"laed",seb:"sèd",tok:"tut","lèm":"lid",tak:"tot",taz:"tod","dèng":"did","fèm":"fid",zong:"zud","mèt":"mit",grom:"grud",lum:"lyd",nam:"nod",pen:"pèd",dema:"demod"};
G.SFPRE={in:"i",on:"i",at:"aka",to:"emu",into:"emu",toward:"emu",towards:"emu",from:"uta",with:"myti","for":"fy"};
G.SFDEM={"this":"ha","these":"ha","that":"sa","those":"sa"};
G.sfPast=function(w){if(G.SFIRR[w])return {w:G.SFIRR[w],why:"irregular past"};
 var m=w.match(/ae|[aeèiouy]/);if(!m)return {w:w+"et",why:"past -et"};var v=m[0],F=["i","ae","e","è"],B=["a","o","u","y"],n;
 if(F.indexOf(v)>=0)n=F[(F.indexOf(v)+1)%4];else n=B[(B.indexOf(v)+1)%4];var s=w.slice(0,m.index)+n+w.slice(m.index+v.length);
 var end=/[aeèiouy]$/.test(s)?"t":/(n|r|l|m|k|nd|ng)$/.test(s)?"yd":"et";
 return {w:s+end,why:"past: "+v+" → "+n+" on its wheel, then -"+end};};
G.sfCmd=function(w){var m=w.match(/(ae|aa|ée|ii|oo|uu|yy|[aeèêiouyøɯʊwã])([^aeèêiouyøɯʊwã]*)$/);if(!m)return w;var v=m[1],a={a:"á",e:"é","è":"é","ê":"é",i:"í",o:"ó",u:"ú",y:"ý",ae:"áe","ø":"ǿ",aa:"áa","ée":"ée",ii:"íi",oo:"óo",uu:"úu",yy:"ýy","ã":"ã́",w:"ẃ","ɯ":"ɯ́","ʊ":"ʊ́"}[v]||v;return w.slice(0,m.index)+a+m[2];};
// daughters: inventory form of each Stamfaen word, else the sound rules
G.sfMap={};
G.sfConv=function(to,w,m){if(to==="sf"||!w)return {w:w,rule:0};var M=G.sfMap[to];
 if(!M&&D[to]){M=G.sfMap[to]={};D[to].list.forEach(function(e){var x=/Stamfaen (\S+)$/.exec(e.sec||"");if(!x)return;var k=x[1].replace(/^[~-]|-$/g,"");if(!M[k+"|"+e.m])M[k+"|"+e.m]=e.w;if(!M[k])M[k]=e.w;});}
 if(M&&m&&M[w+"|"+m])return {w:M[w+"|"+m],rule:0};if(M&&M[w])return {w:M[w],rule:0};
 var S=typeof SF!=="undefined"?SF:(typeof window!=="undefined"&&window.SF);if(S&&S.derive){try{var d=S.derive(w,to);if(d&&d.w)return {w:d.w,rule:1};}catch(e){}}
 return {w:w,rule:1};};
G.sfWord=function(x,kind,ctx){var h=G.look("sf",x,kind)||(kind==="v"?G.look("sf",x,"n"):null);if(h&&h.lemma!==x&&IRR[x]!==h.lemma&&(h.lemma.length<4||G.PREP[h.lemma]))h=null;if(!h){var bw=D.sf&&D.sf.byW.get(low(x));if(bw&&bw.length)return {w:bw[0].w,m:bw[0].m,why:"already a Stamfaen word: “"+bw[0].m+"”"};var om=G.ORIG&&G.ORIG.match(new RegExp("(^|[^\\p{L}])("+x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")(?=$|[^\\p{L}])","iu"));if(om&&/^\p{Lu}/u.test(om[2])&&(om.index>0||om[1].length>0))return {w:om[2],name:1,why:"a name, kept as it is"};return null;}return {w:h.e.w.replace(/^-|-$/g,""),m:h.e.m,why:"“"+h.e.m+"”"};};
G.sfFix=function(c){// "for X", "of X", "at X" that the shared reader left as loose words
 var a=c.adv,keep=[];for(var i=0;i<a.length;i++){if((/^(for|of|at)$/.test(a[i])||G.PREP[a[i]])&&a[i+1]){var np=G.OBJ[a[i+1]]&&!a[i+2]?{pro:G.OBJ[a[i+1]],src:a[i+1],end:i+2}:G.np(a,i+1);if(np){c.pp.push({prep:a[i],np:np,src:a[i]});i=np.end-1;continue;}}keep.push(a[i]);}c.adv=keep;};
G.sfNP=function(n,role,out,pre,ctx,flag){// tokens in Stamfaen; pre = prefix (i, emu…) fused on the first word
 var id=G._np=(G._np||0)+1;
 if(n.pro){var p=(pre?G.SFP.obj:role==="O"?G.SFP.obj:G.SFP.subj)[n.pro];out.push({r:role,np:id,head:1,flag:flag,npre:pre,src:n.src,sf:(pre||"")+p,base:p,pre:pre,pro:n.pro,why:(pre?"prefix "+pre+"- + the object form":role==="O"?"object form":"subject form")});return;}
 var oi=(n.words||[]).indexOf("of");if(oi>0&&oi<n.words.length-1&&flag!=="gen"){var n1=G.np(n.words.slice(0,oi),0),n2=G.np(n.words.slice(oi+1),0);if(n1&&n2){n1.det=n.det;n1.poss=n.poss;n1.spec=n.spec;G.sfNP(n1,role,out,pre,ctx,flag);out.push({r:role,src:"of",sf:"byn",byn:1,why:"byn, of: between the two nouns"});G.sfNP(n2,role,out,null,ctx,"gen");return;}}
 var T=[];if(!pre){if(n.det==="def")T.push({sf:"ti",def:1,src:"the",why:"ti, the (for precision)"});else if(n.det===""&&n.spec&&!n.poss)T.push({sf:"ta",src:"a",why:"ta, a"});}
 if(G.SFDEM[n.det])T.push({sf:G.SFDEM[n.det],src:n.det,why:G.SFDEM[n.det]==="ha"?"ha, this (near)":"sa, that (far)"});
 if(n.poss)T.push({sf:"na"+G.SFP.subj[n.poss],poss:n.poss,src:"of "+n.poss,why:"na- + the subject pronoun, before the noun"});
 (n.adjs||[]).forEach(function(a){var r=G.sfWord(a,"n",ctx);T.push(r?{sf:r.w,m:r.m,src:a,why:r.why+" · describing words go before the noun"}:{gap:a});});
 var PP={mine:"1s",yours:"2",hers:"3s",ours:"1p",theirs:"3p"}[n.noun];if(PP&&!n.adjs.length){T.push({sf:"na"+G.SFP.subj[PP],poss:PP,head:1,src:n.noun,why:"na- + the subject pronoun: the possessive standing alone"});}
 else if(n.noun){var r=G.sfWord(n.noun,"n",ctx);var pl=lemmas(n.noun).length>1&&/s$/.test(n.noun)&&G.look("sf",lemmas(n.noun)[1],"n");T.push(r?{sf:r.w,m:r.m,name:r.name,head:1,src:n.noun,why:r.why+(pl?" · a plain noun covers one or many":"")}:{gap:n.noun,head:1});}
 if(pre){var k=T.findIndex(function(t){return !t.gap&&!/^(ti|ta)$/.test(t.sf);});if(k>=0){T[k].pre=pre;T[k].base=T[k].sf;T[k].sf=pre+T[k].sf;T[k].why="prefix "+pre+"- fused on · "+T[k].why;}}
 T.forEach(function(t){t.r=role;t.np=id;t.npre=pre;t.flag=flag;out.push(t);});};
G.sfam=function(c,ctx,to){var X=[];G.sfFix(c);
 var whSubj=c.whSubj||(c.wh==="what"&&!c.subj&&!c.imp);
 // subject
 if(whSubj)X.push({r:"S",src:c.wh,sf:c.wh==="who"?"vanggi":"vinggi",why:"question word in the subject's place"});
 else if(c.subj&&!c.imp)G.sfNP(c.subj,"S",X,null,ctx);
 // question words that lead
 var Q={when:["venggi","when"],why:["vaenggi","why"],how:["vynggi","how"]}[c.wh];if(Q)X.push({r:"Q",src:c.wh,sf:Q[0],why:"question word, first"});
 // particles
 if(c.neg)X.push({r:"P",tp:"ni",src:c.neg,sf:"ni",why:"ni, not: before the tense particle"});
 var cop=c.be||(c.cop!==undefined&&!c.verb);
 var tp=c.prog?"lo":c.tense==="fut"?"lu":c.modal==="would"?"li":(cop&&c.neg&&c.tense==="pres")?"la":"";
 if(tp)X.push({r:"P",tp:tp,src:{lo:"(-ing)",lu:"will",li:"would",la:"(emphasis)"}[tp],sf:tp,why:{lo:"lo, continuous",lu:"lu, future",li:"li, conditional",la:"la, emphatic present (sal needs it with not)"}[tp]});
 // verb
 if(cop){if(c.tense==="past")X.push({r:"V",src:"was",sf:"sod",why:"sal, past sod"});else if(tp||c.neg)X.push({r:"V",src:"be",sf:"sal",why:"sal, to be: back with not and other tenses"});}
 else if(c.verb){var vs=[];if(c.modal==="can")vs.push("can");vs.push(c.verb);if(c.verb2)vs.push(c.verb2);
  vs.forEach(function(v,i){var h=v==="can"?{w:"pen",m:"to be able",why:"“to be able”"}:G.sfWord(v,"v",ctx);if(!h){X.push({r:"V",gap:v});return;}
   var w=h.w,why=h.why+(i>0?" · after it the next verb stays bare":"");
   if(i===0&&c.tense==="past"&&!c.prog){var p=G.sfPast(w);w=p.w;why+=" · "+p.why;}
   if(c.imp&&i===vs.length-1){var cmdBase=w;w=G.sfCmd(w);why+=" · a command: stress and an acute on the last syllable";}
   X.push({r:"V",src:v,sf:w,base:(c.imp&&i===vs.length-1)?cmdBase:undefined,cmd:(c.imp&&i===vs.length-1)?1:0,m:h.m,why:why});});}
 // objects, complement
 if(c.wh==="who"&&!whSubj)X.push({r:"O",src:"whom",sf:"vanggin",why:"question word in the object's place, with -n"});
 if(c.wh==="what"&&!whSubj&&!cop)X.push({r:"O",src:"what",sf:"vinggin",why:"question word in the object's place, with -n"});
 c.obj.forEach(function(o){G.sfNP(o,"O",X,null,ctx);});
 if(c.cop)G.sfNP(c.cop,"O",X,null,ctx,"cop");
 // adverbs: very follows; others after the object
 c.adv.forEach(function(a){if(/^(very|so|so much|very much)$/.test(a)){X.push({r:"O",src:a,sf:"venza",why:"venza, very: after the word"});return;}var r=G.sfWord(a.replace(/ly$/,""),"n",ctx)||G.sfWord(a,"n",ctx);X.push(r?{r:"X",src:a,sf:r.w,m:r.m,why:r.why}:{r:"X",gap:a});});
 // place and direction after the object
 if(c.wh==="where"){var mo=c.verb&&G.MOTION.test(c.verb);X.push({r:"X",src:"where",sf:(mo?"emu":"i")+"vanpi",why:"vanpi, where, takes the prefixes: "+(mo?"emu- (to where)":"i- (in where)")});}
 c.pp.forEach(function(p){var pre=G.SFPRE[p.src]||G.SFPRE[p.prep];
  if(p.prep==="like"||p.src==="like"){X.push({r:"X",src:"like",sf:"nze",why:"nze, like, as"});G.sfNP(p.np,"X",X,null,ctx);return;}
  if(p.src==="of"||p.prep==="of"){X.push({r:"X",src:"of",sf:"byn",byn:1,why:"byn, of: between the two nouns"});G.sfNP(p.np,"X",X,null,ctx,"gen");return;}
  if(!pre){X.push({r:"X",gap:p.src});G.sfNP(p.np,"X",X,null,ctx);return;}
  G.sfNP(p.np,"X",X,pre,ctx);});
 c.time.forEach(function(t){var r=G.sfWord(t,"n",ctx);X.push(r?{r:"X",src:t,sf:r.w,m:r.m,why:r.why}:{r:"X",gap:t});});
 if(c.q&&!c.wh)X.push({r:"E",src:"?",sf:"ga",why:"ga, yes or no, at the end"});
 // order for the language
 var g=function(r){return X.filter(function(t){return t.r===r;});},ord;
 if(to==="dor")ord=g("Q").concat(g("S"),g("O"),g("X"),g("P"),g("V"),g("E"));
 else if(to==="myl")ord=g("Q").concat(g("P"),g("V"),g("O"),g("X"),g("S"),g("E"));
 else ord=g("Q").concat(g("S"),g("P"),g("V"),g("O"),g("X"),g("E"));
 var orderWhy={dor:" · Dorrwfø order: subject, object, verb",myl:" · Mylzhfã order: verb, object, subject"}[to]||"";
 // into the language
 var res=[];if(to==="sf"){ord.forEach(function(t,i){res.push(t.gap?G.gap(t.gap,to):G.tok(t.src,t.sf,t.why+(i===0?orderWhy:"")));});}
 else res=G.sfDaughter(to,ord,c,orderWhy);
 if(c.q&&res.length){var L=res[res.length-1];if(L.opts&&L.opts[0])L.opts[0].w+="?";}
 return res;};


// ---- Selo grammar (Selo inventory: SVO like Mandarin; particles; owned de¹ owner; in¹ plural; falling-tone commands) ----
G.SELP={"1s":"e¹","2":"tu¹","3s":"la¹","3i":"la¹","1p":"e¹ in¹","2p":"tu¹ in¹","3p":"la¹ in¹"};
G.SELNUM={zero:"ne²",one:"i²",two:"sho²",three:"sam²",four:"fen²",five:"chan²",six:"ho²",seven:"tsi²",eight:"beng²",nine:"nau²",ten:"da²",hundred:"ten²",thousand:"fem²"};
G.SELSTATE=/^(wet|dry|hot|cold|warm|cool|full|empty|still|calm|sick|tired|hungry|awake|asleep)$/;
G.SELLONG=/^(book|books|spear|spears|sword|swords|stick|road|river|rope|cloth|paper|page|map|letter|scroll|staff|wand|blade|knife|arrow|bridge|path|street)$/;
G.selFall=function(w){return w.split(" ").map(function(x){return x.split("-").map(function(y){return y.replace(/[¹²³]+$/,"")+"³";}).join("-");}).join(" ");};
G.selWord=function(x){var ls=lemmas(x);if(IRR[x]&&ls.indexOf(IRR[x])<0)ls.splice(1,0,IRR[x]);for(var i=0;i<ls.length;i++){var c=enLook("selo",ls[i]);if(!c)continue;for(var j=0;j<c.length;j++){var e=c[j].e;if(/^Phrasebook/.test(e.sec))continue;if(ls[i]!==x&&IRR[x]!==ls[i]&&(ls[i].length<3||G.PREP[ls[i]]))continue;return {w:e.w,m:e.m,why:"“"+e.m+"”"};}}
 var bw=D.selo&&D.selo.byW.get(low(x));if(bw&&bw.length)return {w:bw[0].w,m:bw[0].m,why:"already a Selo word: “"+bw[0].m+"”"};
 var om=G.ORIG&&G.ORIG.match(new RegExp("(^|[^\\p{L}])("+x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")(?=$|[^\\p{L}])","iu"));if(om&&/^\p{Lu}/u.test(om[2])&&(om.index>0||om[1].length>0))return {w:om[2],why:"a name, kept as it is"};return null;};
G.selNP=function(n,out,ctx){// one noun phrase, as Selo tokens
 if(n.pro){out.push(G.tok(n.src,G.SELP[n.pro],"the same form for subject and object"+(n.pro==="1p"?" · e¹ in¹ is “we” without you; no¹ is “we” with you":/p$/.test(n.pro)?" · in¹, the plural marker, after the word":"")));return;}
 var oi=(n.words||[]).indexOf("of");if(oi>0&&oi<n.words.length-1){var n1=G.np(n.words.slice(0,oi),0),n2=G.np(n.words.slice(oi+1),0);if(n1&&n2){n1.det=n.det;G.selNP(n1,out,ctx);out.push(G.tok("of","de¹","de¹, of: the thing owned comes first, then de¹, then the owner"));G.selNP(n2,out,ctx);return;}}
 if(G.SELDEM&&G.SELDEM[n.det])out.push(G.tok(n.det,G.SELDEM[n.det],G.SELDEM[n.det]==="hi¹"?"hi¹, this, before the noun":"hu¹, that, before the noun"));
 var pre=[],post=[],num=null,very=false;(n.adjs||[]).forEach(function(a){if(a==="very"){very=true;return;}if(G.SELNUM[a]){num=a;return;}
  var r=G.selWord(a);if(!r){pre.push(G.gap(a,"selo"));return;}var w=very?r.w+" "+r.w:r.w,why=r.why+(very?" · said twice: doubling a describing word makes it “very”":"");very=false;
  if(G.SELSTATE.test(a))post.push(G.tok(a,w,why+" · a state word (wet, hot, cold…) goes after the noun"));else pre.push(G.tok(a,w,why+" · describing words go before the noun"));});
 var head=null,plural=false;if(n.noun){if(G.SELNUM[n.noun]&&!n.adjs.length){out.push(G.tok(n.noun,G.SELNUM[n.noun],"number"));return;}
  var r=G.selWord(n.noun);plural=(lemmas(n.noun).length>1&&/s$/.test(n.noun)&&!/ss$/.test(n.noun))||/^(children|people|men|women|feet|teeth|mice|geese)$/.test(n.noun);head=r?G.tok(n.noun,r.w,r.why):G.gap(n.noun,"selo");}
 if(num){var cl=head&&head.opts[0]&&/People|family/i.test(((D.selo.byW.get(low(head.opts[0].w))||[{}])[0].sec||""))?"ren¹":G.SELLONG.test(n.noun||"")?"tsi¹":"ko¹";
  out.push(G.tok(num,G.SELNUM[num],"number, before the classifier"));out.push(G.tok("(counter)",cl,{"ren¹":"ren¹, the counter for living beings","tsi¹":"tsi¹, the counter for flat or long things","ko¹":"ko¹, the general counter"}[cl]));plural=false;}
 pre.forEach(function(t){out.push(t);});if(head)out.push(head);post.forEach(function(t){out.push(t);});
 if(plural)out.push(G.tok("(many)","in¹","in¹, the plural marker, after the noun"));
 if(n.poss)out.push(G.tok("of "+n.poss,"de¹ "+G.SELP[n.poss],"de¹ + the owner, after the thing owned"));};
G.SELDEM={"this":"hi¹","these":"hi¹","that":"hu¹","those":"hu¹"};
G.selo=function(c,ctx){var out=[],WH={who:"kwi¹",whom:"kwi¹",what:"kwo¹",where:"u-bi¹",when:"kwan¹",why:"ku-ro¹",how:"kwo-mo¹"},gx=function(w){if(WH[w]){out.push(G.tok(w,WH[w],"question word: it stays where the answer would go, as in Mandarin, with no ma²"));return;}out.push(G.gap(w,"selo"));};G.sfFix(c);
 var isAdj=function(n){return n&&!n.pro&&!n.spec&&!n.det&&!n.poss&&!(lemmas(n.noun||"").length>1&&/s$/.test(n.noun||""));};
 // subject
 if(c.wh==="who"&&c.whSubj)gx("who");else if(c.subj&&!c.imp)G.selNP(c.subj,out,ctx);
 c.time.forEach(function(t){var r=G.selWord(t);out.push(r?G.tok(t,r.w,r.why+" · time words go before the verb"):G.gap(t,"selo"));});
 if(/^(when|why|how)$/.test(c.wh||""))gx(c.wh);
 if(c.neg)out.push(G.tok(c.neg,"ma³","ma³, not, before the verb"));
 // place: tsai² + place, before the verb (Mandarin 在)
 var goal=[],withs=[],rest=[];c.pp.forEach(function(p){var pr=p.src&&p.src!=="(to)"?p.src:p.prep;
  if(/^(in|at|on|inside)$/.test(pr)){out.push(G.tok(pr,"tsai²","tsai², at or in: the place goes before the verb"));G.selNP(p.np,out,ctx);}
  else if(/^(to|into|toward|towards|\(to\))$/.test(pr)||p.src==="(to)")goal.push(p);else if(pr==="with")withs.push(p);else if(pr==="from"){out.push(G.tok("from","a¹","a¹, from: the place goes before the verb, like tsai²"));G.selNP(p.np,out,ctx);}else rest.push(p);});
 if(c.wh==="where"&&!c.verb)gx("where");
 var cop=c.be||(c.cop!==undefined&&!c.verb);
 if(cop){if(c.cop&&isAdj(c.cop)){var r=G.selWord(c.cop.noun),very=c.adv.indexOf("very")>=0;out.push(r?G.tok(c.cop.noun,very?r.w+" "+r.w:r.w,r.why+" · a describing word acts as the verb, with no sum¹"+(very?" · said twice for “very”":"")):G.gap(c.cop.noun,"selo"));c.adv=c.adv.filter(function(a){return a!=="very";});}
  else if(c.cop){out.push(G.tok("is","sum¹","sum¹, to be"));G.selNP(c.cop,out,ctx);}
  else if(c.wh==="what"||c.wh==="who"){out.push(G.tok("is","sum¹","sum¹, to be"));gx(c.wh);} }
 else if(c.verb){if(c.prog&&!out.some(function(t){return t.opts[0]&&t.opts[0].w==="tsai²";}))out.push(G.tok("(-ing)","tsai²","tsai², ongoing: before the verb"));else if(c.prog)out.filter(function(t){return t.opts[0]&&t.opts[0].w==="tsai²";})[0].opts[0].why+=" · one tsai² also covers “ongoing”";
  var vs=[];if(c.modal==="can")vs.push("can");vs.push(c.verb);if(c.verb2)vs.push(c.verb2);
  vs.forEach(function(v,i){var r=G.selWord(v);if(!r){gx(v);return;}var w=r.w,why=r.why;if(c.imp&&i===vs.length-1){w=G.selFall(w);why+=" · a command: every syllable takes the falling tone ³";}out.push(G.tok(v,w,why));
   if(i===0&&G.SELEVER)out.push(G.tok("ever","he³","he³, ever (have done it before): after the verb"));
   else if(i===0&&c.tense==="past"&&!c.prog)out.push(G.tok("(done)","tso²","tso², done: after the verb"));});
  if(c.tense==="fut")out[out.length-1].opts[0].why+=" · Selo has no future particle on record, so the time is left to context";
  goal.forEach(function(p){G.selNP(p.np,out,ctx);out[out.length-1].opts[0]&&(out[out.length-1].opts[0].why+=" · where to: right after the verb, no word for “to”");});
  if(c.wh==="what"&&!c.whSubj)gx("what");if(c.wh==="who"&&!c.whSubj)gx("whom");
  c.obj.forEach(function(o){G.selNP(o,out,ctx);});}
 withs.forEach(function(p){out.push(G.tok("with","kum¹","kum¹, with"));G.selNP(p.np,out,ctx);});
 rest.forEach(function(p){gx(p.src||p.prep);G.selNP(p.np,out,ctx);});
 c.adv.forEach(function(a){if(a==="ever")return;var r=G.selWord(a.replace(/ly$/,""))||G.selWord(a);out.push(r?G.tok(a,r.w,r.why):G.gap(a,"selo"));});
 if(c.wh==="where"&&c.verb){if(G.MOTION&&G.MOTION.test(c.verb))gx("where");else{var vi=-1;for(var k=0;k<out.length;k++){if(out[k].src===c.verb){vi=k;break;}}var tw=G.tok("where","tsai² u-bi¹","tsai² + u-bi¹, at where: before the verb, like any place");if(vi<0)out.push(tw);else out.splice(vi,0,tw);}}
 if(c.q&&!c.wh)out.push(G.tok("?","ma²","ma², the question particle, last"));
 if(c.imp&&c.neg){} return out;};
G.isVerb.selo=function(){return true;};
// English the Selo reader takes more easily: "the child's mother" → "the mother of the child"; "have you seen" → "did you see"
G.selPre=function(s){G.SELEVER=/\b(ever|never)\b/i.test(s);var base=function(x){x=low(x);var X={paid:"pay",said:"say",laid:"lay",sought:"seek",bought:"buy",brought:"bring",thought:"think",caught:"catch",taught:"teach",fought:"fight",sold:"sell",told:"tell",heard:"hear",kept:"keep",slept:"sleep",felt:"feel",left:"leave",met:"meet",read:"read",won:"win",lost:"lose",built:"build",sent:"send",spent:"spend",found:"find",held:"hold",stood:"stand",understood:"understand",broken:"break",spoken:"speak",written:"write",eaten:"eat",fallen:"fall",forgotten:"forget",chosen:"choose",driven:"drive",ridden:"ride",risen:"rise",hidden:"hide",flown:"fly",drawn:"draw",known:"know",grown:"grow",thrown:"throw",shown:"show",sworn:"swear",worn:"wear",torn:"tear",born:"bear",done:"do",gone:"go",been:"be",seen:"see",begun:"begin",sung:"sing",swum:"swim",drunk:"drink",run:"run",come:"come",become:"become"}[x];if(X)return X;if(IRR[x])return IRR[x];var l=lemmas(x);for(var i=1;i<l.length;i++)if(G.selWord(l[i]))return l[i];return l[1]||x;};
 s=s.replace(/\b(the\s+|a\s+)?([\p{L}-]+)['’]s\s+([\p{L}-]+)/giu,function(m,d,o,t){return "the "+t+" of "+(d||"")+o;});
 s=s.replace(/^(\s*)(have|has)\s+(i|you|he|she|it|we|they|the\s+[\p{L}-]+|[\p{L}-]+)\s+(ever\s+)?([\p{L}-]+)/iu,function(m,sp,h,sub,ev,v){return sp+"did "+sub+" "+base(v)+(ev?" __EVER__":"");});
 s=s.replace(/\b(i|you|he|she|it|we|they)\s+(have|has)\s+(ever\s+|never\s+)?([\p{L}-]+(ed|en|wn|ne|lt|pt|ght|id|ung|um|ook|ade|ard|ot|eft|ent|ew|ole|oke))\b/giu,function(m,sub,h,ev,v){return sub+(ev&&/never/i.test(ev)?" did not ":" did ")+(ev&&/ever/i.test(ev)&&!/never/i.test(ev)?"ever ":"")+base(v);});
 s=s.replace(/\s*__EVER__/g,"").replace(/\s+ever\b/gi,"").replace(/\bnever\b/gi,"not");
 return s;};

// ---- Vatraxu and Vatrahu grammar (Vatraxu inventory A1.6, A2.7, C2–C4: SVO; -n/-un and -lu on pronouns; Te-/Osh-; -hi; -ti) ----
G.VXP={vx:{"1s":"ta","2":"ra","3s":"la","3i":"ka","1p":"taal","2p":"raal","3p":"laara"},vh:{"1s":"ta","2":"ra","3s":"la","3i":"ka","1p":"taal","2p":"raal","3p":"laar"}};
G.VXNUM={vx:{zero:"naeq",one:"kem",two:"sho",three:"thae",four:"phel",five:"qan",six:"xoz",seven:"vul",eight:"baeng",nine:"nava",ten:"dax",hundred:"tel",thousand:"phaem"},vh:{zero:"naek^",one:"kem",two:"sho",three:"thae",four:"vel",five:"kan",six:"hoth",seven:"vul",eight:"paeng",nine:"nava",ten:"taħ",hundred:"tel",thousand:"vaem"}};
G.VXDEM={vx:{"this":"xi","these":"xi","that":"xu","those":"xu"},vh:{"this":"hi","these":"hi","that":"hu","those":"hu"}};
G.vxObj=function(w){return w+(/[aeiouəæ]$/.test(w)?"n":"un");};
G.vxWord=function(to,x){var ls=lemmas(x);if(IRR[x]&&ls.indexOf(IRR[x])<0)ls.splice(1,0,IRR[x]);for(var i=0;i<ls.length;i++){var c=enLook(to,ls[i]);if(!c)continue;for(var j=0;j<c.length;j++){var e=c[j].e;if(/^Phrasebook/.test(e.sec))continue;if(ls[i]!==x&&IRR[x]!==ls[i]&&(ls[i].length<3||G.PREP[ls[i]]))continue;return {w:e.w,m:e.m,why:"“"+e.m+"”"};}}
 var bw=D[to]&&D[to].byW.get(low(x));if(bw&&bw.length)return {w:bw[0].w,m:bw[0].m,why:"already a "+LANGS[to]+" word: “"+bw[0].m+"”"};return null;};
G.vxNP=function(to,n,role,out){var P=G.VXP[to];
 if(n.pro){var b=P[n.pro],w=role==="O"?G.vxObj(b):b;out.push(G.tok(n.src,w,role==="O"?"the object form: -n after a vowel, -un after a consonant":"pronoun"+(n.pro==="1p"?" · taal is “we” without you; "+(to==="vx"?"tuxaem":"tuʕaesh")+" is “we” with you":"")));return;}
 var oi=(n.words||[]).indexOf("of");if(oi>0&&oi<n.words.length-1){var n1=G.np(n.words.slice(0,oi),0),n2=G.np(n.words.slice(oi+1),0);if(n1&&n2){n1.det="";n2.det="";var A=[],B=[];G.vxNP(to,n1,role,A);G.vxNP(to,n2,"S",B);
   var a=A[A.length-1],b=B[B.length-1];if(a&&b&&a.opts[0]&&b.opts[0]){A.slice(0,-1).forEach(function(t){out.push(t);});var fw=a.opts[0].w+"ma"+b.opts[0].w,fwhy="-ma-, of: the two nouns fused, the thing first (as in OlAshraamalumeJangshe)";if(n.det==="def"){fw=to==="vx"?"Te"+fw.charAt(0).toUpperCase()+fw.slice(1):"Osh"+low(fw);fwhy+=" · "+(to==="vx"?"Te-":"Osh-")+", the, once, on the front";}out.push(G.tok(a.src+" of "+b.src,fw,fwhy));return;}}}
 if(n.poss)out.push(G.tok("of "+n.poss,P[n.poss]+"lu","-lu, the possessive on the pronoun"));
 if(G.VXDEM[to][n.det])out.push(G.tok(n.det,G.VXDEM[to][n.det],"this or that, before the noun"));
 var num=null;(n.adjs||[]).forEach(function(a){if(G.VXNUM[to][a]){num=a;return;}var r=G.vxWord(to,a);out.push(r?G.tok(a,r.w,r.why+" · describing words go before the noun, as the first root of a compound does"):G.gap(a,to));});
 if(num)out.push(G.tok(num,G.VXNUM[to][num],"number, before the noun"));
 if(!n.noun)return;if(G.VXNUM[to][n.noun]&&!(n.adjs||[]).length){out.push(G.tok(n.noun,G.VXNUM[to][n.noun],"number"));return;}
 var r=G.vxWord(to,n.noun);if(!r){out.push(G.gap(n.noun,to));return;}var w=r.w,why=r.why;
 var pl=(lemmas(n.noun).length>1&&/s$/.test(n.noun)&&!/ss$/.test(n.noun))||/^(children|people|men|women|feet|teeth|mice)$/.test(n.noun);
 if(pl&&!num){w+="hi";why+=" · -hi, the plural";}
 if(n.det==="def"&&!n.poss){if(to==="vx"){w="Te"+w.charAt(0).toUpperCase()+w.slice(1);why+=" · Te-, the, fused to the front (TeDrona, the Desert)";}else{w="Osh"+low(w);why+=" · Osh-, the, fused to the front (Oshnalani, the Fall)";}}
 out.push(G.tok(n.noun,w,why));};
G.vatra=function(c,to){var out=[],gx=function(w){out.push(G.gap(w,to));};G.sfFix(c);
 if(c.obj.length===1&&/^(before|after|behind|above|below|under|over|beside)$/.test(c.obj[0].noun)&&c.adv[0]&&G.OBJ[c.adv[0]]){c.pp.push({prep:c.obj[0].noun,src:c.obj[0].noun,np:{pro:G.OBJ[c.adv[0]],src:c.adv[0]}});c.obj=[];c.adv=c.adv.slice(1);}
 if(c.verb&&/^trust/.test(c.verb)){c.pp=c.pp.filter(function(p){if((p.src||p.prep)==="in"){c.obj.push(p.np);return false;}return true;});}
 var subj=[];if(c.subj&&!c.imp)G.vxNP(to,c.subj,"S",subj);
 if(c.q&&!c.wh){var sp=subj.length===1&&c.subj.pro;if(sp){subj[0].opts[0].w+="ti";subj[0].opts[0].why+=" · -ti, the question clitic on the pronoun";}}
 out=out.concat(subj);if(c.wh==="who"&&c.whSubj)gx("who");
 if(c.neg)gx(c.neg);
 var cop=c.be||(c.cop!==undefined&&!c.verb);
 if(cop){if(c.cop){var cp=[];G.vxNP(to,c.cop,"C",cp);if(cp[0])cp[0].opts[0]&&(cp[0].opts[0].why+=" · no word for “to be” is on record, so it is left out");out=out.concat(cp);}}
 else if(c.verb){var vs=[];if(c.modal==="can")vs.push("can");vs.push(c.verb);if(c.verb2)vs.push(c.verb2);
  vs.forEach(function(v,i){var r=G.vxWord(to,v);if(!r){gx(v);return;}out.push(G.tok(v,r.w,r.why+(c.imp&&i===0?" · a command: the bare verb first (Veth kol taalun, bow before us!)":"")+(i===0&&c.tense!=="pres"?" · no tense ending is on record, so the verb stays bare":"")));});
  if(c.wh==="what"&&!c.whSubj)gx("what");if(c.wh==="who"&&!c.whSubj)gx("whom");
  c.obj.forEach(function(o){G.vxNP(to,o,"O",out);});}
 c.pp.forEach(function(p){var pr=p.src&&p.src!=="(to)"?p.src:p.prep;if(/^(in|inside|into)$/.test(pr)){out.push(G.tok(pr,"ith","ith, in, before its noun"));var t=[];G.vxNP(to,p.np,"X",t);out=out.concat(t);return;}
  var rp=G.vxWord(to,pr);if(rp)out.push(G.tok(pr,rp.w,rp.why+" · before its noun"));else gx(pr);G.vxNP(to,p.np,p.np&&p.np.pro?"O":"X",out);});
 c.adv.forEach(function(a){var r=G.vxWord(to,a.replace(/ly$/,""))||G.vxWord(to,a);out.push(r?G.tok(a,r.w,r.why):G.gap(a,to));});
 c.time.forEach(function(t){var r=G.vxWord(to,t);out.push(r?G.tok(t,r.w,r.why):G.gap(t,to));});
 if(c.wh&&!(c.wh==="who"&&c.whSubj)&&!/^(what|who)$/.test(c.wh))gx(c.wh);
 return out;};
// ---- the daughters' own grammar, on top of the Stamfaen sentence (from each daughter's page) ----
G.SFEND={i:["i","ni"],aka:["ak","nak"],emu:["em","nem"],uta:["ut","nut"],myti:["mi","mi"],fy:["fi","fi"]};
G.DOREND={i:["i","ni"],aka:["ak","nak"],emu:["em","nem"],uta:["wt","nwt"],myti:["mi","mi"],fy:["fi","fi"]};
G.DORPRO={"1s":["jek","jeksi","jekʊm","jekørh"],"2":["þo","þosi","þoʊm","þɵrh"],"3s":["hen","hensi","henʊm","henørh"],"3i":["jʊn","jʊnsi","jʊnum","jʊnørh"],"1p":["βos","βossi","βosʊm","βosørh"],"2p":["ði","ðisi","ðiʊm","ðiørh"],"3p":["hi","hisi","hiʊm","hiørh"]};
G.LYNPRO={"1s":["djek","meji"],"2":["so","sos"],"3s":["hen","heni"],"3i":["djyn","djyni"],"1p":["mbos","mbono"],"2p":["di","don"],"3p":["hi","hing"]};
G.lenV=function(w){var m=w.match(/(aa|ée|ii|oo|uu|yy|[aeiouyêèé])([^aeiouyêèé]*)$/);if(!m||m[1].length>1)return w;var L={a:"aa",e:"ée","ê":"ée","è":"ée","é":"ée",i:"ii",o:"oo",u:"uu",y:"yy"}[m[1]];return w.slice(0,m.index)+L+m[2];};
G.dorFuse=function(a,b){var k=a+b,F={aa:"ɤ",ii:"ɪ",oo:"œ","oø":"ɵ","oɔ":"ɵ"};if(F[k])return F[k];if(/^[ɯʊw][ɯʊw]$/.test(k))return "u";return null;};
G.sfDaughter=function(to,ord,c,orderWhy){var LY=/^(lyn|sha|kan)$/.test(to),VOW=/[aeiouyêèéøɯʊwɵɤœɪ]$/;
 var conv=function(w,m){return G.sfConv(to,w,m);};
 var it=ord.map(function(t){if(t.gap)return {gap:t.gap,t:t,src:t.gap};var b=(t.pre||t.cmd)?t.base:t.sf,cv=t.name?{w:b,rule:0}:conv(b,t.m),why=t.why;if(cv.rule&&cv.w!==b)why+=" · daughter form worked out by rule from Stamfaen "+b;return {t:t,w:cv.w,why:why,src:t.src};});
 var nps={};it.forEach(function(x){if(x.t.np){(nps[x.t.np]=nps[x.t.np]||[]).push(x);}});
 var genNext=false;
 it.forEach(function(x,i){var t=x.t;if(x.gap)return;
  // pronouns that each daughter declines itself
  if(t.pro&&to==="dor"){var P=G.DORPRO[t.pro];if(t.pre){if(t.pre==="emu"){x.w=P[2];x.why="Dorrwfø: -ʊm, to a person";x.done=1;}else{x.w=P[0]+G.DOREND[t.pre][VOW.test(P[0])?1:0];x.why="Dorrwfø: the place ending on the pronoun";x.done=1;}}else if(t.flag==="gen"){x.w=P[3];x.why="Dorrwfø: -ørh, of";x.done=1;}else{x.w=P[t.r==="O"&&t.flag!=="cop"?1:0];x.why=t.r==="O"&&t.flag!=="cop"?"Dorrwfø: -si, the object":"Dorrwfø: subject form";x.done=1;}}
  if(t.pro&&LY&&!t.pre){var Q=G.LYNPRO[t.pro];x.w=Q[t.r==="O"&&t.flag!=="cop"?1:0];}
  if(t.poss&&to==="dor"){x.w=G.DORPRO[t.poss][3];x.why="Dorrwfø: -ørh, the owner before the noun";}
  if(t.byn&&to==="dor"){x.drop=1;}
 });
 Object.keys(nps).forEach(function(id){var g=nps[id],head=g.filter(function(x){return x.t.head;})[0]||g[g.length-1],def=g.filter(function(x){return x.t.def;})[0],pre=g[0].t.npre,first=g.filter(function(x){return !x.t.def&&!x.t.indef&&!x.gap;})[0];
  if(head.gap||head.t.pro)return;
  if(to==="rej"){if(def){def.drop=1;head.w+="ti";head.why+=" · Rejfên: -ti, the, after the noun";}
   if(pre){g.forEach(function(x){if(x.t.pre&&x!==head)x.why+="";});var E=G.SFEND[pre];if(E){head.w+=E[VOW.test(head.w)?1:0];head.why+=" · Rejfên: the prefix becomes an ending ("+(pre)+"- → -"+E[VOW.test(head.w)?1:0]+")";}}}
  else if(to==="dor"){if(pre){var E2=G.DOREND[pre];head.w+=E2[VOW.test(head.w)?1:0];head.why+=" · Dorrwfø: the place ending";}
   else if(head.t.flag==="gen"){head.w+="ørh";head.why+=" · Dorrwfø: -ørh, of";}
   else if(head.t.r==="O"&&head.t.flag!=="cop"){head.w+="si";head.why+=" · Dorrwfø: -si, the object";}
   if(def&&first){def.drop=1;first.w="ti"+first.w;first.why+=" · Dorrwfø: ti-, the, fused to the front";}}
  else{ // Lyndfên, Mylzhfã: Stamfaen prefixes, fused on the first word
   if(pre&&first){first.w=conv(pre).w+first.w;first.why+=" · the prefix "+pre+"- fused on";}
   if(LY&&def){def.drop=1;head.w=G.lenV(head.w);head.why+=" · Lyndfên: the, shown by a long last vowel";}}
 });
 // pronouns with a prefix (Lyndfên, Mylzhfã keep the prefix; Rejfên turns it into an ending)
 it.forEach(function(x){var t=x.t;if(x.gap||!t.pro||!t.pre||x.done)return;if(to==="rej"){x.w+=G.SFEND[t.pre][VOW.test(x.w)?1:0];x.why+=" · Rejfên: the prefix becomes an ending";}else x.w=conv(t.pre).w+x.w;});
 // verbs: the particles
 var verb=it.filter(function(x){return x.t.r==="V"&&!x.gap;})[0],parts=it.filter(function(x){return x.t.r==="P";}),neg=parts.filter(function(x){return x.t.tp==="ni";})[0],tp=parts.filter(function(x){return x.t.tp&&x.t.tp!=="ni";})[0];
 if(verb&&tp){
  if(to==="rej"&&tp.t.tp==="lo"){tp.drop=1;var rv=c.tense==="past"?G.sfConv(to,G.sfPast(verb.t.sf).w).w:verb.w;verb.w="lo"+rv;verb.why+=" · Rejfên: lo- fused on, continuous"+(c.tense==="past"?", on the past form":"");}
  else if(LY&&tp.t.tp==="lo"){tp.drop=1;var vw=verb.w;if(c.tense==="past"){var pv=G.sfConv(to,G.sfPast(verb.t.sf).w).w;vw=pv.replace(/d$/,"nd");}verb.w=VOW.test(vw)?G.lenV(vw):vw+"aa";verb.why+=" · Lyndfên: continuous shown by -aa"+(c.tense==="past"?" on the past form (d → nd)":"");}
  else if(to==="dor"){tp.drop=1;var inf={lo:"lo",lu:"lɯ",li:"li",la:"la"}[tp.t.tp],m=verb.w.match(/^(lh|ph|vh|mh|rh|rr|hh|hq|dh|th|sh|[^aeiouyêèéøɯʊwɵɤœɪ])/);
   if(m){var rest=verb.w.slice(m[0].length),fz=neg?G.dorFuse(inf.slice(-1),rest.charAt(0)):null;verb.w=m[0]+"'"+(fz?inf.slice(0,-1)+fz+rest.slice(1):inf+rest);}else verb.w=inf+"'"+verb.w;
   verb.why+=" · Dorrwfø: the tense particle "+inf+" goes inside the verb, after its first consonant, with a glottal stop"+(fz?" (the vowels fuse after ni)":"");}}
 it.forEach(function(x){if(x.t&&x.t.cmd&&!x.gap)x.w=G.sfCmd(x.w);});
 if(verb&&neg&&to==="dor"){neg.drop=1;verb.w="ni"+verb.w;verb.why+=" · Dorrwfø: ni- stays in front";}
 var res=[],first1=true;it.forEach(function(x){if(x.drop)return;if(x.gap){res.push(G.gap(x.gap,to));first1=false;return;}res.push(G.tok(x.src,x.w,x.why+(first1?orderWhy:"")));first1=false;});
 return res;};
["sf","rej","lyn","sha","kan","myl","dor"].forEach(function(k){G.isVerb[k]=function(w,e){return !e||/^to /i.test(e.m)||!!G.SFIRR[w];};});
// the daughters' sound rules (stamfaen core.js), loaded beside this file when a page has none
(function(){if(typeof document==="undefined"||typeof SF!=="undefined"||window.SF)return;var cs=document.currentScript,src=(cs&&cs.src||"").replace(/[^/]*$/,"");if(!src)return;
 var tryLoad=function(list){if(!list.length)return;var sc=document.createElement("script");sc.src=list[0];sc.onerror=function(){sc.remove();tryLoad(list.slice(1));};document.head.appendChild(sc);};
 tryLoad([src+"../stamfaen/forge/core.js",src+"stamfaen-core.js"]);})();
// ---- GRAMMAR END ----
// ---- names: a word already in a language passes through; anything else is spelled by sound (assets/respell.js) ----
(function(){if(window.TSURESPELL||typeof document==="undefined")return;var cs=document.currentScript,src=(cs&&cs.src||"").replace(/[^/]*$/,"");if(!src)return;var sc=document.createElement("script");sc.src=src+"respell.js";document.head.appendChild(sc);})();
function nameLook(code,w){var d=D[code];if(!d)return null;return d.byW.get(low(w))||d.byW.get(fold(w))||null;}
function nameFix(to,txt,res){if(!res||!res.forEach)return res;var orig={};(String(txt).match(/[\p{L}'’-]+/gu)||[]).forEach(function(x){orig[low(x).replace(/’/g,"'")]=x;});
 res.forEach(function(r){if(!r||r.kind!=="gap")return;var o=orig[r.src]||r.src,h=nameLook(to,o);
  if(h){r.opts=[{w:h[0].w,why:"already a "+LANGS[to]+" word: “"+h[0].m+"”",e:h[0]}];r.kind="found";r.note="";return;}
  var fromC=Object.keys(D).filter(function(c){return c!==to&&c!=="borrow"&&D[c]&&D[c].byW&&nameLook(c,o);})[0];
  if(!window.TSURESPELL)return;var sp=window.TSURESPELL(fromC?nameLook(fromC,o)[0].w:o,to);if(!sp)return;
  r.opts=[{w:sp,why:fromC?"a "+LANGS[fromC]+" word (“"+nameLook(fromC,o)[0].m+"”), spelled by sound in "+LANGS[to]:"spelled by sound in "+LANGS[to]+": a draft for a name, not an approved word",fresh:1}];r.kind="adapted";r.note="";});
 return res;}
function translate(from,to,txt,ctx){return from==="en"&&to!=="en"?nameFix(to,txt,translate0(from,to,txt,ctx)):translate0(from,to,txt,ctx);}
function translate0(from,to,txt,ctx){CAS=!!(ctx&&(ctx.casual||(from==="en"&&isCasual(txt))));var whole=phraseHit(from,to,txt);if(whole)return [whole];var res=[];
 String(txt).split(/(?<=[.!?])\s+|\n+/).forEach(function(s){if(!s.trim())return;var h=phraseHit(from,to,s);if(h){res.push(h);return;}
  // "hello, how are you?": comma pieces that are stock phrases (greetings, yes, ok, thanks…) are pulled out and done on their own
  var parts=s.split(/\s*,\s*/),head=[],tail=[];
  if(parts.length>1){while(parts.length>1){var a=phraseHit(from,to,parts[0]);if(!a)break;head.push(a);parts.shift();}
   while(parts.length>1){var z=phraseHit(from,to,parts[parts.length-1]);if(!z)break;tail.unshift(z);parts.pop();}
   if(parts.length===1){var z1=phraseHit(from,to,parts[0]);if(z1&&(head.length||tail.length)){res=res.concat(head,[z1],tail);return;}}}
  var rest=parts.join(", ");res=res.concat(head,clauses(from,to,rest,ctx),tail);});
 return res;}
// English clauses joined by and/but/because… : each clause goes through the grammar on its own, the joining word in between
function oneClause(from,to,s,ctx){var g=(from==="en"&&ctx&&ctx.grammar)?G.run(to,s,ctx):null;
 if(g)g=g.map(function(r){if(r.kind!=="gap")return r;var w=translateWords(from,to,r.src,ctx).filter(function(x){return x.kind!=="gap"&&x.kind!=="skip";});return w.length===1?w[0]:r;});
 return g?g:askMark(from,to,s,translateWords(from,to,s,ctx));}
function clauses(from,to,s,ctx){if(from!=="en"||to!=="nok"||!(ctx&&ctx.grammar))return oneClause(from,to,s,ctx);
 var bits=s.split(/\s*,?\s+(and|but|or|because|so that|although|though|therefore|since|until|while|then)\s+/i);if(bits.length<3)return oneClause(from,to,s,ctx);
 var q=/\?\s*$/.test(s),out=[];for(var i=0;i<bits.length;i+=2){var c=bits[i];if(q&&i<bits.length-1)c=c.replace(/\?\s*$/,"");if(i>0)out=out.concat(translateWords(from,to,bits[i-1],ctx));
  if(c.trim())out=out.concat(oneClause(from,to,(q&&i===bits.length-1)?c:c,ctx));}
 return out;}
// a question typed in English gets the target language's question marker (Nọk kè, casual: joined to the last word; Urhmauuri nei for yes/no questions)
function askMark(from,to,s,res){if(from!=="en"||!/\?\s*$/.test(s))return res;var wh=/^\s*(who|what|when|where|why|how|which|whose|whom)\b/i.test(expand(s));
 if(to==="nok"){if(CAS){for(var i=res.length-1;i>=0;i--){var r=res[i];if(r.kind!=="skip"&&r.kind!=="gap"&&r.opts.length){r.opts=r.opts.map(function(o){var c={};for(var k in o)c[k]=o[k];c.w=String(o.w).replace(/[?.!]+$/,"")+"kè?";c.why=o.why+" · kè? joined (casual question)";return c;});return res;}}}
  return res.concat([{src:"?",from:null,gloss:"?",opts:[{w:"kè?",why:"question marker kè (casual speech joins it to the last word)"}],kind:"found",note:""}]);}
 if(to==="urh"&&!wh)return res.concat([{src:"?",from:null,gloss:"?",opts:[{w:"nei?",why:"yes/no question marker nei, last in the sentence (question words like seila never take it)"}],kind:"found",note:""}]);
 return res;}
function translateWords(from,to,txt,ctx){var toks=from==="en"?fromEnglish(txt):fromLang(from,txt),res=[];
 toks.forEach(function(t){var r={src:t.src,from:t.from||null,gloss:t.from?t.from.m:t.src,opts:[],kind:"",note:""};
  if(to==="en"){if(t.from){r.opts=[{w:terms(t.from.m)[0]||t.from.m,why:t.from.m}];r.kind="found";}else{r.kind="gap";r.note="not in the "+LANGS[from]+" word list";}res.push(r);return;}
  // Vatraxu / Vatrahu → Selo: a Selo word borrowed from this word comes first
  if(to==="selo"&&(from==="vx"||from==="vh")&&t.from){var vxw=low(from==="vx"?t.from.w:t.from.vh);var b=D.borrow.get(vxw);
   if(b)b.forEach(function(e){r.opts.push({w:e.w,why:"Selo borrowed it from "+t.from[from==="vx"?"w":"vh"]+" (“"+e.m+"”)",e:e});});}
  if(t.unknown&&(from==="vx"||from==="vh")&&to==="selo"&&ctx.adapt){var a0=ctx.adapt(t.src);if(a0){r.opts.push({w:a0,why:"not in the Vatraxu list; sound-adapted by the borrowing table",fresh:1});r.kind="adapted";res.push(r);return;}}
  if(t.skip&&!t.keys.some(function(k){return enLook(to,k);})){r.kind="skip";r.note="usually left out";res.push(r);return;}
  var keys=t.keys.slice();if(from!=="en")t.keys.forEach(function(k){if(k.indexOf(" ")<0)lemmas(k).forEach(function(x){if(keys.indexOf(x)<0)keys.push(x);});});
  keys.forEach(function(k){var c=enLook(to,k);if(c)c.forEach(function(x){if(!r.opts.some(function(o){return o.w===x.e.w;}))r.opts.push({w:x.e.w,why:"“"+x.e.m+"”"+(x.e.sec?" · "+x.e.sec:""),e:x.e});});});
  if(r.opts.length){r.kind=r.kind||"found";res.push(r);return;}
  // nothing in the list: Vatraxu → Selo can still borrow by sound
  if(to==="selo"&&(from==="vx"||from==="vh")&&ctx.adapt&&t.from){var a=ctx.adapt(from==="vx"?t.from.w:t.from.vh);if(a){r.opts.push({w:a,why:"new: borrowed by the Vatraxu → Selo sound table",fresh:1});r.kind="adapted";res.push(r);return;}}
  if(t.unknown){r.kind="gap";r.note="not in the "+LANGS[from]+" word list";res.push(r);return;}
  var key=(t.keys[0]||t.src);
  if(to===ctx.home&&ctx.fill){var nw=ctx.fill(key);if(nw){r.opts.push({w:nw,why:"new: picked from this forge's candidates for “"+key+"”",fresh:1});r.kind="new";res.push(r);return;}}
  r.kind="gap";r.note="no "+LANGS[to]+" word for “"+key+"” yet"+(!ctx.noForge&&to!==ctx.home&&FORGED[to]?" (the "+LANGS[to]+" forge can fill it)":"");res.push(r);});
 return res;}
// ---- UI ----
// Nọk, Urhmauuri, Vatraxu and Vatrahu show their own script first, with the romanization small underneath (assets/script.js)
function word(e,lang,w){if(window.TSUSCRIPT&&TSUSCRIPT.has(lang))TSUSCRIPT.mark(e,lang,w);return e;}
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
var CSS=".tsutr{margin:18px auto 0}.tsutr details{border:1.5px solid var(--line);border-radius:14px;background:var(--panel,var(--chip));padding:4px 18px}.tsutr summary{cursor:pointer;font-weight:600;padding:10px 0;font-size:17px}.tsutr summary small{font-weight:400;color:var(--mute,var(--muted));margin-left:8px;font-size:13px}.tsutr .trrow{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin:6px 0 12px}.tsutr label{display:block;font-size:13px;color:var(--mute,var(--muted));margin:0 0 4px}.tsutr select,.tsutr textarea{font:inherit;color:var(--ink);background:var(--bg);border:1.5px solid var(--line);border-radius:10px;padding:8px 10px}.tsutr textarea{width:100%;box-sizing:border-box;min-height:64px;resize:vertical}.tsutr .trout{font-size:22px;line-height:1.5;margin:14px 0 6px;min-height:1.5em;word-break:break-word}.tsutr .trout span{border-bottom:2px solid transparent}.tsutr .trout .new{border-bottom-color:var(--gold,#b8860b)}.tsutr .trout .gap{color:var(--mute,var(--muted));font-style:italic;font-size:16px}.tsutr .trchips{display:grid;grid-template-columns:repeat(auto-fill,minmax(14em,1fr));gap:8px;margin:10px 0}.tsutr .chip{border:1.5px solid var(--line);border-radius:10px;padding:8px 10px;background:var(--bg)}.tsutr .chip b{display:block;font-size:16px}.tsutr .chip b:has(.scr-u){font-size:24px;margin-bottom:4px}.tsutr .trout:has(.scr-u){font-size:30px;line-height:1.3}.tsutr .trout>span{display:inline-block;max-width:100%;vertical-align:top;margin:0 .12em 6px 0}.tsutr .chip small{display:block;color:var(--mute,var(--muted));font-size:12.5px;line-height:1.35}.tsutr .chip.new{border-style:dashed;border-color:var(--gold,#b8860b)}.tsutr .chip.gap{opacity:.75}.tsutr .chip button{margin-top:6px}.tsutr .trnote{color:var(--mute,var(--muted));font-size:13px;margin:6px 0 12px}";
function mount(cfg){var home=cfg.home,lex=window.TRLEX||{};prep(lex);
 var KEY="tsutr-new-"+home,mem={};try{mem=JSON.parse(localStorage.getItem(KEY)||"{}");}catch(e){}
 function save(){try{localStorage.setItem(KEY,JSON.stringify(mem));}catch(e){}}
 function used(){var u={};Object.keys(mem).forEach(function(k){u[low(mem[k])]=1;});return u;}
 function fill(meaning){if(mem[meaning])return mem[meaning];var u=used(),pick=null;
  for(var tries=0;tries<3&&!pick;tries++){var c=cfg.cands();for(var i=0;i<c.length;i++){var w=c[i];if(!u[low(w)]&&!(D[home].byW.has(home==="selo"?seloKey(w):low(w)))){pick=w;break;}}
   if(!pick&&cfg.more)cfg.more();}
  if(pick){mem[meaning]=pick;save();}return pick;}
 function reroll(meaning){var old=mem[meaning];delete mem[meaning];var u=used();u[low(old||"")]=1;var c=cfg.cands(),pick=null;
  for(var tries=0;tries<3&&!pick;tries++){c=cfg.cands();for(var i=0;i<c.length;i++){if(!u[low(c[i])]&&!D[home].byW.has(home==="selo"?seloKey(c[i]):low(c[i]))){pick=c[i];break;}}if(!pick&&cfg.more)cfg.more();}
  if(pick)mem[meaning]=pick;else if(old)mem[meaning]=old;save();}
 var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
 var box=el("section","tsutr "+(cfg.wrap||"wrap")),det=el("details"),sum=el("summary",null,"Translator");sum.appendChild(el("small",null,Object.keys(LANGS).map(function(k){return LANGS[k];}).join(", ")));det.appendChild(sum);
 var row=el("div","trrow");
 function sel(id,lab,val){var w=el("div"),l=el("label",null,lab),s=el("select");s.id=id;l.htmlFor=id;Object.keys(LANGS).forEach(function(k){var o=el("option",null,LANGS[k]);o.value=k;s.appendChild(o);});s.value=val;w.appendChild(l);w.appendChild(s);row.appendChild(w);return s;}
 var fromS=sel("trFrom","From",cfg.from||"en");
 var sw=el("button","pick","⇄ Swap");sw.type="button";row.appendChild(sw);
 var toS=sel("trTo","Into",home);
 det.appendChild(row);
 var tl=el("label",null,"Text");tl.htmlFor="trIn";det.appendChild(tl);
 var ta=el("textarea");ta.id="trIn";ta.placeholder=cfg.placeholder||"for example: the child sees the sea";det.appendChild(ta);
 var out=el("div","trout");out.setAttribute("aria-live","polite");det.appendChild(out);
 var chips=el("div","trchips");det.appendChild(chips);
 var bar=el("div","trrow"),cp=el("button","pick","Copy"),clr=el("button","pick","Forget the new words");cp.type=clr.type="button";var cl=el("label","trcas"),cb=el("input");cb.type="checkbox";cb.id="trCas";cl.appendChild(cb);cl.appendChild(document.createTextNode(" Casual"));bar.appendChild(cl);cb.onchange=function(){run();};var gl2=el("label","trcas"),gb=el("input");gb.type="checkbox";gb.id="trGram";gb.checked=true;gl2.appendChild(gb);gl2.appendChild(document.createTextNode(" Grammar"));bar.appendChild(gl2);gb.onchange=function(){run();};bar.appendChild(cp);if(!cfg.noForge)bar.appendChild(clr);det.appendChild(bar);
 var note=el("p","trnote",cfg.note||"Approved phrases come from the phrasebook first (tick Casual, or type casually: gonna, ya, dnd, for the casual forms); anything else is word for word, matching meanings in the word lists, with no grammar or word order yet. A dashed word is new: it's a candidate from this forge's list, saved here so the same meaning gets the same word next time. Tap a word to switch to another match. Nothing goes into an inventory until you approve it.");det.appendChild(note);
 box.appendChild(det);
 var at=cfg.at?document.querySelector(cfg.at):document.querySelector("main");if(at)at.insertBefore(box,at.firstChild);
 var last=[],pickI={};
 function run(){var f=fromS.value,t=toS.value;if(f===t){out.textContent="";chips.innerHTML="";last=[];return;}
  var ctx={grammar:gb.checked,casual:cb.checked,home:home,noForge:!!cfg.noForge,fill:(t===home&&!cfg.noForge)?fill:null,adapt:(t==="selo"&&cfg.adapt)||null};last=translate(f,t,ta.value,ctx);out.innerHTML="";out.dir=t==="selo"&&window.TSUSCRIPT?"rtl":"ltr";chips.innerHTML="";
  last.forEach(function(r,i){if(r.kind==="skip")return;var k=r.src+"|"+t,j=(pickI[k]||0)%Math.max(1,r.opts.length),o=r.opts[j];
   var s=el("span",r.kind==="gap"?"gap":(o&&o.fresh?"new":""),r.kind==="gap"?"⟨"+r.gloss+"⟩":o.w);if(r.kind!=="gap")word(s,t,o.w);out.appendChild(s);out.appendChild(document.createTextNode(" "));
   var c=el("div","chip"+(r.kind==="gap"?" gap":(o&&o.fresh?" new":"")));c.appendChild(r.kind==="gap"?el("b",null,"—"):word(el("b",null,o.w),t,o.w));
   c.appendChild(el("small",null,r.src+(r.from&&f!=="en"?" · “"+r.from.m+"”":"")));
   c.appendChild(el("small",null,r.kind==="gap"?r.note:o.why));
   if(r.opts.length>1){var b=el("button","pick","Other match ("+(j+1)+" of "+r.opts.length+")");b.type="button";b.onclick=function(){pickI[k]=(pickI[k]||0)+1;run();};c.appendChild(b);}
   if(o&&o.fresh&&r.kind==="new"){var rb=el("button","pick","Another candidate");rb.type="button";var mk=Object.keys(mem).find(function(m){return mem[m]===o.w;});rb.onclick=function(){if(mk)reroll(mk);run();};c.appendChild(rb);}
   chips.appendChild(c);});}
 var tm;ta.oninput=function(){clearTimeout(tm);tm=setTimeout(run,250);};fromS.onchange=toS.onchange=run;
 sw.onclick=function(){var plain=out.textContent.trim().replace(/⟨[^⟩]*⟩/g,"").replace(/\s+/g," ");var f=fromS.value;fromS.value=toS.value;toS.value=f;ta.value=plain;run();};
 cp.onclick=function(){var t=out.textContent.trim()+"\n\n"+last.filter(function(r){return r.kind!=="skip";}).map(function(r){var o=r.opts[(pickI[r.src+"|"+toS.value]||0)%Math.max(1,r.opts.length)];return r.src+" → "+(o?o.w+" ("+o.why+")":"no word yet");}).join("\n");
  (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){cp.textContent="Copied";},function(){cp.textContent="Copy blocked here";});setTimeout(function(){cp.textContent="Copy";},1600);};
 clr.onclick=function(){mem={};save();run();};
 return {run:run,translate:translate};}
return {mount:mount,translate:translate,prep:prep,terms:terms,D:D,LANGS:LANGS,G:G};})();
