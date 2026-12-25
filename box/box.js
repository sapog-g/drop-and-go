const T=THREE,$=s=>document.getElementById(s),view=$('view'),scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,1,15000)
const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.outputEncoding=T.sRGBEncoding
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
view.append(renderer.domElement)
const controls=new T.OrbitControls(camera,renderer.domElement)
controls.minDistance=480;controls.maxDistance=7200;controls.maxPolarAngle=Math.PI*.5;controls.enableDamping=true;controls.autoRotateSpeed=1.6
scene.add(new T.HemisphereLight(0xfffef2,0xd1dbc7,.64))
function light(x,y,z,intensity,color){
 let l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);l.target.position.set(0,600,0);scene.add(l,l.target);return l
}
const sun=light(-1600,2850,1500,1.12,0xfff8e6)
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-1800,right:1800,top:1800,bottom:-1800,near:100,far:6700})
sun.shadow.normalBias=1.2;sun.shadow.bias=-.00015
light(1000,1300,-1500,1.3,0xe6faff);light(2000,1100,1000,.37,0xf3ffef)
const floor=new T.Mesh(new T.PlaneGeometry(11000,11000),new T.ShadowMaterial({opacity:.16}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor)
const green=0x104a35,deep=0x0a3126,lime=0xd4f954,ink=0x172221,black=0x0c1313,steel=0x9caea9,milk=0xe6e7d8
function put(o,g,x,y,z){g.add(o);o.position.set(x,y,z);return o}
const group=(g,x=0,y=0,z=0)=>put(new T.Group(),g,x,y,z)
const mats={},geos={}
function solid(g,geo,c,x,y,z){
 let mat=typeof c=='object'?c:(mats[c]??=new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:c==steel?.33:.53,metalness:c==steel?.34:.12}))
 const m=put(new T.Mesh(geo,mat),g,x,y,z);m.castShadow=m.receiveShadow=true;return m
}
function block(g,c,x,y,z,a,b,d,r=0){
 const k=[a,b,d,r].join()
 return solid(g,geos[k]??=(r?new RoundedBoxGeometry(a,b,d,2,r):new T.BoxGeometry(a,b,d)),c,x,y,z)
}
function cyl(g,c,x,y,z,r,h,axis='y'){
 const o=solid(g,new T.CylinderGeometry(r,r,h,36),c,x,y,z)
 if(axis=='x')o.rotation.z=Math.PI/2;if(axis=='z')o.rotation.x=Math.PI/2;return o
}
function print(g,t,x,y,z,w,h,col='#fbfcef'){
 const a=document.createElement('canvas');a.width=1024;a.height=Math.round(1024*h/w)
 const c=a.getContext('2d');c.font='bold '+a.height*.78+'px Arial';c.fillStyle=col;c.textBaseline='middle';c.fillText(t,0,a.height*.52,1024)
 const tex=new T.CanvasTexture(a);tex.encoding=T.sRGBEncoding;tex.anisotropy=8
 return put(new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false})),g,x,y,z)
}
const body=group(scene),skin=group(body),roof=group(body),face=group(body),cass=group(body),gate=group(body),cart=group(body),filter=group(body)
for(let x of [-391,312])block(body,ink,x,25,0,x<0?72:213,50,584,9)
block(body,ink,-67,25,-274,604,50,36,6)


block(body,deep,0,713,-306,892,1330,35,15)
block(body,green,-432,709,0,36,1323,631,16)
block(skin,green,430,1160,0,40,420,630,17)
block(skin,green,430,395,0,40,690,630,17)
for(let z of [-211,211])block(skin,green,430,845,z,40,226,205,15)
block(roof,green,0,1377,0,900,46,650,21)
block(body,steel,246,700,-3,10,1295,564)
for(let x of [-397,225])for(let z of [-266,266])block(body,deep,x,700,z,26,1290,26,5)
block(face,green,331,702,302,176,1302,46,18)
block(face,green,0,1260,299,866,188,52,19)
block(face,green,-82,755,298,700,62,54,10)
for(let x of [-395,233])block(face,green,x,973,303,76,410,44,12)
print(face,'Drop & Go',-230,1265,326,252,60)
block(face,black,118,1265,329,76,76,14,7)
cyl(face,steel,118,1265,337,23,4,'z');cyl(face,0x072025,118,1265,341,20,6,'z')
cyl(face,0x628488,113,1271,345,5,2,'z')
for(let i=0;i<3;i++)block(face,lime,196+i*22,1265,327,8,33,6,3)
for(let i=0;i<9;i++)block(face,deep,330,160+i*13,325,94,5,5,2)
const hatch=group(gate,-81,1160,330)
block(hatch,ink,0,-184,-9,548,370,34,16)
block(hatch,lime,0,-339,23,516,31,53,14)
block(hatch,black,0,-317,6,488,14,8,3)
for(let x of [-368,206])block(gate,steel,x,980,60,14,395,492)
block(gate,steel,-81,975,-186,588,390,12)
block(gate,black,-81,1174,60,588,15,495)
const trap=group(gate,-81,783,-180)
block(trap,0x637b75,0,0,226,564,15,455,6)
cyl(gate,ink,-81,783,-180,16,600,'x')
for(let x of [-338,177])cyl(gate,ink,x,765,15,21,30)
const door=group(face,-420,389,305)
block(door,ink,330,-358,-14,632,60,24,7)
block(door,green,325,0,0,654,660,38,18)
cyl(door,steel,592,220,22,18,8,'z');block(door,black,592,220,27,4,18,3)
print(door,'DB   /   01',93,-270,20,105,19,'#9bb49e')
for(let y of [-220,220])cyl(door,deep,0,y,0,11,91)
block(cart,ink,-80,127,0,590,26,526,8)
for(let x of [-320,160])for(let z of [-195,195]){
 block(cart,steel,x,82,z,38,96,18);cyl(cart,ink,x,32,z,32,28,'x');cyl(cart,steel,x,32,z,14,32,'x')
}
block(cart,steel,-80,151,0,552,22,494,8)
for(let x of [-350,190])block(cart,steel,x,436,0,14,574,493,5)
for(let z of [-240,240])block(cart,steel,-80,436,z,552,574,14,5)
for(let z of [-245,245])block(cart,ink,-80,717,z,580,26,28,8)
for(let x of [-357,197])block(cart,ink,x,717,0,26,26,488,6)
block(cart,ink,-80,630,257,220,34,25,8)
for(let x of [-294,134])for(let y of [265,385,505])cyl(cart,0x738781,x,y,249,5,4,'z')
const roll=group(cass,327,1035,0)
cyl(roll,0x3b6449,0,0,0,78,194,'z');cyl(roll,milk,0,0,0,32,195,'z');cyl(roll,ink,0,0,0,18,203,'z')
block(cass,green,432,845,0,36,228,237,10)
block(cass,lime,452,850,0,13,87,201,6)
block(cass,ink,460,850,0,8,63,181,4)
for(let y of [825,875])cyl(cass,black,387,y,0,22,188,'z')
block(cass,0x305d43,400,940,0,3,200,158)
block(cass,0x305d43,430,850,0,86,4,158)
const tab=block(cass,0x336347,476,812,0,6,88,158,2);tab.rotation.z=.12
block(cass,steel,330,726,0,150,13,490)
block(cass,ink,330,500,0,138,313,281,10)
for(let i=0;i<12;i++)block(cass,steel,400,420+10*i,0,3,4,187)
block(filter,ink,-80,1265,-58,554,140,369,13)
for(let i=0;i<35;i++)block(filter,steel,-338+15*i,1265,130,6,107,9)
for(let x of [-215,55]){
 cyl(filter,steel,x,1338,-48,98,12)
 for(let i=0;i<6;i++)block(filter,black,x,1346,-48,165,5,12,2).rotation.y=i*Math.PI/6
}
// Roller supports and isolated refill shelf
for(let z of [-114,114]){
 block(cass,steel,329,1002,z,32,135,12,4)
 cyl(cass,ink,327,1035,z,18,40,'z')
 block(cass,steel,373,862,z,80,172,10,5)
 for(let y of [825,875])cyl(cass,steel,387,y,z,9,47,'z')
}
block(cass,steel,325,947,0,128,12,261,4)
block(cass,deep,340,904,-124,119,38,28,5)
for(let z of [-220,215])block(body,steel,325,1180,z,148,18,38,4)
for(let x of [-377,220]){
 cyl(gate,black,x,1153,276,24,58,'x')
 block(gate,ink,x,1130,297,18,94,58,4)
 cyl(gate,steel,x,1160,329,11,65,'x')
 block(gate,deep,x,962,250,10,108,32,3)
}
for(let j=0;j<14;j++)block(body,ink,-75,1187+j*11,-326,479,6,9,2)
for(let x of [-322,170])for(let y of [1178,1340])cyl(body,steel,x,y,-327,5,4,'z')
for(let x of [-320,165])block(cart,ink,x,392,249,10,385,6,3)
for(let [n,o] of Object.entries({DropBox:body,Case:skin,Top:roof,Front:face,Cassette:cass,AirFilter:filter,Airlock:gate,Trolley:cart,Intake:hatch,ServiceDoor:door,Roll:roll,LowerGate:trap}))o.name=n
const parts=[
 ['Обзор','Drop Box','Два потока в одном корпусе. Чистый пакет выдаётся сбоку. Закрытый пакет с отходами поступает через передний шлюз.',[['01　Получение','Боковая кассета с рулоном и подающими роликами.'],['02　Сдача','Сканер проверяет заявку. Створки открываются по очереди.'],['03　Обслуживание','Тележка выезжает вперёд. Для неё нужен свободный проход.']], [1430,1210,2670],[0,690,0]],
 ['Выдача','Один пакет за раз','Покупатель заранее берёт пакет. Код на упаковке связывают с заявкой в приложении.',[['Изолированная кассета','Перегородка отделяет рулон от приёмной камеры. Снимаем боковую панель, чтобы показать подачу.'],['Что измерить','Сколько пакетов выдаётся на одну оплату? При 150 оплатах второй пакет по 10 ₽ съедает 1 500 ₽ в месяц.']], [1710,1270,510],[315,936,0]],
 ['Приём','Шлюз с блокировкой','Курьер подносит код к сканеру. При наличии места наружная створка разблокируется.',[['Два состояния','Пока курьер загружает пакет, нижняя заслонка закрыта. После закрытия люка должен сработать внутренний механизм.'],['Подтверждение','Запись прохода пакета и закрытие люка завершают операцию. При сбое списание приостанавливается.']], [780,1260,2080],[-60,1000,180]],
 ['Сервис','Замена ёмкости','Перед открытием сервисной двери блокируются выдача и приём. Сотрудник выкатывает тележку для замены.',[['Ограничение по весу','Даже если остаётся свободный объём, загрузку может ограничить масса. В расчёте действует более строгий предел.'],['Цена визита','Отдельный выезд и выгрузка по пути обходятся по-разному. Сравните их во вкладке экономики.']], [1570,1540,3220],[-190,570,430]],
 ['Сборка','Что внутри','Узлы разнесены для осмотра. Потяните ползунок, чтобы собрать корпус обратно.',[['Воздух и контроль','Верхний модуль — фильтр и вентиляторы. Датчики под камерой должны отслеживать заполнение.'],['Ремонтопригодность','Рулон, фильтр и тележка меняются отдельно. Доступ к крепежу и трассу воздуховода предстоит проверить.']], [2600,1870,4100],[0,780,150]]
]
let idx=0,money=false,show=false,action=0,amount=1,goal=new T.Vector3(),target=new T.Vector3(),moving=true
const labels=[[face,117,1270,345,'Сканер'],[hatch,0,-200,20,'Шлюз'],[cass,469,850,0,'Пакеты'],[door,360,0,35,'Сервис'],[cart,-80,451,260,'Тележка'],[filter,-120,1300,150,'Фильтр'],[roll,0,0,100,'Рулон']]
function markers(){
 $('tags').innerHTML=''
 if(!show)return
 for(let [i,[o,x,y,z,t]] of labels.entries()){
 if(![[0,1,2,3],[2,6],[0,1],[4,3],[2,4,5,1]][idx].includes(i))continue
 const a=o.localToWorld(new T.Vector3(x,y,z)).project(camera)
 if(Math.abs(a.x)>.8||Math.abs(a.y)>.85||a.z>1)continue
 let el=document.createElement('span');el.textContent=t;el.style.left=(50+a.x*50)+'%';el.style.top=(50-a.y*50)+'%';$('tags').append(el)
 }
}
function resize(){
 let w=view.clientWidth,h=view.clientHeight;camera.aspect=w/h
 renderer.setSize(w,h);camera.updateProjectionMatrix()
 const [a,b]=parts[idx].slice(-2);target.set(...b);goal.set(...a).sub(target).multiplyScalar(Math.max(1.13,(idx==4?1.32:idx==3?1.25:.98)/camera.aspect)).add(target)
 moving=true
}
new ResizeObserver(resize).observe(view)
function spin(v){controls.autoRotate=v;$('spin').classList.toggle('on',v)}
controls.addEventListener('start',()=>{moving=false;spin(false)})
$('spin').onclick=()=>spin(!controls.autoRotate)
$('reset').onclick=()=>{spin(false);resize()}
$('tagsBtn').onclick=()=>{show=!show;$('tagsBtn').classList.toggle('on',show);markers()}
$('photo').onclick=()=>{const a=document.createElement('a');a.download='DropBox-'+idx+'.png';a.href=renderer.domElement.toDataURL();a.click()}
$('notes').onclick=()=>$('notes').parentElement.nextElementSibling.showModal()
$('close').onclick=()=>document.querySelector('dialog').close()
function go(n){
 idx=n;spin(false);show=n===4;$('tagsBtn').classList.toggle('on',show);action=n>0?1:0;amount=1
 const [name,title,copy,items]=parts[n]
 $('tabs').innerHTML=parts.map(([t],i)=>'<button class="'+(i===idx?'on':'')+'" onclick="go('+i+')">'+t+'</button>').join('')
 $('text').innerHTML='<h1>'+title+'</h1><p>'+copy+'</p>'+items.map(([t,b])=>'<section><b>'+t+'</b>'+b+'</section>').join('')
 $('step').innerHTML='<button onclick="go('+(n+4)%5+')">← Назад</button>0'+(n+1)+' / 05<button onclick="go('+(n+1)%5+')">Далее →</button>'
 $('actions').innerHTML=n===4?'<label>Разнос узлов<input style="width:60%" type="range" value="100" oninput="amount=this.value/100"></label>':n?'<button class="cta" id="act"></button>':''
 if(n&&n!=4){
 function text(){$('act').textContent=(action?['','Втянуть ленту','Закрыть люк','Вернуть тележку']:['','Выдать пакет','Открыть люк','Выкатить тележку'])[n]}
 text();$('act').onclick=()=>{action=1-action;text()}
 }
 resize()
}
let service=0,spread=0,pull=0,open=0,side=0
function animate(){
 requestAnimationFrame(animate)
 const ease=(a,b)=>Math.abs(a-b)<.001?b:a+(b-a)*.09
 spread=ease(spread,idx==4?amount:0);pull=ease(pull,idx==1?action:0);open=ease(open,idx==2?action:0);side=ease(side,idx==1?1:0)
 service=ease(service,idx==3?action:0)
 skin.visible=side<.5;skin.position.x=spread*930
 roof.position.y=spread*620;filter.position.y=spread*305
 face.position.z=spread*1190;gate.position.z=spread*565;cass.position.x=spread*460
 door.rotation.y=-Math.min(1,service*2.7)*1.84
 cart.position.z=spread*745+Math.max(0,service-.42)*1320
 hatch.rotation.x=-open*1.34
 tab.scale.y=1+pull*2;tab.position.y=812-87*pull;tab.position.x=476+11*pull;roll.rotation.z=pull*2.3
 if(moving){camera.position.lerp(goal,.105);controls.target.lerp(target,.105);if(camera.position.distanceTo(goal)<1)moving=false}
 controls.update();renderer.render(scene,camera);markers()
}
$('glb').onclick=()=>{
 const root=body.clone()
 root.scale.setScalar(.001)
 new T.GLTFExporter().parse(root,data=>{
 const url=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'}))
 const a=document.createElement('a');a.href=url;a.download='DropBox.glb';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
 },err=>alert(err.message),{binary:true})
}
const params=[['n','Оплат за месяц',150,0,600,1],['save','Экономия пути, мин',4,0,8,.5],['cap','Ёмкость, л',120,40,150,5],['lit','Объём пакета, л',20,5,30,1],['kg','Масса пакета, кг',3,1,5,.5],['load','Предел загрузки, кг',30,5,60,5],['fee','Доплата за визит, ₽',0,0,300,5],['price','Цена услуги, ₽',150,50,350,5],['capital','Установка, ₽',30000,5000,200000,1000],['fixed','Сервис в месяц, ₽',3000,0,15000,100],['empty','Выгрузка за пакет, ₽',10,0,60,1]]
function calc(){
 const vals={}
 for(let [k] of params){vals[k]=+$(k).value;$(k+'Out').textContent=fmt(vals[k])}
 const {n,save,cap,lit,kg,load,fee,price,capital,fixed,empty}=vals
 if(fromMap)$('save').min=Math.min(0,-fromMap.scanTime)
 const volume=Math.floor(.8*cap/lit+1e-8),mass=Math.floor(load/kg),batch=Math.min(volume,mass),visits=Math.ceil(n/batch)
 const c=fromMap||{minute:10,life:24,scanTime:1,pay:30,bag:10,hygiene:10,coord:1500}
 const cash=n*(save*c.minute-empty)-fixed-fee*visits,delta=cash-capital/c.life
 const direct=n*(price/1.22-price*.027-c.pay-c.bag-c.hygiene-(c.scanTime+save)*c.minute)-c.coord
 const maxFee=(cash+fee*visits-capital/c.life)/visits
 $('result').innerHTML='<div>Выгода против бака · ₽/мес.</div><b>'+fmt(delta)+' ₽</b><div>Итог станции '+fmt(direct+delta)+' ₽　 /　Бак '+fmt(direct)+' ₽</div><div>До '+batch+' пак. за цикл · '+visits+' выгрузок/мес.</div><div>Лимит по '+(mass<volume?'массе':mass===volume?'массе и объёму':'объёму')+' · заполнение до 80%</div><div>Возврат вложений '+(cash>0?'за '+fmt(capital/cash)+' мес.':'не достигается')+'</div><div>'+(!n?'Нет оплаченных выносов.':maxFee>0?'При доплате от '+Math.ceil(maxFee)+' ₽ за визит преимущество исчезает.':'Даже без доплаты станция не выигрывает.')+'</div>'
}
function fmt(v){return v.toLocaleString('ru',{maximumFractionDigits:1})}
const fromMap=window.routeData
let saved=fromMap?{n:fromMap.n,save:fromMap.save,price:fromMap.price,capital:fromMap.capex,fixed:fromMap.service,empty:fromMap.empty}:{}
$('finance').onclick=()=>{
 money=!money;document.body.classList.toggle('money',money);$('finance').textContent=money?'К конструкции ↩':'Экономика точки ↗'
 if(!money){for(let [k] of params)saved[k]=+$(k).value;go(0);return}
 go(0);$('text').innerHTML='<h1>Сколько стоит выгрузка?</h1><small>Сценарий с QR. Станция занимает 1 мин, время стоит 10 ₽/мин. Горизонт 24 месяца.</small>'
 if(fromMap){
  $('text').querySelector('small').textContent=fromMap.address+' · '+fmt(fromMap.scanTime)+' мин у станции с обходом · '+fmt(fromMap.minute)+' ₽/мин · '+fromMap.life+' мес. Оплаты округлены, прочие расходы с карты.'
  document.querySelector('dialog p:last-child').textContent='Расходы на координацию, пакет, доплату и гигиену, время станции, цена минуты и срок службы взяты с карты. Доплата за визит учитывается сверх обслуживания. График уборки может увеличить число выгрузок.'
  for(let a of params)if(['n','save'].includes(a[0])){a[2]=fromMap[a[0]];a[3]=Math.min(a[3],Math.floor(a[2]));a[4]=Math.max(a[4],Math.ceil(a[2]));if(a[0]=='save')a[5]='any'}
 }
 $('actions').innerHTML=params.map(([k,t,v,lo,hi,step])=>'<label>'+t+'<input id="'+k+'" type="range" min="'+lo+'" max="'+hi+'" step="'+step+'" value="'+(saved[k]??v)+'"><output id="'+k+'Out"></output></label>').join('')+'<div class="panel" id="result"></div><button id="restart">Сбросить параметры</button>'
 $('actions').oninput=()=>{if(money)calc()};$('restart').onclick=()=>{for(const [k,t,v] of params)$(k).value=fromMap?({capital:fromMap.capex,fixed:fromMap.service,price:fromMap.price,empty:fromMap.empty}[k]??v):v;calc()};calc()
}
go(0);camera.position.copy(goal);controls.target.copy(target);animate()
if(fromMap)$('finance').click()
