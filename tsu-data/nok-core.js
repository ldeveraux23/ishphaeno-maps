// ---- Nọk core: tokenizer, IPA, dialects, generator ----
var NOK=(function(){
var VOW="aáàạäeéèẹëiíìïoóòọöuúùụü";
var DIPH=["ai","au","ei","oi"];
var CONS=["ngw","mgb","mbg","kw","gw","nw","mw","gb","mb","nd","nk","tsh","ts","hw","kh","ch","ny","zh","sh","ng","th","bh","b","c","č","d","f","g","h","j","k","l","m","n","p","r","s","t","w","y","z","'"];
var IPA={"a":"ɐ","á":"a","à":"ɑ","ạ":"æ","ä":"ɑ̃","e":"œ","é":"e","è":"ɛ","ẹ":"ə","ë":"ɛ̃","i":"ɪ","í":"i","ì":"ɨ","ï":"ĩ","o":"o","ó":"o̞","ò":"ø","ọ":"ɔ","ö":"œ̃","u":"u","ú":"y","ù":"ʊ","ụ":"ʌ","ü":"ʏ̃","ai":"aɪ","au":"aʊ","ei":"eɪ","oi":"ɔɪ",
"kw":"kʷʰ","gw":"gʷ","nw":"nʷ","mw":"mʷ","gb":"g͡b","ngw":"ᵑgʷ","mb":"ᵐb","nd":"ⁿd","nk":"ᵑk","mgb":"ᵑᵐg͡b","mbg":"ᵐbg","ts":"ts","tsh":"tsʰ","hw":"ʍ","kh":"x","ch":"χ","ny":"ɲ","zh":"ʒ","sh":"ʃ","ng":"ŋ","th":"ð","bh":"β","c":"k","č":"tʃ","j":"dʒ","y":"j","r":"ɾ","'":"ʔ"};
function norm(s){return (s||"").normalize("NFC").replace(/[‘’ʼ`´]/g,"'").toLowerCase();}
function tok(w){w=norm(w);var o=[],i=0;
 while(i<w.length){var m=null,k;
  for(k=0;k<DIPH.length;k++)if(w.startsWith(DIPH[k],i)){m={t:"V",s:DIPH[k]};break;}
  if(!m&&VOW.indexOf(w[i])>=0)m={t:"V",s:w[i]};
  if(!m)for(k=0;k<CONS.length;k++)if(w.startsWith(CONS[k],i)){m={t:"C",s:CONS[k]};break;}
  if(!m){m={t:"X",s:w[i]};}
  o.push(m);i+=m.s.length;}
 return o;}
function join(ts){return ts.map(function(t){return t.s;}).join("");}
var CLOSE="íìïuúùü", ACUTE="éáúóí";
var RAISE={"é":"í","ó":"ú","ò":"ù","ẹ":"ì","ọ":"u"};
function isV(t){return t&&t.t==="V";}
// split off ng' infinitive prefix; it counts as a syllable, so the root's first consonant is treated as between vowels
function split(w){w=norm(w);var p="";if(w.indexOf("ng'")===0){p="ng'";w=w.slice(3);}return {p:p,r:w};}
// suffixes are exempt from Western shifts (Éné, 2026-12-02): convert the stem, then add the suffix unchanged
var SUFX=["rètí","zónín","rámís","kòzé","mùna","mètù","khèt","büng","sèmù","sùtà","sùtí","deis","yùn","rèt","fẹn","mün","éh"];
function western(word,suf){word=norm(word);
 if(suf===undefined){suf="";for(var q=0;q<SUFX.length;q++){var x=SUFX[q];if(word.length>x.length+1&&word.slice(-x.length)===x){suf=x;break;}}}
 if(suf&&word.slice(-suf.length)===suf){var stem=word.slice(0,-suf.length),ap="";if(/'$/.test(stem)){ap="'";stem=stem.slice(0,-1);}return westernCore(stem)+ap+suf;}
 return westernCore(word);}
function westernCore(word){var sp=split(word),ts=tok(sp.r),pre=!!sp.p;
 var out=ts.map(function(t){return {t:t.t,s:t.s,done:false};});
 for(var i=0;i<out.length;i++){var t=out[i];if(t.t!=="C")continue;
  var prev=out[i-1],next=out[i+1];
  var inter=(isV(prev)||(i===0&&pre))&&isV(next);
  var initial=(i===0&&!pre);
  var s=t.s;
  if(s==="d"){t.s="z";t.done=true;}
  else if(s==="t"){ if(initial&&next&&next.t==="V"&&ACUTE.indexOf(next.s[0])>=0){t.s="l";t.done=true;} else if(inter){t.s="d";t.done=true;} }
  else if(s==="p"&&inter){t.s="b";t.done=true;}
  else if(s==="b"&&inter){t.s="bh";t.done=true;}
  else if((s==="k"||s==="y"||s==="kw")&&next&&next.t==="V"&&CLOSE.indexOf(next.s[0])>=0&&next.s.length===1){
   t.s=(s==="kw")?"gw":"g";t.done=true;
   if(isV(prev)&&prev.s.length===1&&RAISE[prev.s])prev.s=RAISE[prev.s];}
  else if(s==="th"){t.s="t";t.done=true;}
  else if(s==="ch"){t.s="kh";t.done=true;}
 }
 return sp.p+join(out);}
// stress: penultimate by default; final when the word is a noun made from a verb
function vowelIdx(ts){var a=[];ts.forEach(function(t,i){if(t.t==="V")a.push(i);});return a;}
function southern(word,finalStress){var sp=split(word),ts=tok(sp.r);
 var RED={"o":"u","ó":"u","é":"í","e":"i","á":"a"};
 var vi=vowelIdx(ts);var syl=vi.length+(sp.p?1:0);
 var last=ts[ts.length-1];
 if(!finalStress&&syl>1&&isV(last)&&RED[last.s])last.s=RED[last.s];
 ts.forEach(function(t){if(t.s==="ch")t.s="h";});
 return sp.p+join(ts);}
function northern(word,opts){opts=opts||{};var sp=split(word),w=sp.r;
 w=w.replace(/rèt$/,"ár");               // rule 1, first
 w=w.replace(/[eèẹ]r/g,"ár");            // rule 2
 if(opts.proposed){w=w.replace(/í$/,"ei").replace(/ạ/g,"ai");}
 if(!sp.p&&w[0]==="k"&&w[1]!=="h"&&w[1]!=="w")w="c"+w.slice(1);
 return sp.p+w;}
function ipa(word,finalStress){var w=norm(word),ts=tok(w.replace(/^ng'/,""));var pre=/^ng'/.test(w);
 var parts=[];var syl=[],cur="";
 // build syllables: onset C + V (+ coda if next is C followed by C or end)
 for(var i=0;i<ts.length;i++){var t=ts[i],v=IPA[t.s]||t.s;
  if(t.t==="V"){cur+=v;var n1=ts[i+1],n2=ts[i+2];
   if(n1&&n1.t==="C"&&(!n2||n2.t==="C")){cur+=IPA[n1.s]||n1.s;i++;}
   syl.push(cur);cur="";}
  else cur+=v;}
 if(cur){if(syl.length)syl[syl.length-1]+=cur;else syl.push(cur);}
 if(pre)syl.unshift("ŋʔ");
 var si=finalStress?syl.length-1:Math.max(0,syl.length-2);
 if(syl.length>1)syl[si]="ˈ"+syl[si];
 return "/"+syl.join(".")+"/";}
// ---- generator ----
var ONS={m:657,n:431,t:305,k:286,s:261,r:255,b:239,w:217,z:196,d:185,f:164,y:155,sh:147,kh:128,zh:120,g:120,j:99,h:40,th:91,p:70,ny:51,"č":50,kw:42,mb:30,gb:24,ch:21,gw:13,mw:9,ngw:4,nw:4};
var VW={"í":729,"é":462,"è":414,"á":379,"ó":356,"ù":308,"a":268,"u":253,"i":206,"ai":182,"o":156,"ạ":118,"ò":116,"au":100,"ei":98,"à":96,"ú":95,"ọ":67,"ẹ":60,"ë":53,"e":45,"ü":38,"oi":25,"ì":20,"ï":9,"ö":8,"ụ":4};
var CODA={n:93,t:39,m:26,ng:13,z:9,sh:8,kh:6,s:3,k:3};
var LEN={1:6,2:48,3:27,4:15,5:4};
function rng(seed){var s=seed%2147483647;if(s<=0)s+=2147483646;return function(){s=s*16807%2147483647;return (s-1)/2147483646;};}
function pick(o,r,flat){var k=Object.keys(o),tot=0,i;var w=k.map(function(x){var v=flat?Math.sqrt(o[x]):o[x];tot+=v;return v;});var x=r()*tot;for(i=0;i<k.length;i++){x-=w[i];if(x<=0)return k[i];}return k[k.length-1];}
function root(r,n,opts){opts=opts||{};var s="",prevV="";
 for(var i=0;i<n;i++){
  var vowelStart=(i===0&&r()<0.07);
  if(vowelStart)s+="'";else s+=pick(ONS,r,opts.flat);
  var v=pick(VW,r,opts.flat);
  if(opts.harmony&&prevV&&r()<0.4)v=prevV; // echo a vowel, common in the lexicon (zhózhó, mímí)
  s+=v;prevV=v;
  if(i<n-1&&r()<0.04)s+=pick({n:3,m:2,kh:1},r); // medial coda: only n, m, kh
 }
 if(r()<(opts.coda==null?0.12:opts.coda))s+=pick(CODA,r);
 return s;}
function sylCount(r){return +pick(LEN,r);}
return {norm:norm,tok:tok,western:western,southern:southern,northern:northern,ipa:ipa,root:root,sylCount:sylCount,rng:rng};
})();
if(typeof module!=="undefined")module.exports=NOK;
