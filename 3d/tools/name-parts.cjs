// GLB のノード・材質に、意味のある名前を付ける(ゲームエンジンに取り込んだとき識別しやすくする)。
//   使い方: node 3d/tools/name-parts.cjs <in.glb> [out.glb]
// 既に名前があるもの(lamp_* / lens_* / opt_* / アニメ対象など)は変えない。
const {NodeIO}=require('@gltf-transform/core');const {ALL_EXTENSIONS}=require('@gltf-transform/extensions');const fs=require('fs');
(async()=>{const [src,dst=src]=process.argv.slice(2);const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const doc=await io.read(src);const root=doc.getRoot();
  const hex=c=>c.slice(0,3).map(v=>Math.round(Math.pow(Math.max(0,Math.min(1,v)),1/2.2)*255).toString(16).padStart(2,'0')).join('');
  const used=new Set(root.listMaterials().map(m=>m.getName()).filter(Boolean));
  root.listMaterials().forEach(m=>{if(m.getName())return;const bc=m.getBaseColorFactor();let n='mat_'+hex(bc);if(m.getBaseColorTexture())n+='_tex';if(m.getEmissiveTexture()||m.getEmissiveFactor().some(v=>v>0))n+='_glow';if(m.getMetallicFactor()>.5)n+='_metal';if(m.getAlphaMode()!=='OPAQUE')n+='_alpha';
    let k=n,i=1;while(used.has(k))k=n+'_'+(++i);used.add(k);m.setName(k);});
  const top0=root.listScenes()[0].listChildren()[0].getName();
  root.listNodes().forEach(n=>{const m=/^(opt_.+?)_(part|grp)_(.+)$/.exec(n.getName());if(m)n.setName(`${top0}_${m[1].slice(4)}_${m[2]}_${m[3]}`);});   // 以前の版が opt_ で始まる名前を付けてしまったものを直す
  const cnt={};
  const walk=(node,parent)=>{const base=parent||'root';node.listChildren().forEach(ch=>{let nm=ch.getName();if(!nm){const mesh=ch.getMesh();const mat=mesh&&mesh.listPrimitives()[0]&&mesh.listPrimitives()[0].getMaterial();const tag=mat?mat.getName().replace(/^mat_/,''):(ch.listChildren().length?'grp':'node');const key=base+'/'+tag;cnt[key]=(cnt[key]||0)+1;nm=`${base}_${mesh?'part':'grp'}_${tag}_${String(cnt[key]).padStart(3,'0')}`;ch.setName(nm);}
      if(mesh0(ch)){const me=ch.getMesh();if(!me.getName())me.setName(ch.getName());}walk(ch,parent||nm);});};
  const mesh0=n=>!!n.getMesh();
  root.listScenes().forEach(sc=>sc.listChildren().forEach(top=>{walk({listChildren:()=>[top]},null);}));
  await io.write(dst,doc);})();
