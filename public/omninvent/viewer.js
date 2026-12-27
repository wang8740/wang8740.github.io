// Orthographic rendering of the submitted P2 control. The unmodified mesh and
// nominal board are indexed in mesh.js. Only the board receives a display offset.
(() => {
  'use strict';
  const get=id=>document.getElementById(id), canvas=get('cad'), figure=get('model');
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true, premultipliedAlpha:false});
  if(!gl || !window.P2) return; // Keep the original paper render as a fallback.
  const program=gl.createProgram();
  function shader(type,source){
    const s=gl.createShader(type);
    gl.shaderSource(s,source); gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);
  }
  shader(gl.VERTEX_SHADER,`
    attribute vec3 point, normal;
    attribute float material;
    uniform mat3 basis;
    uniform vec3 center;
    uniform float lift;
    uniform vec2 scale;
    varying vec3 p, n, viewN;
    varying float m;
    void main(){
      p=point;
      m=material;
      if (m==3.0) p.z+=lift;
      n=normal;
      viewN=basis*n;
      vec3 q=basis*(p-center);
      gl_Position=vec4(q.xy*scale,-q.z/120.,1.);
    }`);
  shader(gl.FRAGMENT_SHADER,`
    precision highp float;
    varying vec3 p,n,viewN;
    varying float m;
    uniform float lift,detail;
    uniform vec2 axes[4];
    float box(vec2 u,vec2 halfSize,float r){
      vec2 q=abs(u)-halfSize+r;
      return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;
    }
    void main(){
      vec2 xy=p.xy;
      float outer=box(xy,vec2(38.5,27.5),5.0);
      if(m>3.5){
        float shadow=box(xy-vec2(1.0,1.5),vec2(38.5,27.5),5.);
        gl_FragColor=vec4(.11,.21,.19, .17*exp(-max(shadow,0.)*.29)+.1*exp(-max(outer,0.)*.84));
        return;
      }
      if(detail>0.0 && m<.5 && p.z>1.51 && distance(xy,axes[1])>max(8.,(1.-detail)*95.)) discard;
      vec3 N=normalize(viewN);
      float rim=pow(1.0-clamp(N.z,0.,1.),3.);
      vec3 L=normalize(vec3(-.52,.75,.55));
      float sun=max(0.,dot(N,L));
      float shine=pow(max(0.,dot(N,normalize(L+vec3(0.,0.,1.)))),22.);
      float hole=200.;
      for(int i=0;i<4;i++) hole=min(hole,distance(xy,axes[i]));
      vec3 color; float alpha=1.;
      float lighting=.70+.26*sun+.12*n.z+.05*N.x;
      if (m<.5) {
        float inside=box(xy,vec2(37.,26.),5.);
        color=vec3(.85,.846,.806)*lighting;
        if(n.z>.9 && p.z<2.){
          float edge=max(0.,-inside);
          float shade=box(xy-vec2(-14.41+lift*.08,lift*.065),vec2(21.59,8.89),.2);
          float blur=2.+lift*.36;
          color*=1.-.22*exp(-edge*.35)-.11*exp(-edge*.055);
          color*=1.-.19*(1.-smoothstep(-blur,blur,shade))*exp(-.038*lift);
          color*=1.-.25*exp(-max(0.,hole-1.1)*1.4);
        } else if(n.z<.5 && outer<-.25){
          color*=.85+.17*smoothstep(0.,21.,p.z);
        }
        color+=.04*rim+.05*shine;
      } else if(m<2.5) {
        color=m<1.5?vec3(.84,.405,.15):vec3(1.,.51,.13);
        color*=.61+.44*sun+.19*n.z;
        color+=.09*rim+.18*shine;
        if(m<1.5) color*=.74+.26*smoothstep(1.5,3.6,p.z);
      } else {
        color=vec3(.035,.397,.325)*(.63+.39*sun+.14*n.z);
        color+=.046*rim+.08*shine;
        float edge=min(21.59-abs(xy.x+14.41),8.89-abs(xy.y));
        if(n.z>.8){
          color+=.045*(1.-smoothstep(0.,.15,max(edge,0.)));
          if(hole<.89) color=mix(color,vec3(.86,.89,.72),.42);
        }
        if(hole<.84 && n.z<.2) color=vec3(.13,.24,.19)*lighting;
        alpha=1.-detail*.48*smoothstep(.0,1.0,lift);
      }
      gl_FragColor=vec4(color,alpha);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const uniform=k=>gl.getUniformLocation(program,k);
  const {vertices,faces,holes}=window.P2;
  const data=[];
  function face(A,B,C,m){
    const [x,y,z]=B.map((v,i)=>v-A[i]),[a,b,c]=C.map((v,i)=>v-A[i]);
    const n=[y*c-z*b,z*a-x*c,x*b-y*a],r=Math.hypot(...n)||1;
    for(const v of [A,B,C])data.push(...v,...n.map(q=>q/r),m);
  }
  const floor=[[-70,-65,-.04],[70,-65,-.04],[70,65,-.04],[-70,65,-.04]];
  for (let i=1;i<=2;i++)face(floor[0],floor[i],floor[i+1],4);
  const ordered=faces.slice().sort((a,b)=>a[3]-b[3]);
  for(const [i,j,k,m] of ordered)face(vertices[i],vertices[j],vertices[k],m);
  const board=6+3*ordered.findIndex(f=>f[3]===3);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
  function attr(k,size,offset){
    const a=gl.getAttribLocation(program,k);
    gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,gl.FLOAT,false,28,offset);
  }
  attr('point',3,0);attr('normal',3,12);attr('material',1,24);
  gl.uniform2fv(uniform('axes[0]'),holes.flat());
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const angle=.46, pitch=.82, lift=get('lift'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let az=angle,el=pitch,detail=0,amount=.85,zoomed=false,session=0,drag,raf;
  const blend=(a,b,t)=>a+(b-a)*t;
  function draw(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w || !h) return;
    const ratio=Math.min(2.5,Math.max(1.5,devicePixelRatio));
    const dw=Math.round(w*ratio),dh=Math.round(h*ratio);
    if(canvas.width!==dw || canvas.height!==dh){canvas.width=dw;canvas.height=dh;}
    gl.viewport(0,0,dw,dh);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const ca=Math.cos(az),sa=Math.sin(az),ce=Math.cos(el),se=Math.sin(el);
    const height=amount*blend(30,3.4,detail);
    const span=blend(Math.max(103,(Math.hypot(77,55)*se+23.4*ce+5)*w/h),5.9+height*.85,detail);
    const focus=[blend(0,holes[1][0],detail),blend(0,holes[1][1],detail),blend(12,5.65+height*.33,detail)];
    gl.uniformMatrix3fv(uniform('basis'),false,[ca,-sa*se,sa*ce,sa,ca*se,-ca*ce,0,ce,se]);
    gl.uniform2f(uniform('scale'),2/span,2*w/h/span);
    gl.uniform3fv(uniform('center'),focus);gl.uniform1f(uniform('lift'),height);gl.uniform1f(uniform('detail'),detail);
    gl.drawArrays(gl.TRIANGLES,0,board);
    gl.drawArrays(gl.TRIANGLES,board,data.length/7-board);
    // The target follows the projection of a real pin axis.
    const u=holes[1][0]-focus[0],v=holes[1][1]-focus[1];
    const px=w*(.5+(u*ca+v*sa)/span),py=h*.5-w*((v*ca-u*sa)*se+(6.4-focus[2])*ce)/span;
    const target=get('hotspot');
    target.style.transform='translate('+(px+38)+'px,'+(py-10)+'px) translate(-50%,-50%)';
    get('pinGap').hidden=detail<.995;
    target.hidden=zoomed || detail>0 || el<.76 || !!drag || Math.abs(az-angle)>1.4;
    canvas.dataset.pose=[az,el,detail,amount].map(v=>v.toFixed(3)).join(',');
  }
  function request(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw()})}
  function controls(){
    lift.value=Math.round(amount*100);
    lift.style.setProperty('--pct',lift.value+'%');
    lift.setAttribute('aria-valuetext',amount?lift.value+'% lifted for display':'Seated');
    get('seat').textContent=amount?'Seat board':'Lift board';
    get('full').setAttribute('aria-pressed',!zoomed);
    get('closeup').setAttribute('aria-pressed',zoomed);
  }
  function transition(a,e,d,l,ms=520){
    const ticket=++session, begin=performance.now(),start=[az,el,detail,amount];
    zoomed=!!d;
    function tick(t){
      if(session!==ticket) return;
      const f=reduced.matches?1:Math.min(1,Math.max(0,(t-begin)/ms)),k=f*f*(3-2*f);
      az=blend(start[0],a,k);el=blend(start[1],e,k);detail=blend(start[2],d,k);amount=blend(start[3],l,k);
      if(f===1){detail=d;amount=l;}
      controls();draw();
      if(f<1) requestAnimationFrame(tick);
    }
    tick(begin);
  }
  function stop(){
    session++;detail=+zoomed;
    get('model').classList.add('used');
  }
  const reset=()=>{figure.classList.remove('used');transition(angle,pitch,0,.85)};
  get('full').onclick=reset;
  get('reset').onclick=reset;
  get('closeup').onclick=()=>transition(.52,1.12,1,0,620);
  get('hotspot').onclick=()=>{get('closeup').focus({preventScroll:true});get('closeup').click()};
  get('seat').onclick=()=>transition(az,el,+zoomed,amount?0:.85,420);
  lift.oninput=()=>{stop(); amount=+lift.value/100;controls();request()};
  canvas.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0)return;
    stop();canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,az,el,id:e.pointerId};request();
  };
  const clamp=e=>Math.max(.20,Math.min(1.52,e));
  canvas.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    az=drag.az-(e.clientX-drag.x)*5.5/canvas.clientWidth;
    el=clamp(drag.el+(e.clientY-drag.y)*3/canvas.clientWidth);request();
  };
  canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>{drag=null;request()};
  canvas.onkeydown=e=>{
    if(e.key==='Home'){e.preventDefault();reset();return;}
    if(!e.key.startsWith('Arrow'))return;
    e.preventDefault();stop();
    if(e.key==='ArrowRight')az-=.14;
    if(e.key==='ArrowLeft')az+=.14;
    if(e.key==='ArrowUp')el=clamp(el+.1);
    if(e.key==='ArrowDown')el=clamp(el-.1);
    request();
  };
  function fallback(){
    figure.classList.remove('ready');canvas.hidden=true;get('poster').hidden=false;
  }
  canvas.addEventListener('webglcontextlost',fallback);
  canvas.hidden=false;get('poster').hidden=true;figure.classList.add('ready');
  controls();draw();
  new ResizeObserver(request).observe(canvas);
  if(!reduced.matches){az=.22;transition(angle,pitch,0,.85,1050)}
})();
