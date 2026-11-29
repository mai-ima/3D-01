import {THREE,RM,add,opt,optToggle,roundBox}from '../../kit/road-parts.js';
// 三角コーン(カラーコーン)と、コーンの間に渡すコーンバー: 工事や車線規制で使う
// コーンバーを付けるときは、2つ目のコーン(1.5m先)も現れ、バーは両方のコーンの穴(高さ0.62m)に掛かる
const BAR_Y=.62,SPAN=1.5;
/** コーン1つ分(土台・本体・つば・反射帯・バー用の穴)。band=反射帯を作る親(省略で本体と同じ親) */
function cone(parent,x,bandParent,mat){const g=new THREE.Group();g.position.x=x;parent.add(g);
  // 土台(四角・角丸・縁が立ち上がる)と、その上の円形の座
  add(g,roundBox(.36,.36,.03,.035,.008),mat,0,.015,0).rotation.x=-Math.PI/2;
  add(g,roundBox(.30,.30,.012,.03,.004),mat,0,.036,0).rotation.x=-Math.PI/2;
  for(const sx of[-1,1])for(const sz of[-1,1])add(g,new THREE.CylinderGeometry(.02,.02,.004,16),RM.rubber,sx*.15,.002,sz*.15);   // 底の足
  // 本体の円錐(回転体): 底の広がり→胴→肩→先端の丸い頭
  const prof=[[.0,.042],[.132,.042],[.134,.06],[.126,.09],[.088,.34],[.058,.62],[.047,.69],[.04,.715],[.0,.72]].map(([r,y])=>new THREE.Vector2(r,y));
  add(g,new THREE.LatheGeometry(prof,64),mat);
  // 先端のつば(持ち手の輪)
  add(g,new THREE.TorusGeometry(.05,.008,12,48),mat,0,.705,0).rotation.x=Math.PI/2;
  // 反射帯(上が太く、下が細い。円錐の表面に沿って、わずかに膨らませる)
  const rAt=y=>{for(let i=1;i<prof.length;i++){const a=prof[i-1],b=prof[i];if(y<=b.y){return a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y);}}return prof[prof.length-1].x;};   // 本体の実際の半径(回転体の輪郭から)
  for(const [y,h] of[[.5,.1],[.37,.045]]){add(g,new THREE.CylinderGeometry(rAt(y+h/2)+.0015,rAt(y-h/2)+.0015,h,64,1,true),RM.reflWhite,0,y,0);}
  // バーを通す穴(取り付け金具): 胴の高さ0.62mの両側
  for(const sx of[-1,1]){const hole=add(g,new THREE.TorusGeometry(.016,.006,10,24),RM.rubber,sx*.058,BAR_Y,0);hole.rotation.y=Math.PI/2;}
  return g;}
export default {id:'jp-const-cone',name:'三角コーン(カラーコーン)',
  desc:'赤橙色の樹脂のコーンに、白い反射帯が付く。底は四角い土台で、縦のリブと先端のつばがある。コーンバーは、2つのコーンの間に渡す黄黒の縞の棒で、付け外しできる(つけると2つ目のコーンも現れる)。',
  dims:'高さ 約0.72m・底面 約0.36m角・コーンバー 長さ約1.5m・φ約36mm(代表値)',focus:[0,.4,0],view:[.7,.3,2.4],
  options:[optToggle('band','反射帯','on'),optToggle('bar','コーンバー(黄黒)')],
  build(){const root=new THREE.Group();
    const mat=new THREE.MeshPhysicalMaterial({color:0xea4f12,roughness:.5,clearcoat:.4});
    const c1=cone(root,0,null,mat);
    // 1つ目のコーンの反射帯だけ、オプションで外せる(c1 の子として作った帯を、band の選択肢へ移す)
    const bd=opt(root,'band','on');for(const o of[...c1.children]){if(o.material===RM.reflWhite){c1.remove(o);bd.add(o);}}
    const br=opt(root,'bar','on');
    cone(br,SPAN,null,mat);
    // コーンバー: 黄黒の縞(12区間)・両端のゴムキャップ
    const Y=new THREE.MeshStandardMaterial({color:0xf0c010,roughness:.5}),K=new THREE.MeshStandardMaterial({color:0x16130a,roughness:.55});
    const n=12,L=(SPAN-.116)/n;for(let i=0;i<n;i++){const seg=add(br,new THREE.CylinderGeometry(.018,.018,L,28),i%2?K:Y,.058+L*(i+.5),BAR_Y,0);seg.rotation.z=Math.PI/2;}
    for(const sx of[.058,SPAN-.058])add(br,new THREE.CylinderGeometry(.021,.021,.012,24),RM.rubber,sx,BAR_Y,0).rotation.z=Math.PI/2;
    return {root,lamps:{}};}};
