/* Township Atlas: original, dependency-free modular 3D meshes.
 * u/v = plot axes; z = elevation. One tile is 40 model units wide.
 * Parts use stable names so they can be replaced without moving the rest. */
(function(root){
'use strict';
const pal={stone:'#aaa38a',mortar:'#e7d5ad',wood:'#946043',timber:'#593d33',
 brick:'#ba5640',teal:'#43867f',indigo:'#495a68',gold:'#d8aa45',glass:'#87bac0',
 dark:'#343f46',cream:'#f4dfaa',leaf:'#547c4c',grass:'#637843',soil:'#89674d'};
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const mod=(c,k)=>'rgb('+rgb(c).map(v=>Math.max(0,Math.min(255,Math.round(v*k)))).join(',')+')';
const tm=(z,w,d)=>[[-w/2,-d/2,z],[w/2,-d/2,z],[w/2,d/2,z],[-w/2,d/2,z]];
const normal=([a,b,c])=>{const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);return [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]};
const average=(a,b)=>a+b;
function make(id,seed=0){
 let parts={},current, serial=0;
 const part=name=>{current=parts[name]??(parts[name]=[]);return current;};
 const face=(p,c,layer=1)=>current.push({p,c,layer});
 const ring=(low,high,c,layer=1)=>{
  for(let i=0;i<low.length;i++){const j=(i+1)%low.length;face([low[i],low[j],high[j],high[i]],c,layer)}
  face(high,c,layer);
 };
 function box(x,y,z,w,d,h,c,layer=1){
  const lift=pts=>pts.map(([a,b,k])=>[a+x,b+y,k]);ring(lift(tm(z,w,d)),lift(tm(z+h,w,d)),c,layer);
 }
 function tube(x,y,z,r,r2,h,c,n=8,layer=1,dx=0,dy=0){
  const mk=(k,rr,zz,a,b)=>[x+a+Math.cos(k/n*2*Math.PI)*rr,y+b+Math.sin(k/n*2*Math.PI)*rr,zz];
  ring(Array.from({length:n},(_,k)=>mk(k,r,z,0,0)),Array.from({length:n},(_,k)=>mk(k,r2,z+h,dx,dy)),c,layer);
 }
 function leaf(x,y,z,r,h,c,yScale=1){
  const n=7,k=serial++,q=(z,s,sk)=>Array.from({length:n},(_,i)=>{
   const a=i/n*2*Math.PI+k*.72,m=1+.13*Math.sin(i*14+k*5);
   return [x+Math.cos(a)*r*s*m+sk,y+Math.sin(a)*r*s*m*yScale,z+Math.sin(i*2+k)*h*.09];
  });
  const a=q(z-h*.48,.35,-.5),b=q(z,.97,0),d=q(z+h*.36,.59,.35),top=[x+.6,y,z+h*.54];
  for(let i=0;i<n;i++){const j=(i+1)%n;face([a[i],a[j],b[j],b[i]],c);face([b[i],b[j],d[j],d[i]],c);face([d[i],d[j],top],c)}
 }
 function base(w=32,d=30,c=pal.stone){part('ฐานแปลง');box(0,0,0,w,d,.75,c,0)}
 function gable(x,y,z,w,d,r,c,trim=pal.timber){
  const l=x-w/2,a=x+w/2,b=y-d/2,f=y+d/2,k=z+r;
  // Roof ridge runs along v. Front gable points toward the street.
  face([[l,b,z],[x,b,k],[x,f,k],[l,f,z]],c);
  face([[x,b,k],[a,b,z],[a,f,z],[x,f,k]],c);
  face([[l,f,z],[x,f,k],[a,f,z]],trim);
  face([[l,b,z],[a,b,z],[x,b,k]],trim);
  box(l,y,z-.47,.7,d+.2,.55,trim);box(a,y,z-.47,.7,d+.2,.55,trim);
  box(x,y,k-.38,.65,d+.5,.66,trim);
  // Raised battens on both faces leave individual roof courses visible.
  for(let j=b+2;j<f-.6;j+=2.6){
   const zz=z+.12;
   face([[l,j,zz],[x,j,k+.12],[x,j+.24,k+.12],[l,j+.24,zz]],trim);
   face([[x,j,k+.12],[a,j,zz],[a,j+.24,zz],[x,j+.24,k+.12]],trim);
  }
 }
 function win(x,y,z,w,h,dir='front',lit=false){
  const frame=pal.timber, c=lit?'#f4bf63':pal.glass;
  if(dir==='front'){box(x,y,z,w,.58,h,frame);box(x,y+.33,z+.52,w-.85,.22,h-1,c);box(x,y+.48,z+.52,.33,.18,h-1,frame)}
  else{box(x,y,z,.58,w,h,frame);box(x+.33,y,z+.52,.22,w-.85,h-1,c);box(x+.48,y,z+.52,.18,.33,h-1,frame)}
 }
 function facade(x,y,z,w,d,h,c,opts={}){
  part('โครงอาคาร');box(x,y,z,w,d,h,c);
  part('ประตูและหน้าต่าง');
  const f=y+d/2,a=x+w/2;
  if(opts.door!==false){box(x,f,z,3.8,.8,5.8,pal.timber);box(x+.12,f+.45,z+.25,2.8,.19,4.9,opts.door||pal.wood);box(x+1,f+.59,z+2.5,.24,.18,.24,pal.gold)}
  const rows=opts.rows||1;
  for(let i=0;i<rows;i++){
   const zh=z+2.4+i*(h-1)/rows;
   for(const off of [-.29,.29]){win(x+w*off,f,zh,3.9,Math.min(4.4,h-zh+z));win(a,y+d*off,zh,3.6,Math.min(4.4,h-zh+z),'side')}
  }
 }
 function steps(x,y,z,w=6){
  part('บันได');
  const n=Math.max(2,Math.ceil(z/1.05));
  for(let k=0;k<n;k++){const hh=z*(n-k)/n;box(x,y+k*.88,0,w,1.02,hh,pal.stone)}
 }
 function tree(x,y,h=15,r=5,fruit=false,z=0){
  part('ลำต้นและกิ่ง');tube(x,y,z,1.15,.62,h*.74,pal.timber,6,1,.7,-.35);
  part('พุ่มใบ');const colors=fruit?['#4e7450','#729456','#688a4d']:seed%6===5?['#ab6f75','#cb8790','#ae7480']:['#48734f','#648954','#789754'];
  leaf(x-r*.40,y+.65,z+h*.73,r*.66,r*1.06,colors[0]);
  leaf(x+r*.48,y-.55,z+h*.85,r*.77,r*1.05,colors[1]);
  leaf(x-.12,y-.73,z+h,r*.84,r*1.22,colors[2]);
  if(fruit){part('ผลไม้');for(const [a,b] of [[r*.85,0],[-r*.3,r*.62],[r*.35,r*.59]])leaf(x+a,y+b,z+h*.75,.65,1.2,'#ecab47')}
 }
 function fence(x,y,w,d){
  part('รั้วไม้');for(const a of [-1,0,1]){box(x+a*w/2,y+d/2,0,.65,.65,4,pal.timber);if(a!==1)box(x+w/2,y+a*d/2,0,.65,.65,4,pal.timber)}
  for(const k of [1.4,2.8]){box(x,y+d/2,k,w,.34,.46,pal.wood);box(x+w/2,y,k,.34,d,.46,pal.wood)}
 }
 function awning(x,y,z,w,d,c){
  part('กันสาดผ้า'); for(let j=0;j<8;j++){const a=x-w/2+w*j/8,b=x-w/2+w*(j+1)/8;
   const color=j%2?pal.cream:c;face([[a,y,z],[b,y,z],[b,y+d,z-1],[a,y+d,z-1]],color);
   face([[a,y+d,z-2.1],[b,y+d,z-2.1],[b,y+d,z-1],[a,y+d,z-1]],color);
  }
 }
 function stall(x,y,c){
  part('เสาแผงกาด');for(const a of [-1,1])for(const b of [-1,1])box(x+a*5,y+b*3,.8,.65,.65,7,pal.timber);
  part('โต๊ะและสินค้า');box(x,y+.65,.8,8,4.5,2.6,pal.wood);box(x,y+.65,3.4,9.2,5.1,.45,pal.cream);
  for(let j=0;j<4;j++)leaf(x-3.15+j*2.1,y+1.5,4.25,.82,1.25,['#cb6241','#dfa844','#82a35d','#a67555'][j]);
  awning(x,y-4,9.75,12,8,c);
 }
 const roof=(z,w,d,r,c=pal.brick,x=0,y=0)=>{part('หลังคา');gable(x,y,z,w,d,r,c,c===pal.brick?'#743b36':'#334c49')};
 if(id==='tree'){tree(0,0,12.5+seed%3*1.75,4.8+seed%4*.43);return parts}
 if(/^zone[RCI]$/.test(id)){const c={zoneR:'#719949',zoneC:'#58869c',zoneI:'#c39c47'}[id];base(34,34,c);part('หมุดผังเมือง');
  for(const a of [-1,1])for(const b of [-1,1])box(a*14,b*14,.75,.82,.82,2.55,pal.cream);
  for(const a of [-1,1]){box(a*14,0,.78,.28,28,.24,pal.cream);box(0,a*14,.78,28,.28,.24,pal.cream)}
 }else if(id==='wood'){
  base(29,28,'#9f946a');part('เสายกพื้น');for(const a of [-9,8])for(const b of [-8,6])box(a,b,.74,1.55,1.55,5.8,pal.timber);
  box(-.4,-.7,5.7,22,20,1.1,pal.wood);facade(-.4,-2,6.8,20,16,9.2,['#b27a52','#bb855b','#a56c4c','#9b7558'][seed%4]);
  part('ไม้ฝาและระเบียง');for(let s=8;s<16;s+=1.35)box(9.68,-2,s,.25,15.95,.13,'#815742');
  box(0,8.7,6.1,22,6.2,.68,pal.wood);for(const a of [-10,-6,6,10])box(a,11.4,6.7,.46,.46,3.1,pal.timber);
  for(const a of [-8,8])box(a,11.4,9.1,5,.45,.47,pal.wood);
  steps(0,11.9,6.15,4.4);roof(16,25.5,22,7.25,seed%4===2?pal.teal:pal.brick,-.4,-2);
  tree(12,-10,10,3.7);
 }else if(id==='temple'){
  base(36,34,'#c5b696');part('ฐานวิหาร');box(-1,0,.78,27,25,2.1,'#e4ca8c');box(-1,0,2.88,23,22,1.0,'#9a5b45');
  facade(-2,-2,3.88,19,17,11,pal.cream,{door:'#98473b'});steps(-2,12.4,3.88,9.4);
  part('เสาระเบียง');for(const a of [-9,-5,1,5]){tube(a,8.5,3.87,.66,.52,10.8,'#ba6146',6);tube(a,8.5,4,.84,.64,1.4,pal.gold,6)}
  roof(14.8,26,25,9,'#a34b3d',-2,-.9);roof(19.9,19.4,20,8,'#b65b3e',-2,-2.05);roof(24.8,13.7,14.5,7.5,'#c56a48',-2,-2.5);
  part('ช่อฟ้าและเจดีย์');for(const b of [-10,5]){tube(-2,b,31,.62,.22,3.3,pal.gold,6,1,0,b<0?-1.5:1.5);leaf(-2,b+(b<0?-1.6:1.6),34.55,.58,1.9,pal.gold)}
  box(12,-9,.8,6.7,7.2,1.9,'#c39141');tube(12,-9,2.7,3.55,2.07,5.7,pal.gold);tube(12,-9,8.4,2.1,.32,5.7,'#e8bb55');tube(12,-9,14.1,.38,.08,3.4,pal.gold);
 }else if(id==='market'){
  base(36,33,'#c3a477');stall(-8,-6,pal.brick);stall(8,-6,pal.teal);stall(-8,6,'#d0974f');stall(8,6,'#5f7b9b');
  part('เสาโคมกาด');for(const a of [-15,15]){tube(a,13,.8,.25,.21,11.6,pal.timber,6);leaf(a,12.6,10.5,.81,1.75,'#e8a140')}
 }else if(['modern','condo','row','court','shop','mall','cafe','school','clinic','fire','drain','mill','kiln','plant'].includes(id)){
  const config={
    modern:[22,17,9,'#e8ded0',pal.dark],condo:[22,19,33,'#ccc9b5',pal.dark,4],
    row:[26,17,14,'#e0b779',pal.brick,2],court:[22,15,10,'#c9aa8a',pal.teal],
    shop:[18,16,9,'#d9bd8b',pal.brick],mall:[31,24,17,'#bdbbab',pal.indigo,2],
    cafe:[16,14,8,'#dbb38b',pal.teal],school:[28,16,10,'#ead09a',pal.teal],
    clinic:[23,15,9,'#e4e1c4',pal.teal],fire:[25,17,11,'#dec49c',pal.brick],
    drain:[17,16,9,'#bbb7a0',pal.indigo],mill:[23,17,12,'#c19572',pal.brick],
    kiln:[25,17,11,'#b5937a',pal.brick],plant:[25,20,13,'#a5aea3',pal.indigo]
  };
  const [w,d,h,c,rc,rows]=config[id], flat=['modern','condo','mall','clinic','fire','drain'].includes(id);
  base(34,32,id==='court'?'#b8a373':'#aaa891');
  facade(0,-1,1,w,d,h,c,{rows,door:id==='fire'?'#a93c32':undefined});
  if(flat){part('ดาดฟ้า');box(0,-1,h+1,w+1.55,d+1.5,1.4,rc);box(0,-2,h+2.4,w*.72,d*.63,.65,'#81948d');box(-w*.22,-3,h+3.05,5,4,1.9,pal.stone)}
  else roof(h+1,w+3,d+3,id==='school'?7.25:5.15,rc,0,-1);
  if(['shop','cafe','row','mall'].includes(id)){
   awning(0,d/2-.5,h*.57,w*.85,4.3,id==='cafe'?pal.teal:pal.brick);
   part('ป้ายร้าน');box(0,d/2-.38,h*.62,w*.59,.5,2.12,pal.timber);box(0,d/2-.08,h*.62+.68,w*.40,.18,.62,pal.gold);
  }
  if(id==='clinic'){part('ป้ายสถานีอนามัย');box(0,d/2-.1,8,4.05,.55,2.7,'#e8e7d7');box(0,d/2+.25,8.31,.53,.18,1.99,'#b44e48');box(0,d/2+.25,9.04,1.96,.18,.53,'#b44e48')}
  if(id==='fire'){part('ประตูรถดับเพลิง');box(0,d/2-.24,1.05,10.7,.6,6.6,'#a43e3a');for(let j=0;j<7;j++)box(0,d/2+.11,1.75+j*.78,10.3,.27,.13,'#d1745b')}
  if(id==='plant'||id==='kiln'||id==='mill'){
   part('ปล่องและถัง');for(const a of (id==='plant'?[-7,5]:[9])){
    if(id==='mill'){tube(a,-8,1,3.15,3.15,13,'#b4aaa0');tube(a,-8,14,3.25,.48,3.1,pal.dark);continue}
    const tall=id==='plant'?21:12,start=id==='plant'?10:11;
    tube(a,-8,start,2.22,1.51,tall,'#b47b64');tube(a,-8,start+tall-5,1.79,1.68,2.15,'#a94f42');tube(a,-8,start+tall,1.83,1.79,.83,pal.dark);
   }
  }
  if(id==='drain'){part('ท่อสูบน้ำ');tube(11,5,1,3.6,3.6,6.6,'#778b8a');tube(11,5,7.6,3.8,3.7,.61,pal.dark)}
  if(['cafe','school','court','modern'].includes(id)){tree(13,9,9,3.75);if(id==='court')fence(0,3,28,22)}
 }else if(['cane','cassava','soy','pineapple','orchard','veg','park','livestock'].includes(id)){
  base(35,33,id==='park'?'#8fa268':id==='livestock'?'#b3a275':pal.soil);
  if(id==='orchard'||id==='park'){
   if(id==='park'){part('ทางเดินและม้านั่ง');box(0,0,.8,4.3,27,.2,'#ded0a0',0);box(0,0,.8,29,3.5,.2,'#ded0a0',0);box(-8,6,1.6,4.7,1.5,.55,pal.wood)}
   for(const a of [-9,9])for(const b of [-8,8])tree(a,b,7.5+(a+b+20)%4,3.5,id==='orchard',.7);
  }else if(id==='livestock'){
   facade(-7,-5,.75,12,12,5,'#c09b70',{door:false});roof(5.75,14,14,4.5,pal.brick,-7,-5);fence(0,0,32,30);
   for(const [a,b] of [[0,6],[9,4],[7,10]]){part('ฝูงสัตว์');for(const x of [-1.1,1.1])for(const y of [-.67,.67])box(a+x,b+y,.8,.39,.39,1.48,pal.timber);
    box(a,b,2,3.15,1.85,1.35,'#d9ba8d');box(a+1.68,b,2.15,1.08,1.11,1.1,pal.cream);box(a-.53,b+.95,2.27,1.17,.19,.78,pal.timber)}
  }else{
   part('ร่องดิน');for(let a=-12;a<=12;a+=6)box(a,0,.76,3.7,26,.38,'#a17b54',0);
   for(let a=-12;a<=12;a+=6)for(let b=-10;b<=10;b+=5){
    const tall=id==='cane'?4.4+((a+b+30)%3):id==='cassava'?3.5:id==='soy'?2.4:1.75,
     c=id==='veg'?'#759e58':id==='soy'?'#5e914d':id==='pineapple'?'#567e58':'#688b40';
    part('ต้นพืช');tube(a,b,1.08,.26,.14,tall,c,4);leaf(a,b,1.5+tall*.72,id==='cane'?1.32:1.58,tall*.74,c,.7);
    if(id==='pineapple'){part('ผลสับปะรด');leaf(a+.27,b,2.95,.59,1.52,'#d9ac46')}
   }
  }
 }else if(['coal','gold','silver','copper'].includes(id)){
  base(35,32,'#a98f70');part('ขอบเหมือง');for(let k=0;k<3;k++)box(-3,-2,.7+k*.12,25-k*5,23-k*4,.12,['#98775c','#755c4a','#544d47'][k],0);
  part('กองแร่');for(let j=0;j<7;j++)leaf(-12+j*3.8,10+(j%2)*1.9,2.1,1.7,2+(j%3)*.7,{coal:'#495359',gold:'#c49c52',silver:'#a7adad',copper:'#b67853'}[id],.75);
  part('หอเหมืองและราง');for(const a of [5,11])for(const b of [-9,-4])box(a,b,.8,.85,.92,12,pal.timber);box(8,-6.5,11,8,8,2.9,pal.wood);
  for(const a of [-3,-6])box(a,1,.76,.37,17,.3,pal.dark);for(let k=-7;k<=8;k+=2)box(-4.5,k,.75,4.6,.43,.22,pal.wood,0);
  roof(13.9,10,9,3,pal.indigo,8,-6.5);
 }else if(['poleWood','poleConcrete','pylon'].includes(id)){
  const h=id==='pylon'?32:id==='poleConcrete'?24:18;
  part('ฐานเสา');box(0,0,0,3.6,3.6,1,pal.stone,0);
  part('เสา');if(id==='pylon'){
   for(const a of [-1,1])for(const b of [-1,1])tube(a*4,b*3,.9,.59,.39,h,'#677b78',4,1,-a*3.25,-b*2.25);
   for(let zz=6;zz<32;zz+=5)box(0,0,zz,8-zz*.18,6-zz*.135,.75,pal.indigo)
  }else tube(0,0,.9,1,.46,h,id==='poleWood'?pal.wood:pal.stone,6);
  part('คานและลูกถ้วย');for(const zz of [h-5,h-1]){const w=id==='pylon'?15:8;box(0,0,zz,w,.65,.52,pal.dark);for(const a of [-1,1])tube(a*(w/2-.75),0,zz+.51,.54,.44,1.25,pal.cream,6)}
 }
 return parts;
}
function project(parts,{angle=0,separation=0}={}){
 const batches=[[],[]];
 const cos=Math.cos(angle),sin=Math.sin(angle);
 const section=Object.values(parts).filter(fs=>fs.length);
 for(let k=0;k<section.length;k++)for(const f of section[k]){
  const p=angle||separation?f.p.map(([u,v,z])=>[u*cos-v*sin,u*sin+v*cos,z+k*separation]):f.p;
  const n=normal(p),len=Math.hypot(...n);if(len<.001||n.reduce(average)<=1e-8)continue;
  const light=Math.max(0,(-.40*n[0]+.21*n[1]+.89*n[2])/len);
  const depth=p.reduce((s,[u,v,z])=>s+u+v+z,0)/p.length;
  batches[f.layer].push({p:p.map(([u,v,z])=>[u-v,(u+v)*.5-z]),fill:mod(f.c,.77+light*.36),edge:mod(f.c,.64+light*.23),depth});
 }
 batches[1].sort((a,b)=>a.depth-b.depth);
 return batches.flat();
}
function render(ctx,parts,options){
 for(const f of project(parts,options)){
  ctx.beginPath();f.p.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
  ctx.fillStyle=f.fill;ctx.fill();ctx.lineWidth=.27;ctx.lineJoin='round';ctx.strokeStyle=f.edge;ctx.stroke();
 }
}
const api={make,render,project,origin:[64,96],extent:128};
if(typeof module==='object'&&module.exports)module.exports=api;else root.AtlasModels=api;
})(typeof globalThis==='object'?globalThis:this);
