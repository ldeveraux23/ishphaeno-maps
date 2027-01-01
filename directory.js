/* The find box on directory.html (built by build_directory.py). A match also shows the pages it sits under. */
(function(){
var F=document.getElementById('df'),N=document.getElementById('dn'),J=document.getElementById('dj'),SP={'ə':'e','æ':'a','ø':'o','þ':'t','ð':'d','ħ':'h','ʁ':'r'};
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f‘’'ʼ]/g,'').replace(/[əæøþðħʁ]/g,function(c){return SP[c]})}
function hit(e,w){if(e.k==null)e.k=norm([].map.call(e.children,function(x){return x.textContent}).join(' '));return w.every(function(x){return e.k.indexOf(x)>=0})}
function show(li,w,up){var me=up||hit(li.firstElementChild,w),any=me,sub=li.querySelector(':scope>ul');
 if(sub)[].forEach.call(sub.children,function(c){any=show(c,w,me)||any});li.hidden=!any;return any}
function find(){var w=norm(F.value.trim()).split(/\s+/).filter(Boolean),any=false;
 document.querySelectorAll('#dl section').forEach(function(s){var all=w.length>0&&hit(s.querySelector('h2'),w),on=false;
  [].forEach.call(s.querySelector('ul').children,function(c){on=show(c,w,all)||on});s.hidden=!on;any=any||on});
 J.hidden=w.length>0;N.textContent=any?'':'No page has that name. The almanac search in the menu looks inside pages too.'}
F.addEventListener('input',find);if(F.value)find();
})();
