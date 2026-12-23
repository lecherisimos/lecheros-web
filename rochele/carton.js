import * as THREE from 'three';

const ink='#272559',cream='#fff9ea',gold='#ffbf36';
const images=['frente','selfie','hablando','ganaste'];
const crops=[[.5,.355,.76],[.53,.446,.88],[.5,.405,.87],[.51,.454,.88]];

async function load(src){
  const image=new Image();
  image.src=src;
  try { await image.decode(); return image; } catch { return null; }
}

// El papel se imprime una sola vez por variante. Las ondas coinciden en las esquinas.
function print(panel,accent,index,portrait,logo,anisotropy){
  const sheet=document.createElement('canvas');
  sheet.width=560;sheet.height=1360;
  const c=sheet.getContext('2d');
  c.textAlign='center';
  function band(color,y,height){c.fillStyle=color;c.fillRect(0,y,560,height)}
  function circle(color,x,y,r){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  }
  function text(str,y,size,color,width=496){
    c.fillStyle=color;c.font='600 '+size+'px Fredoka, sans-serif';c.fillText(str,280,y,width);
  }
  function sparkle(x,y,r){
    c.save();c.translate(x,y);c.scale(r,r);c.fillStyle=gold;
    c.fill(new Path2D('M0 -1 Q.13 -.13 .8 0 Q.13 .13 0 1 Q-.13 .13 -.8 0 Q-.13 -.13 0 -1'));c.restore();
  }
  band(ink,0,1360);
  band(gold,0,15);
  band(accent,35,6);
  for(const [dy,color] of [[0,gold],[18,cream]]){
    c.save();c.translate(0,dy);
    c.fillStyle=color;c.fill(new Path2D('M0 928 C180 1060 372 791 560 928 V1360 H0Z'));c.restore();
  }
  if(panel==='front'){
    if(logo)c.drawImage(logo,196,64,168,168);
    text('Lechero',325,128,cream);
    circle(accent,280,619,242);circle(ink,280,619,226);
    circle(cream,280,619,215);
    if(portrait){
      const [u,v,s]=crops[index],d=portrait.width*s;
      c.save();c.clip();
      c.drawImage(portrait,u*portrait.width-d/2,v*portrait.height-d/2,d,d,65,404,430,430);
      c.restore();
    }else if(logo)c.drawImage(logo,112,451,336,336);
    sparkle(68,453,58);sparkle(481,789,66);sparkle(104,853,28);
    text('Rochele',1133,113,ink);
    text('0'+(index+1)+'   /   04',1233,52,ink);
  }else{
    c.save();c.translate(278,178);c.rotate(Math.PI/2);
    c.fillStyle=accent;c.font='600 182px Fredoka';c.fillText('Lechero',350,56,650);c.restore();
    sparkle(280,122,46);
    if(logo)c.drawImage(logo,130,967,300,300);
  }
  band(gold,1292,12);band(ink,1315,45);
  const shadow=c.createLinearGradient(0,0,560,0);
  shadow.addColorStop(0,'#08052533');shadow.addColorStop(.05,'#ffffff0a');
  shadow.addColorStop(.94,'#ffffff00');shadow.addColorStop(1,'#08052540');
  band(shadow,0,1360);
  const map=new THREE.CanvasTexture(sheet);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=anisotropy;
  return map;
}

// Conservar las UV de las seis caras al redondear el canto del cartón.
function foldedBox(w,h,d,r){
  const geometry=new THREE.BoxGeometry(w,h,d,8,8,8);
  const {position,normal}=geometry.attributes;
  const v=new THREE.Vector3(),core=new THREE.Vector3();
  const limit=new THREE.Vector3(w/2-r,h/2-r,d/2-r);
  const min=limit.clone().negate();
  for(let i=0;i<position.count;i++){
    v.fromBufferAttribute(position,i);
    // Mantener planas las caras impresas hasta la arista.
    for(const axis of ['x','y','z']){
      const fraction=v[axis]/(limit[axis]+r);
      if(Math.abs(Math.abs(fraction)-.75)<.001){
        v[axis]=Math.sign(fraction)*limit[axis];
        geometry.attributes.uv.setXY(i,
          ...['x','y'].map(k=>{
            const uv=geometry.attributes.uv[k==='x'?'getX':'getY'](i);
            if(uv!==.125&&uv!==.875)return uv;
            const span=k==='x'?(Math.abs(normal.getX(i))?d:w):(Math.abs(normal.getY(i))?d:h);
            return uv<.5?r/span:1-r/span;
          })
        );
      }
    }
    position.setXYZ(i,v.x,v.y,v.z);
    core.copy(v).clamp(min,limit);
    v.sub(core);
    if(!v.lengthSq())continue;
    v.normalize();normal.setXYZ(i,v.x,v.y,v.z);
    core.addScaledVector(v,r);position.setXYZ(i,core.x,core.y,core.z);
  }
  return geometry;
}

export async function buildCarton(carton,renderer,backgrounds){
  const [logo,...portraits]=await Promise.all([
    load('/assets/isotipo.svg'),...images.map(name=>load('/artifacts/brand-kit/img/rochele-3d/'+name+'.webp')),
    document.fonts.load('600 100px Fredoka')
  ]);
  const anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  const stock=(color,map=null)=>new THREE.MeshStandardMaterial({color,map,roughness:.57,envMapIntensity:.76});
  const labels=backgrounds.map((color,i)=>stock('white',print('front',color,i,portraits[i],logo,anisotropy)));
  const sideTextures=backgrounds.map((color,i)=>print('side',color,i,null,logo,anisotropy));
  const side=stock('white',sideTextures[0]),paper=stock(cream),blue=stock(ink),trim=stock(gold);
  const mesh=(geometry,material,parent,x,y,z)=>{
    const m=new THREE.Mesh(geometry,material);
    m.position.set(x,y,z);parent.add(m);return m;
  };
  const body=mesh(foldedBox(14,34,14,.32),[side,side,paper,paper,labels[0],labels[0]],carton,0,-4,0);
  // Faldones, fuelles plegados y cierre sellado.
  for(const sign of [-1,1]){
    const slope=mesh(foldedBox(14.02,.23,9.5,.09),blue,carton,0,16.18,3.5*sign);
    slope.rotation.x=sign*Math.atan2(6.4,7);
    const fold=new THREE.BufferGeometry();
    fold.setAttribute('position',new THREE.Float32BufferAttribute([
      7*sign,13,-7, 7*sign,13,7, 5.2*sign,16,0,
      7*sign,13,7, 7*sign,19.4,0, 5.2*sign,16,0,
      7*sign,19.4,0, 7*sign,13,-7, 5.2*sign,16,0
    ],3));
    fold.computeVertexNormals();
    const gusset=stock('#423f8e');gusset.side=THREE.DoubleSide;
    mesh(fold,gusset,carton,0,0,0);
  }
  mesh(foldedBox(14.1,2,.52,.15),blue,carton,0,20.3,0);
  mesh(foldedBox(14.12,.22,.55,.06),trim,carton,0,20.96,0);
  mesh(foldedBox(14.12,.09,.55,.03),trim,carton,0,20.56,0);
  const pivot=new THREE.Group();
  pivot.position.set(0,15.96,3.92);
  pivot.rotation.x=Math.atan2(6.4,7);carton.add(pivot);
  mesh(new THREE.CylinderGeometry(2.85,3,.45,48),paper,pivot,0,.27,0);
  mesh(new THREE.CylinderGeometry(2.45,2.52,.48,48),trim,pivot,0,.64,0);
  mesh(new THREE.CircleGeometry(2.18,48),blue,pivot,0,.9,0).rotation.x=-Math.PI/2;
  const capMaterial=stock('#ffb21c');
  capMaterial.transparent=true;
  const cap=mesh(new THREE.CylinderGeometry(2.54,2.58,1.85,64),capMaterial,pivot,0,1.65,0);
  const ribs=new THREE.InstancedMesh(new THREE.CylinderGeometry(.092,.092,1.46,6),capMaterial,48);
  for(let i=0;i<48;i++){
    const a=i*Math.PI/24;
    ribs.setMatrixAt(i,new THREE.Matrix4().makeTranslation(Math.cos(a)*2.55,0,Math.sin(a)*2.55));
  }
  cap.add(ribs);
  const ridge=mesh(new THREE.TorusGeometry(2.23,.09,6,48),capMaterial,cap,0,.91,0);
  ridge.rotation.x=Math.PI/2;
  return {body,labels,side,sideTextures,cap,capMaterial,pivot};
}
