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
 var out=[];m.split(/[,;\/]| or /).forEach(function(p){p=low(p).trim().replace(/\s+/g," ").replace(/^(to be |to |a |an |the )(?=\S)/,function(x){return x==="to be "?"":"";});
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
function lemmas(t){var o=[t];function p(x){if(x&&o.indexOf(x)<0)o.push(x);}
 if(IRR[t])p(IRR[t]);if(NUMW[t])p(NUMW[t]);
 if(/ies$/.test(t))p(t.slice(0,-3)+"y");if(/es$/.test(t))p(t.slice(0,-2));if(/s$/.test(t)&&!/ss$/.test(t))p(t.slice(0,-1));
 if(/ied$/.test(t))p(t.slice(0,-3)+"y");if(/ed$/.test(t)){p(t.slice(0,-2));p(t.slice(0,-1));if(/(.)\1ed$/.test(t))p(t.slice(0,-3));}
 if(/ing$/.test(t)){p(t.slice(0,-3));p(t.slice(0,-3)+"e");if(/(.)\1ing$/.test(t))p(t.slice(0,-4));}
 if(/ly$/.test(t))p(t.slice(0,-2));if(/er$/.test(t))p(t.slice(0,-2));if(/est$/.test(t))p(t.slice(0,-3));
 if(t==="i"||t==="me")p("i");return o;}
function enLook(code,phrase){var d=D[code];if(!d)return null;var c=d.byEn.get(phrase);return c&&c.length?c:null;}
// tokens of English input → [{src, keys:[terms], skip}]
function fromEnglish(txt){var w=expand(low(txt)).replace(/[‘’]/g,"'").replace(/[^a-z0-9'\s-]/g," ").split(/\s+/).filter(Boolean),out=[],i=0;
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
 else{var b=PB.w[from];if(!b)return null;k=wNorm(s);p=first(b.ex.get(k));if(!p)for(i=0;i<b.slot.length&&!p;i++){var m2=k.match(b.slot[i].re);if(m2&&ok(b.slot[i].p)){p=b.slot[i].p;slot=cut(s,b.slot[i].re,m2[1]);}}}
 if(!p)return null;
 var sl=slot;if(slot!=null&&to!==from){try{sl=slot.split(" ").map(function(x){if(/^\p{Lu}/u.test(x))return x;return translateWords(from,to,x,{}).map(function(r){return r.kind==="skip"?"":(r.kind!=="gap"&&r.opts[0])?r.opts[0].w:r.src;}).filter(Boolean).join(" ");}).filter(Boolean).join(" ");}catch(e){sl=slot;}}
 var fill=function(x){return slot!=null?x.replace("*",sl):x.replace("*","___");};
 var opts=to==="en"?p.en.filter(function(e){return e.charAt(0)!=="~";}).map(function(e){return {w:fill(e.charAt(0).toUpperCase()+e.slice(1)),why:"Phrasebook"};}):
  (p.t[to]||[]).map(function(v){var c=(CAS||(from==="en"&&PB.cas[enNorm(s)]))&&v.c;return {w:fill(c?v.c:v.w),why:"Phrasebook"+(c?" · casual (full: "+fill(v.w)+")":v.c?" · casual: "+fill(v.c):"")+(v.n?" · "+v.n:"")};});
 if(!opts.length)return null;
 return {src:s.trim(),from:null,gloss:s.trim(),opts:opts,kind:"phrase",note:""};}
// ---- one translation: try the whole text as a phrase, then each sentence, then word for word ----
var CAS=false;
function translate(from,to,txt,ctx){CAS=!!(ctx&&(ctx.casual||(from==="en"&&isCasual(txt))));var whole=phraseHit(from,to,txt);if(whole)return [whole];var res=[];
 String(txt).split(/(?<=[.!?])\s+|\n+/).forEach(function(s){if(!s.trim())return;var h=phraseHit(from,to,s);res=res.concat(h?[h]:askMark(from,to,s,translateWords(from,to,s,ctx)));});
 return res;}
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
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
var CSS=".tsutr{margin:18px auto 0}.tsutr details{border:1.5px solid var(--line);border-radius:14px;background:var(--panel,var(--chip));padding:4px 18px}.tsutr summary{cursor:pointer;font-weight:600;padding:10px 0;font-size:17px}.tsutr summary small{font-weight:400;color:var(--mute,var(--muted));margin-left:8px;font-size:13px}.tsutr .trrow{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin:6px 0 12px}.tsutr label{display:block;font-size:13px;color:var(--mute,var(--muted));margin:0 0 4px}.tsutr select,.tsutr textarea{font:inherit;color:var(--ink);background:var(--bg);border:1.5px solid var(--line);border-radius:10px;padding:8px 10px}.tsutr textarea{width:100%;box-sizing:border-box;min-height:64px;resize:vertical}.tsutr .trout{font-size:22px;line-height:1.5;margin:14px 0 6px;min-height:1.5em;word-break:break-word}.tsutr .trout span{border-bottom:2px solid transparent}.tsutr .trout .new{border-bottom-color:var(--gold,#b8860b)}.tsutr .trout .gap{color:var(--mute,var(--muted));font-style:italic;font-size:16px}.tsutr .trchips{display:grid;grid-template-columns:repeat(auto-fill,minmax(14em,1fr));gap:8px;margin:10px 0}.tsutr .chip{border:1.5px solid var(--line);border-radius:10px;padding:8px 10px;background:var(--bg)}.tsutr .chip b{display:block;font-size:16px}.tsutr .chip small{display:block;color:var(--mute,var(--muted));font-size:12.5px;line-height:1.35}.tsutr .chip.new{border-style:dashed;border-color:var(--gold,#b8860b)}.tsutr .chip.gap{opacity:.75}.tsutr .chip button{margin-top:6px}.tsutr .trnote{color:var(--mute,var(--muted));font-size:13px;margin:6px 0 12px}";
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
 var bar=el("div","trrow"),cp=el("button","pick","Copy"),clr=el("button","pick","Forget the new words");cp.type=clr.type="button";var cl=el("label","trcas"),cb=el("input");cb.type="checkbox";cb.id="trCas";cl.appendChild(cb);cl.appendChild(document.createTextNode(" Casual"));bar.appendChild(cl);cb.onchange=function(){run();};bar.appendChild(cp);if(!cfg.noForge)bar.appendChild(clr);det.appendChild(bar);
 var note=el("p","trnote",cfg.note||"Approved phrases come from the phrasebook first (tick Casual, or type casually: gonna, ya, dnd, for the casual forms); anything else is word for word, matching meanings in the word lists, with no grammar or word order yet. A dashed word is new: it's a candidate from this forge's list, saved here so the same meaning gets the same word next time. Tap a word to switch to another match. Nothing goes into an inventory until you approve it.");det.appendChild(note);
 box.appendChild(det);
 var at=cfg.at?document.querySelector(cfg.at):document.querySelector("main");if(at)at.insertBefore(box,at.firstChild);
 var last=[],pickI={};
 function run(){var f=fromS.value,t=toS.value;if(f===t){out.textContent="";chips.innerHTML="";last=[];return;}
  var ctx={casual:cb.checked,home:home,noForge:!!cfg.noForge,fill:(t===home&&!cfg.noForge)?fill:null,adapt:(t==="selo"&&cfg.adapt)||null};last=translate(f,t,ta.value,ctx);out.innerHTML="";chips.innerHTML="";
  last.forEach(function(r,i){if(r.kind==="skip")return;var k=r.src+"|"+t,j=(pickI[k]||0)%Math.max(1,r.opts.length),o=r.opts[j];
   var s=el("span",r.kind==="gap"?"gap":(o&&o.fresh?"new":""),r.kind==="gap"?"⟨"+r.gloss+"⟩":o.w);out.appendChild(s);out.appendChild(document.createTextNode(" "));
   var c=el("div","chip"+(r.kind==="gap"?" gap":(o&&o.fresh?" new":"")));c.appendChild(el("b",null,r.kind==="gap"?"—":o.w));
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
return {mount:mount,translate:translate,prep:prep,terms:terms,D:D,LANGS:LANGS};})();
