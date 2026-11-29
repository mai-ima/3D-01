// 多方向の確認: 1つのモデルを、正面・背面・左右・上・低い位置・斜め4方向・近接の計10方向から撮影し、一覧シート(PNG)にする
//   node 3d/tools/angles.cjs <モデルID> [出力PNG=/tmp/angles_<ID>.png] [環境=day] [オプション=名:選択肢,…]
const {launch,openViewer}=require('./lib/open-viewer.cjs');const {PNG}=require('pngjs');const fs=require('fs');
(async()=>{const [id,out,env='day',opt='']=process.argv.slice(2);const b=await launch();const p=await openViewer(b,{query:`?env=${env}&thumb=1&ao`,w:520,h:520,page:'all'});
  await p.evaluate(i=>__api.openModel(i),id);await p.waitForTimeout(3500);
  if(opt)await p.evaluate(o=>{for(const kv of o.split(',')){const [a,c]=kv.split(':');__api.sig.setOption(a,c);}__api.refreshTrack&&__api.refreshTrack();},opt);
  await p.evaluate(()=>{const e=__api.entry;if(e.states&&e.states.length){__api.setMode('manual');__api.sig.setState(e.states[0].id,true);}});
  const e=await p.evaluate(()=>({size:__api.entry.size,focus:__api.entry.focus}));const [sx,sy,sz]=e.size;const c=[0,Math.max(sy*.45,.15),0],d=Math.max(sx,sy*1.1,sz)*1.45+.4,n=.7071;
  const views=[['正面',[0,.2,1]],['背面',[0,.2,-1]],['左',[-1,.2,0]],['右',[1,.2,0]],['上',[0,1,.01]],['低い位置(前)',[.3,-.02,1]],['斜め前右',[n,.35,n]],['斜め前左',[-n,.35,n]],['斜め後右',[n,.35,-n]],['斜め後左',[-n,.35,-n]]];
  const shots=[];for(const [nm,v] of views){await p.evaluate(([c,d,v])=>{const l=Math.hypot(...v);__api.camera.position.set(c[0]+v[0]/l*d,Math.max(.05,c[1]+v[1]/l*d),c[2]+v[2]/l*d);__api.controls.target.set(...c);__api.controls.update();},[c,d,v]);await p.waitForTimeout(900);shots.push([nm,PNG.sync.read(await p.screenshot())]);}
  const W=520,H=520,cols=5,rows=2;const sheet=new PNG({width:W*cols,height:H*rows});shots.forEach(([nm,im],i)=>PNG.bitblt(im,sheet,0,0,W,H,(i%cols)*W,Math.floor(i/cols)*H));
  fs.writeFileSync(out||`/tmp/angles_${id}.png`,PNG.sync.write(sheet));await b.close();console.log('保存',out||`/tmp/angles_${id}.png`,views.map(v=>v[0]).join(' / '));})();
