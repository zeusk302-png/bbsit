/* Local, display-only Three.js diagrams. All data come from the examples below.
   The models never read input, send requests or persist state. */
(() => {
  'use strict';
  const T = window.Classroom3D;
  if (!T || !('IntersectionObserver' in window)) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const TAU=2*Math.PI, gap=4.65, ink=0x293055, purple=0x7452ef, green=0x019779;
  const materials = new Map(), shapes = new Map();
  function add(target,o,x=0,y=0,z=0){
    target.add(o); o.position.set(x,y,z); return o;
  }
  const group=(p,...a)=>add(p,new T.Group(),...a);
  const geometry=(Type,...args)=>{
    const key=Type.name+'|'+args.join(',');
    if(!shapes.has(key)) shapes.set(key,new Type(...args));
    return shapes.get(key);
  };
  function paint(c) {
    if (c.isMaterial) return c;
    if(!materials.has(c)) materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.45,metalness:.025}));
    return materials.get(c);
  }
  function mesh(p,g,c,...xyz){return add(p,new T.Mesh(g,paint(c)),...xyz)}
  function block(p,w,h,d,c,x,y,z,r=.055){
    return mesh(p,geometry(T.RoundedBoxGeometry,w,h,d,2,Math.min(w/2,h/2,d/2,r)),c,x,y,z);
  }
  function disk(p,r,h,c,x,y,z){
    return mesh(p,geometry(T.CylinderGeometry,r,r,h,50),c,x,y,z);
  }
  function face(p,r,h,c,x,y,z){
    const m=disk(p,r,h,c,x,y,z); m.rotation.x=Math.PI/2;return m;
  }
  function bead(p,r,c,x,y,z){
    return mesh(p,geometry(T.SphereGeometry,r,16,12),c,x,y,z);
  }
  function tube(p,a,b,c,r=.035){
    const v=new T.Vector3(...a),w=new T.Vector3(...b);
    const obj=mesh(p,geometry(T.CylinderGeometry,r,r,v.distanceTo(w),10),c,...v.clone().lerp(w,.5).toArray());
    obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),w.sub(v).normalize());return obj;
  }
  function flat(p,width,height,x,y,z,draw){
    const cv=document.createElement('canvas');
    cv.width=512; cv.height=256;
    draw(cv.getContext('2d'));
    const texture=new T.CanvasTexture(cv); texture.colorSpace=T.SRGBColorSpace;
    const m=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false});
    return mesh(p,geometry(T.PlaneGeometry,width,height),m,x,y,z);
  }
  function label(p,w,h,x,y,z,s,color='#242444'){
    return flat(p,w,h,x,y,z,c=>{
      c.font='900 178px Arial';c.textAlign='center';c.textBaseline='middle';
      c.fillStyle=color; c.fillText(s,256,137,500)
    });
  }
  function platform(p,col){
    const shadow=flat(p,4.35,3.3,0,-.09,0,c=>{
      c.scale(1,.5);
      let g=c.createRadialGradient(250,260,80,256,256,253);
      g.addColorStop(0,'#29274860');g.addColorStop(.63,'#38315b24');g.addColorStop(1,'#21264500');
      c.fillStyle=g;c.fillRect(0,0,512,512)
    });
    shadow.rotation.x=-Math.PI/2;
    disk(p,1.79,.17,0xc6cee6,0,.02,0);
    disk(p,1.79,.1,0xffffff,0,.15,0);
    const ring=mesh(p,geometry(T.TorusGeometry,1.7,.044,10,80),col,0,.204,0);
    ring.rotation.x=Math.PI/2;
    return ring;
  }
  function laptop(p,band){
    const base=group(p,0,.26,0);
    block(base,2.81,.17,1.65,0x939fc7,0,.05,.12,.12);
    block(base,2.73,.1,1.6,0xe2eaff,0,.13,.12,.08);
    for(let i=0;i<3;i++)for(let j=0;j<9;j++)block(base,.219,.03,.137,0x47517c,(j-4)*.247,.193,-.27+i*.18,.02);
    block(base,.86,.017,.41,0xb1bfe2,0,.19,.53);
    const screen=group(base,0,1.16,-.58);screen.rotation.x=-.12;
    block(screen,2.84,2.02,.19,ink,0,0,0,.14);
    block(screen,2.61,1.76,.046,band?0xdbf7f5:0xffefd5,0,0,.1);
    block(screen,2.61,.25,.04,band?0x006961:purple,0,.743,.14);
    for(let i=0;i<3;i++) face(screen,.045,.028,[0xff8554,0xffdb43,0x5ff8bc][i],-1.12+i*.14,.74,.18);
    if(band){
      face(screen,.53,.1,ink,-.6,-.075,.17);
      face(screen,.357,.042,0x404c75,-.6,-.075,.236);
      face(screen,.197,.055,0xff8454,-.6,-.075,.273);
      face(screen,.048,.05,0xffefbe,-.6,-.075,.314);
      for(let j=0;j<6;j++)block(screen,.125,[.31,.73,.44,.95,.6,.37][j],.07,0x00a889,.17+j*.17,.05,.19);
    } else {
      face(screen,.56,.135,0xde812a,-.62,-.106,.2);
      face(screen,.505,.069,0xffb34f,-.62,-.106,.273);
      [[-.06,.3],[.22,.17],[-.28,.06],[.02,-.04],[-.15,-.28],[.25,-.22]].forEach(([x,y],i)=>bead(screen,.068+i%2*.02,0x74331d,-.62+x,y-.1,.316));
      label(screen,1.02,.54,.596,.067,.187,'×2');
    }
    block(screen,1.04,.248,.06,band?green:purple,.601,-.535,.18);
    block(screen,.6,.04,.02,0xffffff,.601,-.535,.223);
  }
  function server(p){
    for(let i=0;i<3;i++){
      let y=.605+i*.7;
      block(p,2.21,.624,1.6,[0x313766,0x5543bc,0x805bfb][i],0,y,0,.136);
      block(p,.69,.088,.033,0x171747,-.5,y,.815);
      for(let j=0;j<2;j++)face(p,.081,.035,j?0x69ffd2:0xffbc43,.515+j*.275,y,.813);
    }
    const chip=group(p,0,1.52,.889);
    block(chip,1.76,.82,.18,0xffbd32,0,0,0,.126);
    label(chip,1.3,.68,0,.01,.099,'API');
  }
  function board(p,c,h=2.17,w=2.47){
    const b=group(p,0,1.48,0);
    b.rotation.x=-.115;
    block(b,w,h,.29,c,0,0,0,.12);
    block(b,w-.16,h-.58,.075,0xffffff,0,-.19,.168,.068);
    block(b,.66,.083,.042,0xffffff,-w*.5+.544,h*.5-.238,.169);
    face(b,.059,.03,0xffffff,w*.5-.25,h*.5-.238,.168);
    block(p,1.67,.2,.95,ink,0,.322,.04,.1);
    return b;
  }
  function table(p){
    const b=board(p,green,2.15,2.64), last=group(b);
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
      block(i===3?last:b,.704,.292,.046,i===3?0x2ad09e:i===0?0x70d4c5:0xd4e8e8,(j-1)*.77,.324-i*.35,.234,.025)
    }
    return last;
  }
  function form(p) {
    const b=board(p,purple,2.35,2);
    for(let j=0;j<4;j++){
      const y=.385-j*.395;
      face(b,.145,.04,j===0?purple:0xbdbdda,-.57,y,.226);
      face(b,.086,.036,0xffffff,-.57,y,.251);
      block(b,.89,.135,.05,j===0?purple:0xd9d8eb,.194,y,.239)
    }
    return face(b,.068,.035,purple,-.57,.385,.285);
  }
  function file(p){
    const d=group(p,0,1.47,.04);
    block(d,1.85,2.32,.23,0x7ca0c3,0,0,0,.115);
    block(d,1.81,2.29,.18,0xffffff,0,.03,.12,.091);
    for(let i=0;i<3;i++)block(d,1.26-i*.15,.081,.031,0xacc1d8,-i*.075,.795-i*.208,.22);
    block(d,2,.813,.154,green,0,-.411,.265,.1);
    label(d,1.55,.7,0,-.416,.36,'CSV','#ffffff');
  }
  function chart(p){
    block(p,2.54,.19,1.33,0x48537b,0,.334,0,.098);
    return [2.28,1.71,1.14,.57].map((h,i)=>{
      const g=group(p,(i-1.5)*.58,.415,0);
      block(g,.48,h,.742,[purple,0xffad39,0x26bb9b,0x4287df][i],0,h/2,0,.1);
      return g
    })
  }
  function notebook(p){
    const b=board(p,0xfa9d25);
    block(b,2.294,1.541,.061,ink,0,-.19,.213);
    face(b,.254,.07,0xffb02b,-.65,-.15,.268);
    const tri=mesh(b,geometry(T.CylinderGeometry,.144,.144,.05,3),0xffffff,-.626,-.15,.328);
    tri.rotation.x=Math.PI/2;tri.rotation.y=-Math.PI/2;
    for(let j=0;j<4;j++) block(b,[1.06,.76,1.2,.883][j],.103,.04,[0x82edce,0xffbc53,0xeccfff,0x77c9ff][j],.319,-.62+j*.289,.285);
  }
  function prompt(p){
    const b=board(p,0x3764d5,1.96,2.65);
    for(let j=0;j<3;j++)block(b,[.767,1.146,1.624][j],.112,.05,0x8798c1,-.983+[.767,1.146,1.624][j]/2,-.53+j*.352,.251);
    face(b,.271,.105,0x3658ce,.747,-.402,.249);
    for(const x of [-1,1])tube(b,[.747,-.27,.327],[.747+x*.116,-.386,.327],0xffffff,.03);
    tube(b,[.747,-.269,.327],[.747,-.55,.327],0xffffff,.031);
  }
  function spark(p){
    const path=new T.Shape();path.moveTo(0,1.12);
    path.quadraticCurveTo(.2,.2,1.12,0);path.quadraticCurveTo(.2,-.2,0,-1.12);
    path.quadraticCurveTo(-.2,-.2,-1.12,0);path.quadraticCurveTo(-.2,.2,0,1.12);
    const obj=mesh(p,new T.ExtrudeGeometry(path,{depth:.27,bevelSize:.1,bevelThickness:.075,bevelSegments:4}),0x4566eb,0,1.57,0);
    obj.rotation.z=.12;
    for(let j=0;j<3;j++)bead(p,.105+j*.039,[0x0ebfa1,0xfab824,0xff718d][j],[-.81,.745,-.929][j],[.65,2.41,2.272][j],.34);
  }
  const scenes={
    api:{models:['shop','server','table'],colors:[purple,0xffae24,green],moves:[[0,1],[1,1],[1,2],[2,0]]},
    vote:{models:['band','form','chart'],colors:[green,purple,0xee8121],moves:[[0,1],[1,1],[1,2]]},
    sales:{models:['table','file','notebook'],colors:[green,0x238daa,0xffa124],moves:[[0,1],[1,2],[2,2]]},
    canvas:{models:['prompt','spark','shop'],colors:[0x4287df,purple,green],moves:[[0,1],[1,1],[1,2]]},
    music:{models:['prompt','spark','band'],colors:[0x4287df,purple,green],moves:[[0,1],[1,1],[1,2]]}
  };
  function makeScene(el){
    const flow=el.dataset.flow, def=scenes[flow], view=el.querySelector('.flow-view');
    const scene=new T.Scene(), cam=new T.OrthographicCamera(-7,7,2,-2,.1,100);
    cam.position.set(0,9,27);cam.lookAt(0,1.31,0);
    scene.add(new T.HemisphereLight(0xffffff,0xced4ef,1.96));
    add(scene,new T.DirectionalLight(0xfff6e9,2.07),-6,10,6);
    add(scene,new T.DirectionalLight(0xe9f8ff,1.16),5,4,-6);
    const nodes=def.models.map((name,i)=>{
      const foot=group(scene,(i-1)*gap,0,0);
      const ring=platform(foot,def.colors[i]),g=group(foot);
      g.rotation.y=(1-i)*.31+(i===1?-.19:0);
      let part;
      switch(name){
        case 'shop': case 'band':laptop(g,name==='band');break;
        case 'server':server(g);break;
        case 'chart':part=chart(g);break;
        case 'table':part=table(g);break;
        case 'form':part=form(g);break;
        case 'file':file(g);break;
        case 'prompt':prompt(g);break;
        case 'spark':spark(g);break;
        case 'notebook':notebook(g);break;
      }
      return {g,ring,part,name};
    });
    const paths=[-1,1].map(side=>{
      const track=group(scene,gap*side*.5,1.22,0);
      for(let i=-2;i<=2;i++)bead(track,.051,0x9da7c7,i*.324,0,0);
      for(const d of [-1,1])tube(track,[.565,d*.175,0],[.762,0,0],0x647499,.041);
      return track;
    });
    const letter=group(scene);
    block(letter,.832,.604,.148,0xffa427,0,0,0,.085);
    for(const dx of [-1,1])tube(letter,[.375*dx,.218,.092],[0,-.04,.092],0xfffbf3,.039);
    const receipt=group(scene);
    face(receipt,.391,.178,green,0,0,0);
    tube(receipt,[-.23,.03,.105],[-.055,-.133,.105],0xffffff,.05);
    tube(receipt,[-.055,-.133,.105],[.217,.17,.105],0xffffff,.05);
    const steps=[...el.querySelectorAll('.flow-steps li')],labels=[...el.querySelectorAll('.flow-labels span')];
    const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
    const canvas=renderer.domElement;
    renderer.setClearColor(0xffffff,0);canvas.setAttribute('aria-hidden','true');
    let stopped=false, current=-1, previousWidth=0, lastTick=0, runTime=0, raf=0;
    function draw(time){
      const w=Math.min(1680,Math.max(480,Math.round(view.clientWidth*Math.min(2,Math.max(1.35,devicePixelRatio)))));
      if(previousWidth!==w){
        previousWidth=w;renderer.setSize(w,Math.round(w*2/7),false);
      }
      const duration=4100, k=Math.floor(time/duration)%steps.length;
      const [start,end]=def.moves[k],along=(time%duration)/duration;
      const t=Math.min(1,Math.max(0,(along-.08)/.76));
      const u=t*t*(3-2*t);
      const dir=Math.sign(end-start);
      const returning=dir<0;
      if(k!==current){
        current=k;
        steps.forEach((row,i)=>row.classList.toggle('now',k===i));
        labels.forEach((l,i)=>l.classList.toggle('now',i===end));
        el.dataset.stage=String(k+1);
      }
      const pulse=.5+.5*Math.sin(along*2*TAU);
      paths.forEach((obj,i)=>{
        obj.rotation.y=returning?Math.PI:0;
        obj.position.y=returning?2.17:1.22;
      });
      nodes.forEach(({g,ring,name,part},i)=>{
        g.position.y=(i===end?.074*Math.sin(Math.PI*along):0);
        ring.visible=i===end;
        ring.scale.setScalar(1+.025*pulse);
        if(name==='server')g.rotation.y=-.225+(k===1?.225*Math.sin(TAU*along):0);
        if(name==='spark')g.rotation.y=-.12+.25*Math.sin(TAU*along);
        if(name==='table')part.visible=flow!=='api'||k===3||(k===2&&t>.72);
        if(name==='form')part.visible=k===2||(k===1&&t>.55);
        if(name==='chart')part.forEach((bar,idx)=>bar.scale.y=idx===0?(k===2?.75+.25*u:.75):1);
      });
      const obj=returning?receipt:letter;
      receipt.visible=returning;
      letter.visible=dir>0;
      const span=gap*Math.abs(end-start), shift=returning?0:1.39;
      const wave=Math.sin(Math.PI*u);
      obj.position.set((start-1)*gap+dir*(shift+(span-2*shift)*u),returning?1.62+.98*wave:1.23+.325*wave,returning?.97:1.05);
      obj.rotation.z=dir*.105*Math.cos(TAU*u);obj.rotation.y=-.24*Math.sin(TAU*u);
      obj.scale.setScalar(.75+.25*wave);
      renderer.render(scene,cam);
    }
    function tick(stamp){
      if(stopped)return;
      raf=requestAnimationFrame(tick);
      if(lastTick && stamp-lastTick<40)return;
      if(lastTick)runTime+=Math.min(200,stamp-lastTick);
      draw(runTime);
      lastTick=stamp;
    }
    function pause(){
      stopped=true;cancelAnimationFrame(raf);lastTick=0;
    }
    function play(){
      pause();stopped=false;raf=requestAnimationFrame(tick);
    }
    function fallback(){
      pause();view.classList.remove('live');current=-1;
      steps.concat(labels).forEach(item=>item.classList.remove('now'));
    }
    draw(0);
    view.append(canvas);view.classList.add('live');
    canvas.addEventListener('webglcontextlost',fallback);
    return {pause,play,fallback,canvas};
  }
  const diagrams=document.querySelectorAll('[data-flow]');
  for(const el of diagrams){
    let app=null,visible=false,failed=false;
    const update=()=>{
      if(reduce.matches||failed){if(app)app.fallback();return}
      if(!visible||document.hidden){if(app)app.pause();return}
      try{
        if(!app)app=makeScene(el);
        el.querySelector('.flow-view').classList.add('live');
        app.play();
      }catch{failed=true;if(app)app.fallback()}
    };
    const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()},{rootMargin:'40px'});
    io.observe(el);
    reduce.addEventListener('change',update);
    document.addEventListener('visibilitychange',update);
  }
})();

