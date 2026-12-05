// Shared fish-building code for the tank (index.html) and the model editor (model.html).
// Needs three.js loaded first.

const N=100;
function curve(knots,vals){ // smooth lookup table over s = 0..1
  const a=new Float32Array(N+1);
  for(let i=0;i<=N;i++){const s=i/N;let k=0;while(k<knots.length-2&&s>knots[k+1])k++;const t=(s-knots[k])/(knots[k+1]-knots[k]);a[i]=vals[k]+(vals[k+1]-vals[k])*t}
  for(let pass=0;pass<40;pass++){const b=a.slice();for(let i=1;i<N;i++)a[i]=(b[i-1]+b[i]*2+b[i+1])/4}
  return s=>{const f=Math.max(0,Math.min(1,s))*N,i=Math.min(N-1,f|0);return a[i]+(a[i+1]-a[i])*(f-i)};
}
// s runs nose (0) to tail base (1). Units are body lengths.
const K=[0,.06,.18,.4,.6,.8,.92,1];
const KINDS={
  calico:{label:'calico fantail',skin:'body.jpg',scales:true,base:0xd9772f,size:.95,v0:-.31,v1:.33,
    HY:curve(K,[.004,.13,.24,.31,.28,.16,.085,.06]),HZ:curve(K,[.004,.10,.17,.22,.19,.09,.04,.022]),CY:curve(K,[-.03,-.02,0,.02,.02,.03,.04,.045]),
    tailLen:.78,tail:['rgba(40,36,40,.98)',['rgba(205,220,235,.9)','rgba(240,246,252,.4)'],22],
    dorsalH:.27,dorsal:['rgba(24,22,22,1)',['rgba(34,30,28,.96)','rgba(70,62,56,.8)'],14],
    pair:['rgba(200,150,110,.95)',['rgba(235,235,240,.8)','rgba(250,252,255,.35)'],12],eye:0xe9e2cf,start:[2,3.2,.5]},
  pearl:{label:'pearlscale',skin:'pearl.jpg',scales:false,base:0xf1ece2,size:.95,v0:-.42,v1:.42,
    HY:curve(K,[.004,.15,.29,.41,.39,.2,.09,.06]),HZ:curve(K,[.004,.12,.23,.34,.31,.12,.045,.024]),CY:curve(K,[-.03,-.02,0,0,0,.03,.05,.055]),
    tailLen:.58,tail:['rgba(244,176,84,.96)',['rgba(252,240,222,.88)','rgba(255,255,255,.38)'],22],
    dorsalH:.36,dorsal:['rgba(246,226,190,.96)',['rgba(252,246,236,.82)','rgba(255,255,255,.42)'],16],
    pair:['rgba(250,236,214,.95)',['rgba(252,250,246,.82)','rgba(255,255,255,.38)'],12],eye:0xdfe6ea,start:[-1,3,0]},
  red:{label:'solid red fantail',skin:'red.jpg',scales:true,base:0xe8452a,size:.95,v0:-.31,v1:.33,
    HY:curve(K,[.004,.13,.24,.31,.28,.16,.085,.06]),HZ:curve(K,[.004,.10,.17,.22,.19,.09,.04,.022]),CY:curve(K,[-.03,-.02,0,.02,.02,.03,.04,.045]),
    tailLen:.72,tail:['rgba(226,70,34,.97)',['rgba(240,110,62,.88)','rgba(250,170,120,.4)'],22],
    dorsalH:.27,dorsal:['rgba(220,66,32,.97)',['rgba(238,104,58,.88)','rgba(248,160,110,.5)'],14],
    pair:['rgba(230,84,44,.95)',['rgba(244,130,84,.8)','rgba(250,180,140,.38)'],12],eye:0xf0d9a8,start:[5,2.6,1]},
  peach:{label:'pale peach pearlscale',skin:'peach.jpg',scales:false,base:0xf5c8b0,size:.9,v0:-.42,v1:.42,
    HY:curve(K,[.004,.15,.29,.41,.39,.2,.09,.06]),HZ:curve(K,[.004,.12,.23,.34,.31,.12,.045,.024]),CY:curve(K,[-.03,-.02,0,0,0,.03,.05,.055]),
    tailLen:.55,tail:['rgba(244,196,170,.96)',['rgba(250,222,204,.86)','rgba(255,240,230,.38)'],22],
    dorsalH:.3,dorsal:['rgba(244,200,176,.96)',['rgba(250,224,208,.84)','rgba(255,240,232,.42)'],16],
    pair:['rgba(246,208,186,.95)',['rgba(252,230,216,.82)','rgba(255,244,236,.38)'],12],eye:0xf3e3d6,bigEye:true,start:[-5,4.6,1.4]},
  celestial:{label:'celestial eye',skin:'celestial.jpg',scales:true,base:0xf39a36,size:.85,v0:-.2,v1:.21,
    HY:curve(K,[.004,.09,.15,.19,.17,.11,.06,.045]),HZ:curve(K,[.004,.09,.14,.17,.15,.08,.035,.02]),CY:curve(K,[-.01,-.01,0,.005,.01,.015,.02,.02]),
    tailLen:.66,tail:['rgba(240,150,50,.96)',['rgba(248,184,96,.86)','rgba(252,214,150,.4)'],22],
    dorsalH:0,dorsal:['rgba(0,0,0,0)',['rgba(0,0,0,0)','rgba(0,0,0,0)'],2],
    pair:['rgba(242,160,64,.95)',['rgba(248,192,110,.82)','rgba(252,220,164,.38)'],12],eye:0xf7c46a,eyeUp:true,start:[3,1.8,-1]}
};

// Per-fish shape dials. Each is a multiplier on the base model; 1 means "as the base".
const SHAPE={size:[.6,1.6,'Size'],depth:[.7,1.45,'Body depth'],width:[.7,1.45,'Roundness'],belly:[.7,1.45,'Belly'],head:[.7,1.45,'Head'],
  tail:[.5,1.8,'Tail length'],spread:[.6,1.5,'Tail spread'],dorsal:[.4,1.8,'Back fin'],fins:[.5,1.8,'Other fins'],eye:[.6,1.6,'Eyes']};
function shapeOf(o){const r={};for(const k in SHAPE){const v=Number(o&&o[k]);r[k]=v>=SHAPE[k][0]&&v<=SHAPE[k][1]?v:1}return r}

function bodyGeom(c){
  const NS=44,NR=26,pos=[],uv=[],idx=[],flex=[];
  for(let i=0;i<=NS;i++){const s=i/NS;
    for(let j=0;j<=NR;j++){const a=j/NR*Math.PI*2,sn=Math.sin(a),y=c.CY(s)+c.HY(s)*sn,z=c.HZ(s)*Math.cos(a)*(1-.18*sn);
      pos.push(.5-s,y,z);flex.push(0);uv.push(1-s,(y-c.v0)/(c.v1-c.v0))}}
  for(let i=0;i<NS;i++)for(let j=0;j<NR;j++){const a=i*(NR+1)+j,b=a+NR+1;idx.push(a,a+1,b,b,a+1,b+1)}
  return finish(pos,uv,idx,flex);
}
function sheet(nu,nv,fn){ // fn(u, v) with v in -1..1 returns [x, y, z, flex]
  const pos=[],uv=[],idx=[],flex=[];
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv*2-1,p=fn(u,v);pos.push(p[0],p[1],p[2]);flex.push(p[3]);uv.push(u,j/nv)}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;idx.push(a,b,a+1,b,b+1,a+1)}
  return finish(pos,uv,idx,flex);
}
function finish(pos,uv,idx,flex){
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.userData={base:Float32Array.from(pos),flex};g.computeVertexNormals();return g;
}
function finTex(from,to,rays){
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,128,0);g.addColorStop(0,from);g.addColorStop(.35,to[0]);g.addColorStop(1,to[1]);
  x.fillStyle=g;x.fillRect(0,0,128,128);
  x.lineWidth=1;for(let i=0;i<rays;i++){const y=128*(i+.5)/rays;x.strokeStyle=i%2?'rgba(255,255,255,.28)':'rgba(0,0,0,.14)';x.beginPath();x.moveTo(0,64+(y-64)*.25);x.lineTo(128,y);x.stroke()}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;
}
const finMat=t=>new THREE.MeshPhongMaterial({map:t,transparent:true,side:THREE.DoubleSide,depthWrite:false,shininess:40,specular:0x223344});

// Build one fish. base is a KINDS entry, shape is its dials (or null), skinUrl is its own skin photo (or null for the base skin).
function buildFish(base,shape,skinUrl){
  const sh=shapeOf(shape),headW=s=>Math.exp(-Math.pow((s-.1)/.12,2)),bellyW=s=>Math.exp(-Math.pow((s-.45)/.2,2));
  const c=Object.assign({},base,{
    HY:s=>base.HY(s)*sh.depth*(1+(sh.head-1)*headW(s))+(sh.belly-1)*.06*bellyW(s),
    HZ:s=>base.HZ(s)*sh.width*(1+(sh.head-1)*headW(s)),
    CY:s=>base.CY(s)-(sh.belly-1)*.1*bellyW(s),
    tailLen:base.tailLen*sh.tail,dorsalH:base.dorsalH*sh.dorsal,size:base.size*sh.size,v0:base.v0*sh.depth,v1:base.v1*sh.depth});
  if(skinUrl){ // a fish's own skin photo runs exactly from belly to back
    let lo=1e9,hi=-1e9;for(let i=0;i<=40;i++){const s=i/40;lo=Math.min(lo,c.CY(s)-c.HY(s));hi=Math.max(hi,c.CY(s)+c.HY(s))}c.v0=lo;c.v1=hi}
  const group=new THREE.Group(),parts=[],add=g=>{parts.push(g);return g};
  const skin=new THREE.MeshPhongMaterial({color:base.base,shininess:45,specular:0x2a333c});
  group.add(new THREE.Mesh(add(bodyGeom(c)),skin));
  const photo=new Image(); // skin from a photo or video frame
  photo.onload=()=>{
    const cv=document.createElement('canvas');cv.width=1024;cv.height=512;const x=cv.getContext('2d');
    x.drawImage(photo,0,0,1024,512);
    if(base.scales&&!skinUrl){[['rgba(0,0,0,.13)',60],['rgba(255,255,255,.08)',58]].forEach(([col,ox])=>{x.strokeStyle=col;x.lineWidth=1.2;
      for(let i=0;i<52;i++)for(let j=0;j<26;j++){x.beginPath();x.arc(ox+i*18+(j%2)*9,j*20,11,-1.1,1.1);x.stroke()}})}
    const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;
    skin.map=t;skin.color.set(0xffffff);skin.needsUpdate=true;
  };
  photo.src=skinUrl||base.skin;
  // double tail: two lobes that splay apart
  const tailTex=finTex(...c.tail),TL=c.tailLen,ty=c.CY(1);
  [-1,1].forEach(sg=>group.add(new THREE.Mesh(add(sheet(16,12,(u,v)=>{const len=TL*(.72+.28*Math.abs(v));
    return[-.5-u*len,ty+v*(.05+u*.5*sh.spread)-u*u*.06,sg*(.012+u*.2*sh.spread)*(1-.35*Math.abs(v)),u]})),finMat(tailTex))));
  // dorsal fin (the celestial eye has none)
  if(c.dorsalH>0)group.add(new THREE.Mesh(add(sheet(14,6,(u,v)=>{const s=.27+u*.4,t=(v+1)/2,h=c.dorsalH*Math.pow(Math.sin(Math.PI*Math.min(1,u*1.05+.02)),.55)*(1-u*.35);
    return[.5-s-t*.07,c.CY(s)+c.HY(s)*.97+t*h,0,t*.5]})),finMat(finTex(...c.dorsal))));
  // paired fins: pectoral, pelvic, anal
  const pairTex=finTex(...c.pair);
  const fin=(s,yk,zk,dir,len,spread)=>[-1,1].forEach(sg=>{
    const bx=.5-s,by=c.CY(s)+c.HY(s)*yk,bz=sg*c.HZ(s)*zk,d=new THREE.Vector3(dir[0],dir[1],sg*dir[2]).normalize(),L=len*sh.fins,S=spread*sh.fins;
    group.add(new THREE.Mesh(add(sheet(8,6,(u,v)=>[bx+d.x*u*L-.25*v*u*S,by+d.y*u*L+v*u*S,bz+d.z*u*L,u*.8])),finMat(pairTex)));
  });
  fin(.27,-.45,.9,[-.65,-.5,.55],.24,.1);fin(.5,-.93,.35,[-.55,-.8,.2],.2,.07);fin(.8,-.95,.3,[-.8,-.6,.05],.16,.05);
  // eyes: the celestial eye's sit on top of its head and point up
  [-1,1].forEach(sg=>{
    const e=new THREE.Group(),s=c.eyeUp?.13:.105,r=(c.eyeUp?.05:.036)*sh.eye;
    e.position.set(.5-s,c.CY(s)+(c.eyeUp?c.HY(s)*.82:.035),sg*c.HZ(s)*(c.eyeUp?.62:.93));
    const w=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),new THREE.MeshPhongMaterial({color:c.eye,shininess:120}));
    const p=new THREE.Mesh(new THREE.SphereGeometry(c.bigEye?.03*sh.eye:r*.66,16,12),new THREE.MeshPhongMaterial({color:0x07090c,shininess:200,specular:0xffffff}));
    if(c.eyeUp)p.position.set(0,r*.55,sg*r*.2);else p.position.set(.006,0,sg*(c.bigEye?.016:.022)*sh.eye);
    e.add(w,p);group.add(e);
  });
  group.scale.setScalar(c.size);
  return{group,parts,size:c.size};
}

function bend(g,ph,amp){
  const p=g.attributes.position.array,b=g.userData.base,fl=g.userData.flex;
  for(let i=0,k=0;i<p.length;i+=3,k++){const sx=.5-b[i],f=fl[k];
    p[i+2]=b[i+2]+amp*(.012+.085*sx*sx)*Math.sin(ph-sx*3.2)+f*.05*Math.sin(ph*1.2-f*4+b[i+1]*7)}
  g.attributes.position.needsUpdate=true;g.computeVertexNormals();
}
