import {THREE,RM,add,canvasTex,opt,optChoice,heightToNormal}from '../../kit/road-parts.js';
import {tex,cv}from '../../kit/index.js';
// マンホール蓋(鋳鉄): 下水道などの点検口。表面は滑り止めの突起(立体)と、中央の文字・文様の円
// ※ 模様は画像ではなく形状で作る(どの環境でも確実に見え、凹凸の陰影も出る)
const R=.3;
/** 中央の円板: 鋳鉄色の地に、文字と二重の輪が浮き出す(高さ→法線マップ。透明板は使わない) */
function label(txt,sub){const N=512;
  const draw=(g,fill,ring)=>{g.fillStyle=fill[0];g.fillRect(0,0,N,N);g.strokeStyle=fill[1];g.fillStyle=fill[1];g.textAlign='center';g.lineWidth=ring;
    g.beginPath();g.arc(N/2,N/2,N*.45,0,7);g.stroke();g.beginPath();g.arc(N/2,N/2,N*.40,0,7);g.stroke();
    g.font=`700 ${N*(sub?.25:.3)}px "Noto Sans JP","WenQuanYi Zen Hei",sans-serif`;g.fillText(txt,N/2,sub?N*.47:N*.6,N*.72);
    if(sub){g.font=`700 ${N*.13}px "Noto Sans JP","WenQuanYi Zen Hei",sans-serif`;g.fillText(sub,N/2,N*.68,N*.6);}};
  const hc=cv(N,N),hg=hc.getContext('2d');draw(hg,['#000','#fff'],10);hg.filter='blur(2px)';hg.drawImage(hc,0,0);   // 少しぼかして縁をなだらかに
  const d=hg.getImageData(0,0,N,N).data,h=new Float32Array(N*N);for(let k=0;k<N*N;k++)h[k]=d[k*4]/255;
  const cc=cv(N,N),cg=cc.getContext('2d');draw(cg,['#3d4246','#6e757a'],10);
  const map=tex(cc);const nm=tex(heightToNormal(h,N,5),{srgb:false});return {map,nm};}
export default {id:'jp-surface-manhole',name:'マンホール蓋',
  desc:'道路にはまる鋳鉄の丸い蓋。表面は滑り止めの突起が並び、中央の円に用途の文字が入る。下水道(おすい)と水道を選べる。',
  dims:'蓋 φ600mm・枠 φ約0.75m・厚さ約0.06m(代表値)',focus:[0,0,0],view:[0,.9,1.2],
  options:[optChoice('use','用途',[['sewer','下水道'],['water','水道']],'sewer')],
  build(){const root=new THREE.Group();const iron=new THREE.MeshStandardMaterial({color:0x4a4f53,roughness:.55,metalness:.6});
    const dark=new THREE.MeshStandardMaterial({color:0x2c3033,roughness:.7,metalness:.4});
    add(root,new THREE.CylinderGeometry(.37,.37,.06,72),dark,0,-.03+.004,0);                                                    // 受け枠
    add(root,new THREE.CylinderGeometry(R,R,.04,72),iron,0,-.02+.003,0);                                                        // 蓋の本体(上面 +0.003)
    const ring=add(root,new THREE.TorusGeometry(.335,.012,10,72),dark,0,.004,0);ring.rotation.x=Math.PI/2;                      // 枠と蓋のすきま
    // 滑り止めの突起(中央の円の外側に、格子状に並べる)
    const bump=new THREE.BoxGeometry(.024,.007,.012),pts=[];
    for(let y=-.27;y<=.27;y+=.036)for(let x=-.27;x<=.27;x+=.036){const r=Math.hypot(x,y);if(r>.17&&r<.285)pts.push([x,y]);}
    const im=new THREE.InstancedMesh(bump,iron,pts.length),m4=new THREE.Matrix4();pts.forEach(([x,z],i)=>{m4.compose(new THREE.Vector3(x,.006,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI/4),new THREE.Vector3(1,1,1));im.setMatrixAt(i,m4);});im.castShadow=true;im.receiveShadow=true;root.add(im);
    const c1=add(root,new THREE.TorusGeometry(.165,.007,10,72),iron,0,.0075,0);c1.rotation.x=Math.PI/2;                         // 中央の円の縁
    const c2=add(root,new THREE.TorusGeometry(.292,.006,10,72),iron,0,.0075,0);c2.rotation.x=Math.PI/2;                        // 外周の縁
    // 用途の文字(中央の円の上に貼る板)
    for(const [k,txt,sub] of[['sewer','おすい','下水道'],['water','水道','']]){const o=opt(root,'use',k);
      const {map,nm}=label(txt,sub);const pl=new THREE.CircleGeometry(.163,72);pl.rotateX(-Math.PI/2);
      add(o,pl,new THREE.MeshStandardMaterial({map,normalMap:nm,normalScale:new THREE.Vector2(1.2,1.2),roughness:.5,metalness:.6}),0,.0095,0);}
    // 蓋の金物: 蝶番側のつめ2つと、受け枠の固定ボルト3本
    for(const sx of[-1,1])add(root,new THREE.BoxGeometry(.05,.012,.04),dark,sx*.07,.002,-.345);
    for(let k=0;k<3;k++){const a=Math.PI*.35+k*Math.PI*.65;const b=add(root,new THREE.CylinderGeometry(.012,.012,.008,6),RM.zinc,Math.cos(a)*.352,.0035,Math.sin(a)*.352);}
    return {root,lamps:{}};}};
