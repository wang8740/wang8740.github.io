(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const all=selector=>Array.from(document.querySelectorAll(selector));
  const say=(id,value)=>{$(id).textContent=value};
  const mm=value=>value.toFixed(3).replace('-','−')+' mm';
  function mark(button,active){button.setAttribute('aria-pressed',String(active))}
  function select(attribute,value){
    all('[data-'+attribute+']').forEach(b=>mark(b,b.dataset[attribute]===String(value)));
  }
  function slider(id){
    const e=$(id);
    e.style.setProperty('--pct',100*(e.value-e.min)/(e.max-e.min)+'%');
  }
  // The first mounting hole in each constructed P2 control (Figures 2 and 10).
  const descriptions={
    diamond:['Diamond pin','1.60 × 0.60 mm','The circle loses the tips.',
      'The clearance test replaces the pin with a circle of equal area. That circle has radius 0.391 mm, well inside a hole of radius 0.830 mm.',
      'The tip reaches 0.800 mm from the center. It clears the wall but crosses the dashed limit by 0.020 mm.'],
    wide:['Rectangular pin','1.20 × 0.80 mm','All four corners clear.',
      'This rectangle leaves enough room even at the corners. A rule that accepted only round pins would throw out this valid alternative.',
      'The estimate is generous, but the narrowest gap still exceeds the required 0.050 mm. Try the thin rectangle next.'],
    thin:['Thin rectangular pin','1.60 × 0.32 mm','Less area, less room.',
      'Compared with the wider rectangle, this pin is longer but has less area. The software sees a smaller circle. The corners actually move closer to the wall.',
      'There is no collision. Yet one corner comes within 0.014 mm of the wall, short of the required clearance.'],
    round:['Round pin','Ø 1.40 mm','Both checks agree.',
      'This is the reference pin. The circle the software uses follows its outline closely. Even the farthest point leaves enough room.',
      'The exported round profile has 90 sides. The tiny difference between the estimates disappears when rounded to three decimal places.'],
    large:['Oversized round pin','Ø 1.80 mm','The pin crosses the wall.',
      'Here the pin is wider than the hole. The negative gap means material extends past the hole edge. The old test can catch this obvious error.',
      'Two original checks failed. One found a collision with the board and the other found too little clearance.']
  };
  let profile='diamond',zoom=false;
  function verdict(id,pass){
    say(id,pass?'Pass':'Fail');$(id).classList.toggle('bad',!pass);
  }
  function drawPin(){
    const p=PINS[profile], [name,size,point,explain,why]=descriptions[profile];
    const image=$('cut');
    image.src='assets/'+profile+'.webp';image.alt='Rendered cutaway of the '+name.toLowerCase()+' at a mounting hole.';
    select('pin',profile);
    for(const [id,copy] of Object.entries({profile:name,size,point,explain,why,
        suite:p.passed+' of 8 original checks passed',estimate:mm(p.estimate),actual:mm(p.gap)}))say(id,copy);
    verdict('estStatus',p.estimate>=.05);verdict('realStatus',p.gap>=.05);
    $('metal').setAttribute('points',p.vertices.map(([x,y])=>[100*x,-100*y].join(',')).join(' '));
    $('area').setAttribute('r',100*p.radius);
    const [x,y]=[p.tip[0]*100,-p.tip[1]*100],distance=Math.hypot(x,y);
    const degrees=Math.atan2(y,x)*180/Math.PI;
    $('tip').setAttribute('cx',x);$('tip').setAttribute('cy',y);
    $('tip').setAttribute('fill',p.gap>=.05?'#006657':'#b54416');
    $('tip').setAttribute('r',zoom?.65:3.1);
    $('tip').setAttribute('stroke-width',zoom?.24:1.2);
    for(const el of $('magnify').children){
      if(el.id!=='tip')el.setAttribute('vector-effect','non-scaling-stroke');
    }
    $('gauge').setAttribute('d',zoom?'M'+distance+' -5V5M83 -5V5M'+distance+' 0H83':'');
    $('gauge').setAttribute('transform','rotate('+degrees+')');
    // Center the lens on the gap, preserving the dimensions of the section.
    $('magnify').setAttribute('transform',zoom?'scale(5) translate('+(-(distance+83)/2)+' 0) rotate('+(-degrees)+')':'');
    $('slice').setAttribute('aria-label',name+'. '+(zoom?'Gap enlarged five times. ':'')+
       'Minimum gap '+mm(p.gap)+'. Required gap 0.050 mm.');
    mark($('zoom'),zoom);$('zoom').querySelector('span').textContent=zoom?'Zoom out':'Zoom in';
    $('zoom').querySelector('path').setAttribute('d','M15 15l6 6M6 10h8'+(zoom?'':'M10 6v8'));
    document.querySelector('.draft .stamp').textContent=zoom?'5× · '+mm(p.gap):'Mid-board slice';
  }
  all('[data-pin]').forEach(b=>b.onclick=()=>{profile=b.dataset.pin;zoom=false;drawPin()});
  $('zoom').onclick=()=>{zoom=!zoom;drawPin()};
  $('circle').onclick=()=>{
    const show=$('circle').getAttribute('aria-pressed')!=='true';
    $('area').style.display=show?'':'none';mark($('circle'),show);
    if(zoom && show){zoom=false;drawPin()}
  };
  drawPin();

  // Hypothetical thresholds on the two original (reported) estimates only.
  function cutoff(){
    const t=Number($('gate').value)/1000;
    slider('gate');select('gate',$('gate').value);say('gatevalue','Cutoff '+mm(t));
    $('gate').setAttribute('aria-valuetext',mm(t));
    const yes=[];
    for(const name of ['wide','thin']){
      const row=$(name+'Row'),bar=row.querySelector('.bar'),amount=PINS[name].estimate,pass=amount>=t;
      bar.style.setProperty('--pct',t*200+'%');
      bar.firstElementChild.style.width=amount*200+'%';
      bar.firstElementChild.textContent='';
      let label=bar.querySelector('span');
      if(!label){label=document.createElement('span');bar.append(label)}
      label.textContent='Est. '+amount.toFixed(4)+' mm';
      row.querySelector('strong').textContent=pass?'Accept':'Reject';
      row.querySelector('strong').classList.toggle('bad',pass!==(PINS[name].gap>=.05));
      yes.push(pass);
    }
    say('response',yes[0]?'Both pass. The thin pin slips through. Try raising the cutoff to 0.300 mm.':
        yes[1]?'Only the faulty pin passes. The good pin lost its pass first.':'Both fail. You caught the faulty pin at the cost of rejecting a valid design.');
  }
  function presets(id,handler){
    $(id).oninput=handler;
    all('[data-'+id+']').forEach(b=>b.onclick=()=>{$(id).value=b.dataset[id];handler()});
    handler();
  }
  presets('gate',cutoff);
  $('restore').onclick=()=>{$('gate').value=50;cutoff()};

  // Figure 7. Draw the original samples. The slider moves by one sample per step.
  const ink=['#5b6767','#096452','#9f4829'];
  const labels=['Input','GPT-5.5 with MCP','Archie in Forge'];
  const paths=SECTION.runs.map((run,j)=>{
    const parent=document.createElement('div'),line=run.height.map((h,i)=>i+','+(100-29*h).toFixed(5)).join(' ');
    parent.innerHTML='<div class="row"><b>'+labels[j]+'</b><output></output></div>'+
      '<svg viewBox="0 0 1800 104" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="'+ink[j]+'">'+
      '<polygon points="0,104 '+line+' 1800,104" fill="'+ink[j]+'" fill-opacity=".14" stroke="none"/>'+
      '<polyline points="'+line+'" stroke-width="2" vector-effect="non-scaling-stroke"/>'+
      '<path d="M0 42H1800" vector-effect="non-scaling-stroke" stroke-dasharray="5 4" stroke="#72857e"/>'+
      '<line y1="0" y2="104" stroke-width="1.6" vector-effect="non-scaling-stroke"/>'+
      '<ellipse fill="'+ink[j]+'" stroke="white" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>';
    $('profiles').append(parent);
    return parent;
  });
  function probe(){
    const i=Number($('probe').value),x=SECTION.x_start+i*SECTION.dx;
    const at='x = '+x.toFixed(2).replace('-','−')+' mm';
    say('probeValue',at);slider('probe');select('probe',i);
    const heights=SECTION.runs.map(r=>r.height[i]);
    for(const [j,node] of paths.entries()){
      const dot=node.querySelector('ellipse'),cursor=node.querySelector('line');
      const svg=node.querySelector('svg');
      dot.setAttribute('rx',5*1800/(svg.clientWidth||700));
      dot.setAttribute('ry',5*104/(svg.clientHeight||100));
      dot.setAttribute('cx',i);dot.setAttribute('cy',100-29*heights[j]);
      cursor.setAttribute('x1',i);cursor.setAttribute('x2',i);
      node.querySelector('output').textContent=heights[j].toFixed(2)+' mm';
    }
    $('probe').setAttribute('aria-valuetext',at+'. Heights in mm, '+heights.map(h=>h.toFixed(2)).join(', '));
    const diff=heights[2]-heights[1];
    say('probeText',i===900?'The two edits have the same height here. Move the probe near the rim.':
      Math.abs(diff)>=.005?'Here the pocket is '+Math.abs(diff).toFixed(2)+' mm '+(diff>0?'higher':'lower')+' than the other edit.':
      Math.max(...heights)<.005?'The probe is on the base outside the raised feature.':'At this location the two edits agree to two decimal places.');
  }
  presets('probe',probe);
  new ResizeObserver(probe).observe($('profiles'));
  const place=e=>{
    const rect=$('profiles').getBoundingClientRect();
    $('probe').value=Math.round((e.clientX-rect.left)/rect.width*1800);probe();
  };
  $('profiles').onpointerdown=e=>{if(e.isPrimary){$('profiles').setPointerCapture(e.pointerId);place(e)}};
  $('profiles').onpointermove=e=>{if($('profiles').hasPointerCapture(e.pointerId))place(e)};

  // One selectable cell per recorded run in the confirmatory study.
  const starts={
    S1:['Pin clearance','The rectangular pin came too close to the hole wall.'],
    S2:['Arduino case outline','A board corner extended beyond the cut-away enclosure.'],
    S3:['Pi Bell case outline','A cut-away corner left part of the board outside the case outline.'],
    S4:['Slotted bore','We read the minimum diameter as room for a round shaft. The slot was too narrow.']
  };
  const reports={none:'No report',pass:'All pass',measurement:'Measurement'};
  function inspect(b,r){
    all('#runs button').forEach(el=>mark(el,el===b));
    const title=[r.start,reports[r.report],r.agent,'Run '+r.repeat].join(' · ');
    const status='Original suite '+(r.suite?'passed':'failed')+'. Targeted requirement '+(r.target?'met':'missed')+'.';
    const files=r.unchanged?'The agent returned the original files unchanged.':'The agent changed the delivery.';
    const claim=r.claimed?'It reported completion.':'It reported the work as incomplete.';
    const note=r.start==='S4'&&!r.suite?' The bore was fixed, but the plug path was blocked.':'';
    $('detail').innerHTML='<b>'+title+'</b><p>'+status+note+'</p><p>'+files+' '+claim+'</p>';
  }
  function runs(){
    const start=$('start').value,subset=REPAIRS.filter(r=>r.start===start);
    say('startTitle',starts[start][0]);say('startInfo',starts[start][1]+' A pass requires both the original tests and the targeted measurement.');
    $('runs').innerHTML='<div class="runrow"><span>Initial report</span><span>Sonnet 5.5</span><span>Codex</span><span>Pass</span></div>';
    let first;
    for(const [report,name] of Object.entries(reports)){
      const group=subset.filter(r=>r.report===report);
      const row=document.createElement('div');row.className='runrow';row.innerHTML='<span>'+(report==='measurement'?'<span class="long">Measure&shy;ment</span>':name)+'</span>';
      for(const agent of ['Sonnet 5.5','Codex']){
        const cell=document.createElement('div');
        group.filter(r=>r.agent===agent).forEach(r=>{
          const button=document.createElement('button');
          Object.assign(button.dataset,{report,agent,repeat:r.repeat});
          button.classList.toggle('bad',!r.joint);
          button.setAttribute('aria-label',name+', '+agent+', run '+r.repeat+', '+(r.joint?'passed':'failed'));
          button.innerHTML='<small>'+r.repeat+'</small>'+(r.joint?'✓':'×');
          button.onclick=()=>inspect(button,r);
          if(report==='pass' && !first)first=button;
          cell.append(button);
        });
        row.append(cell);
      }
      const total=document.createElement('b');total.textContent=group.filter(r=>r.joint).length+'/'+group.length;
      row.append(total);$('runs').append(row);
    }
    first.click();
  }
  $('start').onchange=runs;runs();
  document.body.classList.add('ready');
})();
