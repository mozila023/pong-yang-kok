const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const models=require('../art/atlas-models');
const html=fs.readFileSync(require.resolve('../index.html'),'utf8'), code=/<script>([\s\S]*?)<\/script>/.exec(html)[1];
function start({width=1250,reduced=false,saved={},height=740}={}){
 const ids={},storage=new Map(Object.entries(saved)),events={},frames=[];let timer;
 function create(tag){
  const el={tag,style:{},attrs:{},children:[],hidden:false,textContent:'',
   append(...items){this.children.push(...items)},replaceChildren(){this.children=[]},setAttribute(k,v){this.attrs[k]=v},
   getContext(){return new Proxy({draws:0,drawImage(){this.draws++}},{get(a,k){return a[k]??(()=>{})}})},
   classList:{toggle(){},add(){},remove(){}},setPointerCapture(){},addEventListener(){}
  };return el;
 }
 const context=vm.createContext({AtlasModels:models,innerWidth:width,innerHeight:height,
  devicePixelRatio:2,document:{getElementById:id=>ids[id]??=create('DOM'),createElement:create,addEventListener(){}},
  localStorage:{getItem:key=>storage.get(key)??null,setItem:(k,v)=>storage.set(k,v)},
  addEventListener:(k,v)=>events[k]=v,requestAnimationFrame:fn=>{frames.push(fn);return frames.length},
  matchMedia:()=>({matches:reduced,addEventListener(){}}),
  setTimeout(){},clearTimeout(){},setInterval(fn){timer=fn;return 1},clearInterval(){}
 });
 const run=src=>vm.runInContext(src,context);
 run(code);
 return {ids,run,events,storage,tick(time){timer();while(frames.length)frames.shift()(time)}};
}
test('ทุกชิ้นที่สร้างได้มีเมช ฉายภาพได้ และไม่หลุดกรอบหรือลอยทั้งชิ้น',()=>{
 const {run}=start();
 for(const id of [...run('Object.keys(catalog)').filter(id=>id!=='road'),'tree']){
  const parts=models.make(id,3), faces=Object.values(parts).flat();
  const out=models.project(parts);
  assert(Object.keys(parts).length>=2,id);assert(out.length>=3,id);
  assert.equal(Math.min(...faces.flatMap(f=>f.p.map(p=>p[2]))),0,id);
  for(const {p} of out)for(const [x,y] of p)assert(x>=-64&&x<=64&&y>=-96&&y<=32,id);
  assert.notDeepEqual(models.project(parts,{angle:Math.PI/4,separation:5}),out,id);
 }
});
test('ฉากเดสก์ท็อปและมือถือวาดได้ รถเกาะถนน และหยุดภาพเคลื่อนไหวได้',()=>{
 for(const width of [1250,390]){
  const {run,tick,ids}=start({width,height:width<500?844:740,reduced:width<500});
  tick(100);tick(172);
  if(width>=500)assert(run('clock')>0);else assert.equal(run('clock'),0);
  assert(run('g.draws')>0);
  assert(run("lanes.every(path=>path.every(([i,j],k)=>city.cells[key(i,j)]==='road'&&(!k||Math.abs(i-path[k-1][0])+Math.abs(j-path[k-1][1])===1)))"));
  ids.motion.onclick();const before=run('clock');tick(240);tick(312);
  if(width>=500)assert.equal(run('clock'),before);else assert(run('clock')>before);
 }
});
test('โหลดเซฟเดิม สร้าง ขาย ดูโมเดลหมุน/แยกชิ้น และเดินเดือน',()=>{
 const save={v:1,cells:{'2,14':'road','8,13':'wood'},cash:24680,month:1,pop:111};
 const {run,ids,storage,events,tick}=start({saved:{'pyk-city-1':JSON.stringify(save)}});
 assert.equal(run('city.cash'),24680);assert.equal(run('city.cells["8,13"]'),'wood');
 run('tool="wood";changeTile(9,13)');assert.equal(run('city.cells["9,13"]'),'wood');assert.equal(run('city.cash'),23880);
 assert.equal(JSON.parse(storage.get('township-atlas-v2')).cells['9,13'],'wood');
 events.keydown({key:'Escape'});assert.equal(run('tool'),null);
 run('changeTile(8,13)');ids.panel.children.find(e=>e.textContent==='ดูโมเดล 3D').onclick();
 const preview=ids.panel.children.find(e=>e.tag==='canvas'), controls=ids.panel.children.find(e=>e.children.some(n=>n.textContent==='แยกชิ้น'));
 assert(!preview.hidden);controls.children[0].onclick();assert.equal(controls.children[0].textContent,'ประกอบ');controls.children[1].onclick();
 run('tool="sell";changeTile(9,13)');ids.panel.children.find(e=>e.textContent.startsWith('ยืนยันขาย')).onclick();assert.equal(run('city.cells["9,13"]'),undefined);assert.equal(run('city.cash'),24280);
 assert.equal(run('city.month'),1);ids.next.onclick();assert.equal(run('city.month'),2);tick(150);
 assert.equal(start({saved:{'township-atlas-v2':storage.get('township-atlas-v2')}}).run('city.month'),2);
});
