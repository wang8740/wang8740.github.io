// All text and ordinary links work without this script.
const doc=document.documentElement, zh=doc.lang==='zh-CN';
const menu=document.querySelector('.nav-menu');
const language=document.querySelector('nav .lang');
const langBase=language.getAttribute('href');
function setLocation(id){
  if(document.getElementById(id))language.href=langBase+'#'+id;
  else language.href=langBase;
}
function currentSection(){
  const links=[...document.querySelectorAll('nav > a[href^="#"]')];
  const current=[...document.querySelectorAll('main > section[id],.record, #publications article')].filter(el=>el.getBoundingClientRect().top<=110).pop();
  const item=current?.closest('section')?.id;
  for(const a of links){
    if(a.hash==='#'+item)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
  const hash=location.hash.slice(1), pageTarget=document.getElementById(hash);
  if(pageTarget&&pageTarget.getBoundingClientRect().top>=0&&pageTarget.getBoundingClientRect().top<120)setLocation(hash);
  else setLocation(current?.id??'');
}
let pending=false;
addEventListener('scroll',()=>{
  if(!pending)requestAnimationFrame(()=>{pending=false;currentSection()});
  pending=true;
},{passive:true});
addEventListener('hashchange',currentSection);
addEventListener('load',currentSection);
currentSection();
addEventListener('click',event=>{
  if(!menu.contains(event.target)||event.target.closest('a'))menu.open=false;
});
addEventListener('keydown',event=>{
  if(event.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}
});
menu.addEventListener('focusout',event=>{if(event.relatedTarget&&!menu.contains(event.relatedTarget))menu.open=false});
if(zh){
  const faces=document.querySelector('.font-options');
  const choose=key=>{
    doc.dataset.face=['hei','song','kai'].includes(key)?key:'auto';
    faces.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.face===doc.dataset.face)));
  };
  let pref='auto';
  try{pref=localStorage.getItem('reading-font')}catch{}
  choose(pref);
  faces.hidden=false;
  faces.addEventListener('click',event=>{
    const key=event.target.closest('button')?.dataset.face;
    if(!key)return;
    choose(key);
    try{localStorage.setItem('reading-font',key)}catch{}
  });
}
const filters=document.querySelector('.filters');
if(filters){
  const input=filters.querySelector('input[type=search]'), first=filters.querySelector('input[type=checkbox]');
  const reset=filters.querySelector('button'), output=filters.querySelector('output');
  const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[\p{P}\s]+/gu,'');
  const entries=[...document.querySelectorAll('.papers li')].map(el=>({el,key:normalize(el.textContent+' '+el.dataset.terms+' 王欣然')}));
  function filter(){
    const terms=input.value.trim().split(/\s+/).map(normalize);
    let n=0;
    for(const {el,key} of entries){
      el.hidden=(first.checked&&el.dataset.first!=='true')||terms.some(t=>!key.includes(t));
      if(!el.hidden)n++;
    }
    output.textContent=n?(zh?'显示 '+n+' / '+entries.length+' 篇':n+' of '+entries.length+' papers'):(zh?'没有匹配的论文':'No matching publications');
    reset.hidden=!first.checked&&!input.value;
  }
  reset.onclick=()=>{input.value='';first.checked=false;filter();input.focus()};
  filters.addEventListener('input',filter);
  filters.hidden=false;filter();
}
