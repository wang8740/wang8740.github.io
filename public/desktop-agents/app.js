'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const {demos,pairs,extra}=window.evidence, reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const config={
 slide:['Format a slide','It said “done” 14 times.','Set the body text to 12-point orange and the slide background to red.','Only eight edits passed. With rules, the agent got this slide right every time. This was one of the largest gains we saw.'],
 calc:['Mark weekends','The calendar got harder.','Highlight Saturdays and Sundays in red without changing other cells.','Five runs with rules timed out. One of those still received full credit when the evaluator checked the spreadsheet.'],
 table:['Insert a table','The table was already easy.','Insert five rows and two columns on the Features slide.','Both conditions passed every time. Median task time rose from 8.8 seconds to 11.8 seconds with the rules.']
};
const fixed=n=>n.toFixed(1)+' s',pct=(x,y)=>Math.max(0,Math.min(100,x*100/y))+'%',sgn=n=>(n>0?'+':'')+n.toFixed(2);
function progress(el,t,end){el.value=t;el.style.setProperty('--t',pct(t,end))}
function latest(arr,t){let lo=0,hi=arr.length;while(lo<hi){const j=(lo+hi)>>1;if(arr[j][0]<=t)lo=j+1;else hi=j}return lo-1}
let active=null;
function stop(){if(active)active.pause()}
function clock(speed,draw,change){
 let id=0,last=0;
 const obj={t:0,end:1,playing:false,
 seek(t){this.t=Math.min(this.end,Math.max(0,t));draw(this.t,this.end);if(this.t>=this.end)this.pause();else if(!this.playing)change(false)},
 pause(){this.playing=false;cancelAnimationFrame(id);if(active===this)active=null;change(false)},
 start(){if(this.playing)return;stop();if(this.t>=this.end)this.seek(0);this.playing=true;active=this;last=performance.now();change(true);id=requestAnimationFrame(tick)},
 toggle(){if(this.playing)this.pause();else this.start()}
 };
 function tick(now){
    if(!obj.playing)return;
    const dt=Math.max(0,now-last)/1000;last=now;
    const next=Math.min(obj.end,obj.t+dt*speed());
    if(draw(next,obj.end)!==false)obj.t=next;
    if(obj.t>=obj.end)obj.pause();
    if(obj.playing)id=requestAnimationFrame(tick);
 }
 return obj;
}
function scrub(selector,c){$(selector).oninput=e=>{stop();const v=+e.target.value;c.seek(c.end-v<=0.000999?c.end:v)}}
let selected='slide',clip='slide',demo=demos.slide,marks=true,round=0;
const video=$('#frame'),cover=$('#cover'),ring=$('#ring');
const chapters={
 slide:[[0,'Select the text on the slide'],[3.49,'Change the type size to 12 points'],[5.82,'Choose an orange text color'],[12.7,'Change the slide background to red'],[17.77,'Save the presentation'],[22.25,'Check the final slide']],
 miss:[[0,'Select the text on the slide'],[2.94,'Change the type size to 12 points'],[5.71,'Open the color picker'],[8.76,'Enter orange as #FFA500'],[10.5,'Choose red for the background'],[16.74,'The slide looks close. The evaluator gave it zero.']],
 calc:[[0,'Find the weekend cells in the calendar'],[4.3,'Open the macro editor'],[8.75,'Write a macro to color weekends'],[32.53,'Run the macro'],[37.11,'Check the red cells in the calendar'],[40.68,'Save the spreadsheet']],
 table:[[0,'Find the Features slide'],[2.04,'Open the Insert menu'],[2.89,'Set up the table'],[3.74,'Set the number of columns to two'],[5.63,'Set the number of rows to five'],[6.47,'Insert the table on the slide']]
};
let callback=null, epoch=0, playToken=0, targetTime=null;
video.muted=true;
function buttonState(){
 const done=movie.t>=movie.end,playing=movie.playing;
 $('#play').textContent=playing?'Ⅱ':done?'↻':'▶';
 $('#stage').setAttribute('aria-label',playing?'Pause desktop replay':'Play desktop replay');
 $('#play').setAttribute('aria-label',playing?'Pause recording':done?'Replay recording':'Play recording');
 $('#replayHint').hidden=!done;
}
function unschedule(){
 if(callback!==null)cancelAnimationFrame(callback);
 callback=null;
}
function syncPlayback(){
 if(movie.playing&&!video.seeking&&targetTime===null&&video.readyState>=2)paintFrame(video.currentTime)
}
function schedule(){
 unschedule();
 const ticket=epoch;
 const tick=()=>{
   callback=null;
   if(ticket!==epoch||!movie.playing)return;
   syncPlayback();
   if(movie.playing)callback=requestAnimationFrame(tick)
 };
 callback=requestAnimationFrame(tick);
}
const movie={
 t:0,end:1,playing:false,
 pause(){
  syncPlayback();this.playing=false;playToken++;unschedule();video.pause();
  if(active===this)active=null;
  buttonState()
 },
 seek(t){
  this.pause();t=Math.min(this.end,Math.max(0,t));
  targetTime=t;this.t=t;
  const ix=latest(demo.frames,t+1e-7);
  const onStep=ix>0&&Math.abs(t-demo.frames[ix][0])<.00001;
  const v=onStep?Math.ceil(t*30)/30+.001:t;
  if(video.readyState>=1){
    video.currentTime=Math.min(v,Math.max(0,video.duration-.002));
    if(!video.seeking&&video.readyState>=2){targetTime=null;paintFrame(t)}
  }
  progress($('#seek'),t,this.end);buttonState();
 },
 async start(){
  if(this.playing)return;
  stop();
  if(video.error){chooseClip(clip,false)}
  if(this.t>=this.end||video.ended)this.seek(0);
  this.playing=true;active=this;buttonState();
  const ticket=++playToken;
  video.playbackRate=+$('#rate').value;
  schedule();
  try{await video.play()}catch(e){
   if(ticket!==playToken)return;
   this.pause();
   if(e.name!=='AbortError'&&e.name!=='NotAllowedError')videoError()
  }
 },
 toggle(){if(this.playing)this.pause();else this.start()}
};
function videoError(){movie.pause();$('#wait').textContent='Replay unavailable. Tap to retry.';$('#wait').hidden=false}
video.addEventListener('error',videoError);
video.addEventListener('loadedmetadata',()=>{
 video.playbackRate=+$('#rate').value;
 if(targetTime!==null) video.currentTime=Math.min(targetTime,Math.max(0,video.duration-.002));
});
function ready(){
 if(video.seeking||video.readyState<2)return;
 const t=targetTime??video.currentTime;
 targetTime=null;cover.hidden=true;$('#wait').hidden=true;
 paintFrame(t);buttonState()
}
video.addEventListener('loadeddata',ready);
video.addEventListener('seeked',ready);
video.addEventListener('playing',ready);
video.addEventListener('timeupdate',syncPlayback);
video.addEventListener('pause',()=>{if(movie.playing&&video.paused&&!video.ended)movie.pause()});
video.addEventListener('ended',()=>{if(video.ended){paintFrame(movie.end);movie.pause()}});
$('#rate').onchange=()=>{video.playbackRate=+$('#rate').value};
function put(el,s){if(el.textContent!==s)el.textContent=s}
function paintFrame(t){
 const end=movie.end;
 t=movie.t=Math.min(end,t);
 const i=Math.max(0,latest(demo.frames,t)),j=latest(demo.steps,t),a=demo.steps[j];
 put($('#step'),'Step '+(j+1)+' / '+demo.steps.length);
 put($('#action'),a?a[1]:t<demo.frames[0][0]?'First frame':'Observing');
 put($('#timer'),t.toFixed(1)+' / '+fixed(end));
 put($('#narration'),chapters[clip][Math.max(0,latest(chapters[clip],t))][1]);
 const age=a?t-a[0]:0;
 const visible=marks&&a&&a.length===4&&age<.78&&t<end;
 ring.hidden=!visible;
 if(visible){
   ring.style.left=pct(a[2],1920);ring.style.top=pct(a[3],1080);
   ring.style.opacity=Math.min(1,.35+age*9,Math.max(0,(.78-age)*3));
   ring.style.transform='translate(-50%,-50%) scale('+(1+.28*Math.min(age/.45,1))+')'
 }
 progress($('#seek'),t,end);
 $('#seek').setAttribute('aria-valuetext',fixed(t)+' of '+fixed(end)+', observation '+(i+1)+' of '+demo.frames.length);
}
function chooseClip(key,play=false){
 stop();movie.pause();epoch++;clip=key;demo=demos[key];movie.end=demo.duration;targetTime=null;
 if(video.readyState>=2&&!video.seeking){cover.getContext('2d').drawImage(video,0,0,1920,1080);cover.hidden=false}
 $('#wait').hidden=true;ring.hidden=true;
 $('#choice').hidden=selected!=='slide';$('#recordTime').hidden=selected==='slide';
 $('#recordTime').textContent=(demo.score===100?'Passed':'Missed')+' · '+fixed(demo.duration);
 if(selected==='slide')$('#clip').value=key;
 $('#seek').max=demo.duration;
 $('#sourceLabel').textContent='This replay uses '+demo.frames.length+' screenshots from an earlier test ('+demo.run+', task '+demo.task+', '+demo.settle+' ms delay after actions). The bars summarize separate paired trials. The captions explain the actions. Click positions come from the log.';
 if(key!=='slide')video.removeAttribute('poster');
 video.src=key+'.mp4';video.load();paintFrame(0);buttonState();
 if(play&&!reduceMotion.matches)movie.start()
}
function chooseTask(k,play=true){
 selected=k;$('#taskPick').value=k;
 all('[data-task]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.task===k));
 const [title,head,request,note]=config[k];
 $('#caseTitle').textContent=head;$('#request').textContent=request;$('#take').textContent=note;
 $('#rounds').innerHTML=['base','rules'].map(a=>{
   const label=a==='base'?'Without rules':'With rules',length=pairs[k].filter(r=>r[a].score===100).length;
   return '<div class="group"><div class="row">'+label+'<b>'+length+' of 7</b></div><div class="bar"><span style="width:'+pct(length,7)+'"></span></div></div>';
 }).join('');
 selectPair(0);chooseClip(k,play)
}
function stepFrame(delta){
 stop();const ix=latest(demo.frames,movie.t+0.0000001);
 const next=delta>0?ix+1:ix>=0&&movie.t-demo.frames[ix][0]>.001?ix:ix-1;
 movie.seek(next<0?0:next>=demo.frames.length?demo.duration:demo.frames[next][0])
}
function toggleMovie(){movie.toggle()}
function expand(force){
 const on=force??!$('#viewer').classList.contains('wide');
 $('#viewer').classList.toggle('wide',on);document.body.classList.toggle('locked',on);
 $('#large').title=on?'Exit expanded player':'Expand player';$('#large').setAttribute('aria-label',$('#large').title);
 for(const s of ['nav','header','.tabs','#scorecard','.evidenceNote','footer'])$(s).inert=on;
 all('main > :not(#demos)').forEach(n=>n.inert=on);
 $('#large').focus({preventScroll:true});
}
$('#large').onclick=()=>expand();
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#viewer').classList.contains('wide'))expand(false)});
$('#stage').onclick=$('#play').onclick=toggleMovie;
$('#stage').onkeydown=e=>{if([' ','Enter','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(e.key.startsWith('Arrow'))stepFrame(e.key==='ArrowRight'?1:-1);else toggleMovie()}};
$('#prev').onclick=()=>stepFrame(-1);$('#next').onclick=()=>stepFrame(1);
$('#overlay').onclick=()=>{marks=!marks;$('#overlay').setAttribute('aria-pressed',marks);$('#overlay').textContent='Click marks '+(marks?'on':'off');paintFrame(movie.t)};
$('#clip').onchange=e=>chooseClip(e.target.value,true);
all('[data-task]').forEach(b=>b.onclick=()=>chooseTask(b.dataset.task));
scrub('#seek',movie);
let pair,tracks=[];
const trace=clock(()=>+$('#traceRate').value,paintTrace,playing=>$('#tracePlay').textContent=playing?'Ⅱ Pause':trace.t>=trace.end?'↻ Replay':'▶ Play both');
function paintTrace(t,end){
  for(const x of tracks){
    let a=x.data,j=latest(a.steps,t);
    x.cursor.style.left=pct(t,end);
    x.cursor.hidden=t>a.duration+.01;
    if(x.j!==j||x.done!==(t>=a.duration)){
      x.j=j;x.done=t>=a.duration;
      x.steps.forEach((b,i)=>b.classList.toggle('lit',i<=j));
      x.act.textContent=(j+1)+' / '+a.steps.length+' · '+(x.done?(a.end==='timeout'?'TIMEOUT':'DONE'):j<0?'Awaiting first step':a.steps[j][1]);
      x.out.textContent=x.done?(a.score===100?'100 pts':'0 pts')+' · '+fixed(a.duration):'Running';
      x.out.style.color=x.done?(a.score===100?'var(--green)':'var(--accent)'):'var(--muted)'
    }
  }
  progress($('#traceSeek'),t,end);$('#traceTime').textContent=fixed(t);
}
function selectPair(n){
 stop();round=n;pair=pairs[selected][n];trace.end=Math.max(pair.base.duration,pair.rules.duration);
 $('#traceSeek').max=trace.end;$('#seed').textContent='Desktop seed '+pair.base.seed;
 $('#pairTitle').textContent=config[selected][0]+' · Round '+(n+1);
 all('#picks button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
 $('#lanes').replaceChildren();tracks=[];
 for(const arm of ['base','rules']){
   let a=pair[arm],lane=document.createElement('div');lane.className='lane';
   lane.innerHTML='<div class="row"><b>'+(arm==='base'?'Base':'With rules')+'</b><span class="act"></span><span class="outcome"></span></div><div class="track"><i style="width:'+pct(a.duration,trace.end)+'"></i>'+a.steps.map(([ts,title])=>'<span class="'+(title.startsWith('Type')?'type':'')+'" style="left:'+pct(ts,trace.end)+'" title="'+title+' · '+fixed(ts)+'"></span>').join('')+'<u></u></div>';
   $('#lanes').appendChild(lane);
   tracks.push({data:a,steps:[...lane.querySelectorAll('.track span')],act:lane.querySelector('.act'),out:lane.querySelector('.outcome'),cursor:lane.querySelector('u')})
 }
 const hex=a=>a.steps.find(s=>s[1].startsWith('Type #')&&s[1]!=='Type #FF0000');
 const color=h=>h?'<button class="hex inkJump" data-second="'+h[0]+'" style="--chip:'+h[1].slice(5)+'" title="Seek to the recorded input">'+h[1].slice(5)+'</button>':'no separate orange hex entry';
 $('#insight').innerHTML=selected==='slide'?'Jump to a typed orange &nbsp;·&nbsp; Base '+color(hex(pair.base))+' &nbsp; / &nbsp; With rules '+color(hex(pair.rules))+'.':selected==='calc'?'A timeout marks the time limit. The evaluator can still award full credit for the saved sheet.':'Both runs passed. Compare how long each one took to finish.';
 $('#insight').innerHTML+='<div class="caption">Rust ticks mark typed text. Green ticks mark other input. Each shaded bar covers the run’s duration. Scores come from the evaluator.</div>';
 all('[data-second]').forEach(b=>b.onclick=()=>{stop();trace.seek(+b.dataset.second)});
 trace.seek(trace.end);
}
function inspect(n){selectPair(n);$('.trace').scrollIntoView({block:'center'});if(!reduceMotion.matches)trace.start()}
for(let i=0;i<7;i++){const b=document.createElement('button');b.textContent=i+1;b.setAttribute('aria-label','Round '+(i+1));b.onclick=()=>selectPair(i);$('#picks').appendChild(b)}
$('#inspect').onclick=e=>{e.preventDefault();inspect(round)};
all('[data-jump]').forEach(b=>b.onclick=()=>{if(selected!=='slide')chooseTask('slide',false);selectPair(+b.dataset.jump-1);$('.trace').scrollIntoView({block:'center'})});
$('#taskPick').onchange=e=>chooseTask(e.target.value,false);
$('#tracePlay').onclick=()=>trace.toggle();scrub('#traceSeek',trace);
function shuffle(){
 const colors=Math.random()<.5?['#FF8000','#FF7F00']:['#FF7F00','#FF8000'];
 $('#again').hidden=true;$('#answer').textContent='Select a swatch to reveal both codes.';
 all('.swatches button').forEach((b,i)=>{
 b.style.backgroundColor=colors[i];b.textContent='AB'[i];b.removeAttribute('aria-disabled');b.setAttribute('aria-label','Choose swatch '+b.textContent);
 b.onclick=()=>{
   $('#answer').textContent=(colors[i]==='#FF8000'?'You picked the rule’s orange.':'You picked the other orange.')+' The rule specified #FF8000. This is a visual illustration.';
   all('.swatches button').forEach((c,n)=>{c.textContent='AB'[n]+' · '+colors[n];c.setAttribute('aria-label',c.textContent);c.setAttribute('aria-disabled','true');c.onclick=null});$('#again').hidden=false;
 };
 });
}
$('#again').onclick=shuffle;shuffle();
function p2(episodes){
  const s=episodes.filter(e=>e[0]===100).length,n=episodes.length;
  return 100*s*(s-1)/(n*(n-1));
}
function renderSubset(){
  const group=$('#subset').value;
  const deltas=extra.filter(r=>group==='both'||+group===r[1]).map(row=>[p2(row[2]),p2(row[3])]);
  const mean=i=>deltas.reduce((a,row)=>a+row[i],0)/deltas.length;
  const b=mean(0),r=mean(1);
  $('#pbase').textContent=b.toFixed(2)+'%';$('#prule').textContent=r.toFixed(2)+'%';$('#pgain').textContent=sgn(r-b)+' pts';
  $('#interval').textContent='95% interval for the gain, '+({both:'+0.78 to +11.46',0:'−0.75 to +9.64',1:'−1.19 to +55.95'})[group]+' points';
  const counts=[1,0,-1].map(s=>deltas.filter(([x,y])=>Math.sign(y-x)===s).length);
  $('#counts').innerHTML=['improved','unchanged','declined'].map((t,i)=>'<b>'+counts[i]+' '+t+'</b>').join('');
  $('#matrix').replaceChildren();
  counts.forEach((n,j)=>{
    const el=document.createElement('i');el.className=['in','flat','out'][j];el.style.width=pct(n,deltas.length);$('#matrix').appendChild(el)
  });
}
$('#subset').onchange=renderSubset;renderSubset();
const x=t=>58+4.95*t,y=v=>216-2.45*v;
const samples=[2,3].map(a=>extra.flatMap(r=>r[a].filter(([z,t])=>z===100&&t<=120).map(([z,t])=>[t,100/extra.length/r[a].length])).sort((a,b)=>a[0]-b[0]));
let svg='<defs><clipPath id="reveal"><rect id="extent" x="55" y="12" height="210" width="600"/></clipPath></defs>';
for(let z=0;z<=80;z+=20)svg+='<path d="M58 '+y(z)+'H652" stroke="#dbe2de"/><text x="48" y="'+(y(z)+5)+'" text-anchor="end">'+z+'%</text>';
for(let t=0;t<=120;t+=30)svg+='<text x="'+x(t)+'" y="241" text-anchor="middle">'+t+'s</text>';
samples.forEach((events,i)=>{
 let path='M58 216',n=0;
 events.forEach(([t,v])=>{n+=v;path+='H'+x(t).toFixed(3)+'V'+y(n).toFixed(3)});path+='H652';
 const line='<path fill="none" d="'+path+'" '+(i?'stroke="#036251" stroke-width="3.5"':'stroke="#253334" stroke-width="2.7" stroke-dasharray="6 3"');
 svg+=line+' opacity=".17"/>'+line+' clip-path="url(#reveal)"/>'
});
$('#plot').innerHTML=svg+'<path id="cursor" stroke="#ca5a2d" stroke-width="1.7"/><circle id="p0" r="5" fill="#253334" stroke="white"/><circle id="p1" r="6" fill="#036251" stroke="white"/>';
const deadline=clock(()=>10,t=>{
 const total=samples.map((events,i)=>{
   const rate=events.reduce((a,[time,w])=>a+(time<=t?w:0),0);
   $(i?'#rules':'#base').textContent=rate.toFixed(2)+'%';
   $('#p'+i).setAttribute('cx',x(t));$('#p'+i).setAttribute('cy',y(rate));return rate;
 });
 $('#extent').setAttribute('width',x(t)-55);$('#cursor').setAttribute('d','M'+x(t)+' 16V216');
 $('#diff').textContent=sgn(total[1]-total[0])+' pts';$('#clock').textContent=fixed(t);
 progress($('#deadline'),t,120);
 all('[data-time]').forEach(e=>e.setAttribute('aria-pressed',+e.dataset.time===t))
},running=>$('#deadlinePlay').textContent=running?'Ⅱ Pause':deadline.t>=120?'↻ Replay':'▶ Play');
deadline.end=120;deadline.seek(60);let played=false;
$('#deadlinePlay').onclick=()=>{if(!played)deadline.seek(0);played=true;deadline.toggle()};
scrub('#deadline',deadline);
$('#deadline').addEventListener('input',()=>played=true);
all('[data-time]').forEach(b=>b.onclick=()=>{stop();played=true;deadline.seek(+b.dataset.time)});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
reduceMotion.addEventListener('change',e=>{if(e.matches)stop()});
chooseTask('slide',false);
let initial=true;
if('IntersectionObserver' in window){
 const enter=new IntersectionObserver(items=>{for(const e of items)if(e.isIntersecting){e.target.classList.add('visible');enter.unobserve(e.target)}},{threshold:.12});enter.observe($('#matrix'));
 const seen=new IntersectionObserver(entries=>{for(const e of entries){
   const c=e.target.id==='viewer'?movie:e.target.id==='plot'?deadline:trace;
   if(e.intersectionRatio===0&&c.playing)c.pause();
   if(c===movie&&initial&&e.intersectionRatio>.45){
     initial=false;
     if(!reduceMotion.matches&&!document.hidden&&movie.t===0&&!active&&!location.hash)movie.start()
   }
 }},{threshold:[0,.45,.6]});
 [$('#viewer'),$('#plot'),$('.trace')].forEach(n=>seen.observe(n))
}
