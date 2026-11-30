// GLB のノード・材質に、意味のある名前を付ける(ゲームエンジンに取り込んだとき識別しやすくする)。
//   使い方: node 3d/tools/name-parts.cjs <in.glb> [out.glb]
// 既に名前があるもの(lamp_* / lens_* / opt_* / アニメ対象など)は変えない。
const {NodeIO}=require('@gltf-transform/core');const {ALL_EXTENSIONS}=require('@gltf-transform/extensions');const fs=require('fs');
(async()=>{const [src,dst=src]=process.argv.slice(2);const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const doc=await io.read(src);const root=doc.getRoot();
  const hex=c=>c.slice(0,3).map(v=>Math.round(Math.pow(Math.max(0,Math.min(1,v)),1/2.2)*255).toString(16).padStart(2,'0')).join('');
  const used=new Set(root.listMaterials().map(m=>m.getName()).filter(Boolean));
  const role=(c,metal)=>{const v=c.slice(0,3).map(x=>Math.pow(Math.max(0,Math.min(1,x)),1/2.2)),l=(v[0]+v[1]+v[2])/3,mx=Math.max(...v),mn=Math.min(...v),sat=mx?(mx-mn)/mx:0;
    if(metal)return l>.55?'steel':'metal_dark';
    if(sat<.18)return l>.8?'white':l<.12?'black':l>.5?'gray_light':'gray';
    const [r,g,b]=v;let h;if(mx===r)h=((g-b)/(mx-mn)+6)%6;else if(mx===g)h=(b-r)/(mx-mn)+2;else h=(r-g)/(mx-mn)+4;h*=60;
    return h<15||h>=345?'red':h<40?'orange':h<70?'yellow':h<160?'green':h<200?'cyan':h<260?'blue':'purple';};
  root.listMaterials().forEach(m=>{if(m.getName())return;const bc=m.getBaseColorFactor();let n='mat_'+role(bc,m.getMetallicFactor()>.5);if(m.getBaseColorTexture())n+='_tex';if(m.getEmissiveTexture()||m.getEmissiveFactor().some(v=>v>0))n+='_glow';if(m.getAlphaMode()!=='OPAQUE')n+='_alpha';
    let k=n,i=1;while(used.has(k))k=n+'_'+(++i);used.add(k);m.setName(k);});
  const top0=root.listScenes()[0].listChildren()[0].getName();
  root.listNodes().forEach(n=>{const m=/^(opt_.+?)_(part|grp)_(.+)$/.exec(n.getName());if(m)n.setName(`${top0}_${m[1].slice(4)}_${m[2]}_${m[3]}`);});   // 以前の版が opt_ で始まる名前を付けてしまったものを直す
  const cnt={};
  const walk=(node,parent)=>{const base=parent||'root';node.listChildren().forEach(ch=>{let nm=ch.getName();if(!nm){const mesh=ch.getMesh();const mat=mesh&&mesh.listPrimitives()[0]&&mesh.listPrimitives()[0].getMaterial();const shape=(()=>{if(!mesh)return 'grp';let mn=[1e9,1e9,1e9],mxv=[-1e9,-1e9,-1e9];for(const pr of mesh.listPrimitives()){const pa=pr.getAttribute('POSITION');if(!pa)continue;const a=pa.getMin([]),b=pa.getMax([]);for(let i=0;i<3;i++){mn[i]=Math.min(mn[i],a[i]);mxv[i]=Math.max(mxv[i],b[i]);}}
        const d=[0,1,2].map(i=>mxv[i]-mn[i]).sort((x,y)=>x-y);if(d[2]>6*Math.max(d[1],.002))return 'bar';if(d[0]<.025&&d[1]>3*Math.max(d[0],.002))return 'plate';if(d[0]>.6*d[2])return 'blob';return 'part';})();
      const tag=mat?mat.getName().replace(/^mat_/,'')+'_'+shape:(ch.listChildren().length?'grp':'node');const key=base+'/'+tag;cnt[key]=(cnt[key]||0)+1;nm=`${base}_${mesh?'part':'grp'}_${tag}_${String(cnt[key]).padStart(3,'0')}`;ch.setName(nm);}
      if(mesh0(ch)){const me=ch.getMesh();if(!me.getName())me.setName(ch.getName());}walk(ch,parent||nm);});};
  const mesh0=n=>!!n.getMesh();
  root.listScenes().forEach(sc=>sc.listChildren().forEach(top=>{walk({listChildren:()=>[top]},null);}));
  await io.write(dst,doc);})();
