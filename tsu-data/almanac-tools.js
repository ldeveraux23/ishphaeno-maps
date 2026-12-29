// ---- Sekh Universe almanac: translator, dialect box and inventory links ----
// Lives in the private repo (public-sync/) and is copied to the public almanac's tsu-data/ on every merge to main,
// together with the word lists (trlex.js, stamfaen-lex.js) and the sound-change engines (nok-core.js, stamfaen-core.js).
// A page opts in with <section id="tsu-tools" data-lang="nok"></section> and <script src="tsu-data/almanac-tools.js" defer></script>.
(function(){
var host=document.getElementById("tsu-tools");if(!host)return;
var me=document.currentScript||[].slice.call(document.scripts).filter(function(s){return /almanac-tools\.js/.test(s.src);})[0];
var BASE=me?me.src.replace(/[^\/]*$/,""):"tsu-data/";
var PRIV="https://github.com/ldeveraux23/private-tsu/blob/main/materials/languages/";
var CFG={
 stamfaen:{name:"the Stamfaen family",home:"sf",dia:"family",inv:[["Stamfaen Family Inventory","Stamfaen_Family_Inventory_v1.md","Every root and its form in each daughter"],["Stamfaen Coining Rules","Stamfaen_Coining_Rules_v1.md","The sound changes and how new words are made"]]},
 nok:{name:"Nọk",home:"nok",dia:"nok",inv:[["Nọk Linguistic Inventory and Dictionary","Nok_Linguistic_Inventory_and_Dictionary_v3.md","The full dictionary, grammar notes and dialect rules"]]},
 urhmauuri:{name:"Urhmauuri",home:"urh",inv:[["Urhmauuri Inventory","Urhmauuri_Inventory_v1.md","Words, word building and the coining checklist"]]},
 vatrajare:{name:"Vatraxu and Vatrahu",home:"vx",dia:"vx",inv:[["Vatraxu Inventory","Vatraxu_Inventory_v1.md","Vatraxu words with their Vatrahu parents"],["Vatraxu Coining Rules","Vatraxu_Coining_Rules_v1.md","House shapes and the Vatrahu to Vatraxu sound changes"]]},
 selo:{name:"Selo",home:"selo",inv:[["Selo Linguistic Inventory","Selo_Linguistic_Inventory_v1.md","Roots, tones and the dictionary"],["Selo Coining Rules","Selo_Coining_Rules_v1.md","How Latin and Vatraxu seeds become Selo"]]},
 mouane:{name:"Mouane",home:"mou",dia:"mou",inv:[["Mouane Coining Rules","Mouane_Coining_Rules_v1.md","The cipher and the Bantu blends"],["Mouane rulings","mouane-rulings.md","Decisions on exceptions and special words"]]}
};
var lang=host.getAttribute("data-lang"),C=CFG[lang];if(!C)return;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
var loaded={};
function load(files){return Promise.all(files.map(function(f){if(loaded[f])return loaded[f];
 loaded[f]=new Promise(function(ok,no){var s=document.createElement("script");s.src=BASE+f;s.onload=ok;s.onerror=function(){no(new Error(f));};document.head.appendChild(s);});return loaded[f];}));}
function fold(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[~^’‘']/g,"").trim();}
function gl(m){return fold(String(m||"").replace(/\([^)]*\)/g,"")).replace(/^(to be |to |a |an |the )/,"");}
// does an English query match a gloss? whole gloss, or one of its comma/slash parts
function glossHit(q,m){q=gl(q);if(!q)return 0;var g=gl(m);if(g===q)return 3;var parts=g.split(/[,;\/]| or /).map(function(p){return p.trim().replace(/^(to be |to |a |an |the )/,"");});
 if(parts.indexOf(q)>=0)return 2;return (" "+g+" ").indexOf(" "+q+" ")>=0?1:0;}

// ---------- layout ----------
var css=document.createElement("link");css.rel="stylesheet";css.href=BASE+"almanac-tools.css";document.head.appendChild(css);
host.className="tsu-tools";
host.appendChild(el("h2",null,"Translate and compare"));
host.appendChild(el("p","tsu-sub","Word lists and sound rules here come straight from the language workbench, and they update whenever it changes. Forms marked “derived” follow the sound rules and are not yet confirmed canon."));

// Translator: the box loads its word lists only when opened
var trWrap=el("div","tsu-tr");host.appendChild(trWrap);
var ph=el("details","group tsu-box"),phs=el("summary",null,"Translator");phs.appendChild(el("small",null,"English and every TSU language, word for word"));ph.appendChild(phs);
ph.appendChild(el("p","tsu-hint","Loading the word lists…"));trWrap.appendChild(ph);
ph.addEventListener("toggle",function(){if(!ph.open||ph.dataset.done)return;ph.dataset.done=1;
 load(["trlex.js","script.js","translator.js"]).then(function(){
  var api=TSUTR.mount({home:C.home,at:".tsu-tr",wrap:"",noForge:true,cands:function(){return [];},
   note:"Word for word: it matches meanings in the word lists and doesn’t apply grammar or word order yet. Tap a word to switch to another match. A word with no match yet shows in angle brackets."});
  ph.remove();var d=trWrap.querySelector(".tsutr details");if(d)d.open=true;var t=trWrap.querySelector("textarea");if(t)t.focus();
 },function(e){ph.querySelector(".tsu-hint").textContent="The word lists didn’t load ("+e.message+").";});});

// Dialect / family box
if(C.dia){var DB={family:["Across the family","Stamfaen and each daughter, side by side"],nok:["Dialects","Standard Nọk in Taucùmù, Nasibumù and Ranakumùng"],vx:["Vatrahu and Vatraxu","A word and its parent"],mou:["Fort and Léger","One word in both registers"]}[C.dia];
 var db=el("details","group tsu-box"),dbs=el("summary",null,DB[0]);dbs.appendChild(el("small",null,DB[1]));db.appendChild(dbs);
 var body=el("div","tsu-body");db.appendChild(body);host.appendChild(db);
 db.addEventListener("toggle",function(){if(!db.open||db.dataset.done)return;db.dataset.done=1;body.textContent="Loading…";
  var need={family:["stamfaen-lex.js","stamfaen-core.js"],nok:["nok-core.js","trlex.js"],vx:["trlex.js"],mou:["trlex.js"]}[C.dia];
  load(need).then(function(){body.textContent="";DIA[C.dia](body);},function(e){body.textContent="The data didn’t load ("+e.message+").";});});}

// Inventory links back to the private workbench
var inv=el("details","group tsu-box"),ivs=el("summary",null,"Linguistic inventories");ivs.appendChild(el("small",null,"The full working documents, in the private workbench"));inv.appendChild(ivs);
var toc=el("div","toc tsu-inv");C.inv.forEach(function(r){var a=el("a","card");a.href=PRIV+r[1];a.target="_blank";a.rel="noopener";a.appendChild(el("b",null,r[0]));a.appendChild(el("span",null,r[2]));toc.appendChild(a);});
inv.appendChild(toc);inv.appendChild(el("p","tsu-hint","These open in the private repository, so they need access to it."));host.appendChild(inv);

// ---------- dialect boxes ----------
function input(body,lab,ph,val){var l=el("label","tsu-lab",lab),i=el("input");i.type="search";i.placeholder=ph;i.value=val||"";i.autocomplete="off";body.appendChild(l);body.appendChild(i);return i;}
function table(body,heads){var w=el("div","tw"),t=el("table","t"),h=el("tr");heads.forEach(function(x){h.appendChild(el("th",null,x));});t.appendChild(h);w.appendChild(t);body.appendChild(w);return t;}
function cell(tr,txt,derived,diff){var td=el("td",diff?"tsu-diff":null);td.appendChild(document.createTextNode(txt||"—"));if(derived&&txt){td.appendChild(document.createTextNode(" "));td.appendChild(el("span","st proposed","Derived"));}tr.appendChild(td);}
function clean(m){return String(m||"").replace(/\s*\([^)]*(Éné|gloss|FC\b|Claude)[^)]*\)/g,"").trim();}
function note(body,t){body.appendChild(el("p","tsu-hint",t));}
var DIA={};
DIA.family=function(body){var S=window.SLEX.filter(function(r){return r.k!=="drift";});
 var COLS=[["sf","Stamfaen"],["rej","Rejfên"],["lyn","Lyndfên"],["sha","Sharafên"],["kan","Kannafên"],["myl","Mylzhfã"],["dor","Dorrwfø"]];
 var q=input(body,"A word in any family language, or its English meaning","for example: tree, hvane, vanje","tree");
 var out=el("div");body.appendChild(out);
 note(body,"Sharafên keeps the Lyndfên ablaut chain unchanged, so most of its forms follow the rules rather than a word list. Typing a new Stamfaen word shows what each daughter would make of it.");
 function form(r,c){if(c==="sha"){var lyn=r.lyn&&r.lyn[0]!=="~"?r.lyn:null;var d=SF.derive(r.sf,"sha");return {w:d&&d.w||"",der:true,same:lyn&&d&&d.w===lyn};}
  var v=r[c]||"";return {w:v.replace(/^~/,""),der:v[0]==="~"};}
 function run(){out.textContent="";var v=q.value.trim();if(!v)return;var fv=fold(v),hits=[];
  S.forEach(function(r){var sc=0;COLS.forEach(function(c){if(c[0]!=="sha"&&fold(r[c[0]])===fv)sc=Math.max(sc,5);});sc=Math.max(sc,glossHit(v,r.m));if(sc)hits.push([sc,r]);});
  hits.sort(function(a,b){return b[0]-a[0];});hits=hits.slice(0,8).map(function(h){return h[1];});
  if(!hits.length){if(/^[a-zæøåäöüêèéã]+$/i.test(v)&&SF.check){var t=table(out,["Language","Form"]);COLS.forEach(function(c){var tr=el("tr");tr.appendChild(el("td",null,c[1]));cell(tr,c[0]==="sf"?v:(SF.derive(v,c[0])||{}).w,c[0]!=="sf");t.appendChild(tr);});
    note(out,"Not in the inventory, so these are the rules applied to “"+v+"” as if it were a Stamfaen root.");}
   else note(out,"No match in the family word list yet.");return;}
  var t=table(out,["Meaning"].concat(COLS.map(function(c){return c[1];})));
  hits.forEach(function(r){var tr=el("tr");tr.appendChild(el("td",null,clean(r.m)));COLS.forEach(function(c){var f=c[0]==="sf"?{w:r.sf}:form(r,c[0]);cell(tr,f.w,f.der);});t.appendChild(tr);});}
 var tm;q.oninput=function(){clearTimeout(tm);tm=setTimeout(run,200);};run();};
DIA.nok=function(body){var L=(window.TRLEX&&TRLEX.nok)||[];
 var q=input(body,"Standard Nọk, or an English word","for example: Kùki'azhè kè?  or: river","Kùki'azhè kè? M'bogạ shöwù ng'shémakù");
 var out=el("div");body.appendChild(out);
 note(body,"Words are converted one at a time by each dialect’s sound rules. Highlighted forms differ from Standard. Suffixes such as -yùn, -rèt and -mètù stay unchanged in Nasibumù.");
 function run(){out.textContent="";var v=q.value.trim();if(!v)return;var words=v.split(/\s+/),eng=[];
  // a single plain-English word: look it up first
  if(words.length<=3&&/^[a-z ]+$/i.test(v)){L.forEach(function(r){var s=glossHit(v,r[1]);if(s>=2)eng.push([s,r]);});eng.sort(function(a,b){return b[0]-a[0];});
   eng=eng.slice(0,6).map(function(e){return {w:e[1][0].replace(/\s*\(.*$/,"").split(/\s*[\/;,]\s*/)[0],m:e[1][1]};});}
  var rows=eng.length?eng:words.map(function(w){return {w:w};});
  var t=table(out,(eng.length?["Meaning"]:[]).concat(["Standard (Zaukumù)","Taucùmù","Nasibumù","Ranakumùng"]));
  rows.forEach(function(r){var w=NOK.norm(r.w),tr=el("tr");if(eng.length)tr.appendChild(el("td",null,clean(r.m)));
   var f=[w,NOK.northern(w),w==="bo"?"lo":w==="ki"?"k'":NOK.western(w),NOK.southern(w)];
   f.forEach(function(x,i){cell(tr,x,false,i>0&&x!==w);});t.appendChild(tr);});
  if(eng.length)note(out,"Matches for “"+v+"” in the Nọk word list. Type Nọk to convert your own line.");}
 var tm;q.oninput=function(){clearTimeout(tm);tm=setTimeout(run,200);};run();};
DIA.vx=function(body){var L=TRLEX.vx||[];
 var q=input(body,"A word in Vatraxu or Vatrahu, or its English meaning","for example: shell, luth","shell");
 var out=el("div");body.appendChild(out);
 function run(){out.textContent="";var v=q.value.trim();if(!v)return;var fv=fold(v),hits=[];
  L.forEach(function(r){var sc=Math.max(fold(r[0])===fv||fold(r[2])===fv?5:0,glossHit(v,r[1]));if(sc&&r[4]!=="retired")hits.push([sc,r]);});
  hits.sort(function(a,b){return b[0]-a[0];});if(!hits.length){note(out,"No match in the Vatraxu word list yet.");return;}
  var t=table(out,["Meaning","Vatrahu (parent)","Vatraxu"]);
  hits.slice(0,8).forEach(function(h){var r=h[1],tr=el("tr"),vh=String(r[2]||"");tr.appendChild(el("td",null,clean(r[1])));cell(tr,vh.replace(/^~/,""),vh[0]==="~");cell(tr,r[0]);t.appendChild(tr);});}
 var tm;q.oninput=function(){clearTimeout(tm);tm=setTimeout(run,200);};run();};
DIA.mou=function(body){var F=TRLEX.mou||[],G=TRLEX.mol||[];
 var q=input(body,"A word in Fort or Léger, or its English meaning","for example: child, good evening","child");
 var out=el("div");body.appendChild(out);
 note(body,"Fort keeps the full cipher and French grammar words. Léger ciphers fully and uses its own pronouns (ja, ndi, vlo, ebá).");
 function run(){out.textContent="";var v=q.value.trim();if(!v)return;var fv=fold(v),byM={},order=[];
  function add(list,k){list.forEach(function(r){var sc=Math.max(fold(r[0])===fv?5:0,glossHit(v,r[1]));if(!sc)return;var key=gl(r[1]);if(!byM[key]){byM[key]={m:r[1],sc:0};order.push(key);}var e=byM[key];e.sc=Math.max(e.sc,sc);if(!e[k])e[k]=r[0];});}
  add(F,"f");add(G,"l");order.sort(function(a,b){return byM[b].sc-byM[a].sc;});
  if(!order.length){note(out,"No match in the Mouane word lists yet.");return;}
  var t=table(out,["Meaning","Fort","Léger"]);order.slice(0,8).forEach(function(k){var e=byM[k],tr=el("tr");tr.appendChild(el("td",null,clean(e.m)));cell(tr,e.f);cell(tr,e.l,false,e.f&&e.l&&e.f!==e.l);t.appendChild(tr);});}
 var tm;q.oninput=function(){clearTimeout(tm);tm=setTimeout(run,200);};run();};
})();
