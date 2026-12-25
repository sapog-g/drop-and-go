const $=s=>document.querySelector('#'+s),cv=document.querySelector('canvas'),ctx=cv.getContext('2d')
const inputs=[
 ['orders','Доставок в день',100,1,500,1,''],['show','Доля показов',40,0,100,1,'%'],['buy','Оплаты от показов',5,0,30,.5,'%'],['price','Цена выноса',150,50,350,5,'₽'],['minute','Минута курьера',10,0,30,1,'₽'],
 ['speed','Скорость ходьбы',1.25,.5,2,.05,'м/с'],['take','Операции у бака¹',90,0,360,5,'с'],['scan','Операции у станции¹',60,0,360,5,'с'],['pay','Доплата курьеру',30,0,150,5,'₽'],['hygiene','Гигиена и поддержка',10,0,60,1,'₽'],['bag','Пакет с QR',10,0,50,1,'₽'],['coord','Координация / мес.',1500,0,6000,100,'₽'],['empty','Выгрузка за пакет',10,0,60,1,'₽'],['capex','Установка',30000,5000,200000,1000,'₽'],['life','Срок',24,6,60,1,'мес.'],['service','Сервис / мес.',3000,0,12000,100,'₽']]
let overview=false,p,g,r,alt=false,mode='',cost=false,center,scale,w,h,drag
const num=(n,k=0)=>isFinite(n)?n.toLocaleString('ru',{maximumFractionDigits:k}):'—',rub=n=>num(n)+' ₽',sel=(id,list)=>$(id).replaceChildren(...list.map((t,i)=>new Option(t,i)))
function reset(){p=Object.fromEntries(inputs.map(x=>[x[0],x[2]]));p.spread=25;fields()}
function fields(){
 $('base').classList.toggle('on',!cost);$('settings').classList.toggle('on',cost)
 $('fields').innerHTML=inputs.slice(cost?5:0,cost?undefined:5).map(([id,t,v,min,max,step,u])=>'<label>'+t+'<input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+p[id]+'" id="'+id+'"><b>'+num(p[id],2)+' '+u+'</b></label>').join('')+(cost?'<small>¹ Включая передачу и гигиену</small>':'')
 for(const [id,t,v,min,max,step,u] of inputs)if($(id))$(id).oninput=e=>{p[id]=+e.target.value;e.target.nextSibling.textContent=num(p[id],2)+' '+u;update()}
}
function district(){
 g=districts[+$('district').value];sel('home',g.homes.map((x,i)=>x[0]+(g.homes.filter(y=>y[0]===x[0]).length>1?" · объект "+(i+1):"")))
 let ranked=g.homes.map(([a,es],i)=>[i,es.length>=3&&dist(es[0],[570,600])<420?route(g,i,0).extra:0])
 $('home').value=ranked.sort((a,b)=>Math.abs(a[1]-135)-Math.abs(b[1]-135))[0][0];home()
}
function home(){sel('entry',g.homes[$('home').value][1].map((e,i)=>'Вход '+(i+1)));calc()}
function calc(x,b,s){$('focus').selectedIndex=alt?2:1;r=route(g,+$('home').value,+$('entry').value,x,b,s);mode='';fit();update()}
function fit(){overview=false;
 let ps=alt?r.station:r.via;ps=ps.concat(r.direct)
 const range=i=>[Math.min(...ps.map(a=>a[i])),Math.max(...ps.map(a=>a[i]))]
 let [a,b]=range(0),[c,d]=range(1);center=[(a+b)/2,(c+d)/2]
 scale=Math.min(2.25,(cv.clientWidth-128)/(b-a||1),(cv.clientHeight-135)/(d-c||1));draw()
}
const project=([x,y])=>[(x-center[0])*scale+w/2,(y-center[1])*scale+h/2]
function draw(){
 w=cv.clientWidth;h=cv.clientHeight;let dpi=devicePixelRatio
 cv.width=w*dpi;cv.height=h*dpi;ctx.scale(dpi,dpi)
 ctx.lineJoin=ctx.lineCap='round'
 function path(ps,color,size=0){
  ctx.beginPath();for(let i=0;i<ps.length;i++){let [x,y]=project(ps[i]);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)}
  if(size){ctx.lineWidth=size;ctx.strokeStyle=color;ctx.stroke()}else{ctx.fillStyle=color;ctx.fill()}
 }
 for(let [t,a] of g.areas)path(a,['#d5e5c4','#d2d3cb','#b4dce6'][t])
 for(let [t,a] of g.roads)path(a,'#fffef9',Math.max(1,[1.6,4,10][t]*scale))
 ctx.textAlign='center';ctx.fillStyle='#777d72';ctx.font='11px G'
 if(scale>.95)for(let [x,n] of g.labels)ctx.fillText(n,...project(x))
 let used=new Set()
 for(let [t,a,name] of g.roads)if(name&&!used.has(name)&&scale>.65){
 for(let i=1;i<a.length;i++){
 let [x,y]=project(a[i]),[u,v]=project(a[i-1])
 if(x>40&&x<w-40&&y>20&&y<h-20&&Math.hypot(u-x,v-y)>ctx.measureText(name).width){
 ctx.save();ctx.translate((x+u)/2,(y+v)/2);ctx.rotate(Math.atan((v-y)/(u-x)));ctx.fillText(name,0,4);ctx.restore();used.add(name);break}
 }}
 for(let [,es] of g.homes)for(let e of es){ctx.fillStyle='#8c9c8b';ctx.beginPath();ctx.arc(...project(e),2.6,0,7);ctx.fill()}
 $('overview').classList.toggle('on',overview)
 if(overview){$('box').classList.remove('on');$('via').classList.remove('on');marks();return}
 let track=alt?r.station:r.via
 path(track,'white',10);path(track,'#007852',6);ctx.setLineDash([5,6]);path(r.direct,'#364c49',2);ctx.setLineDash([])
 function pin(pt,text,color,down=false){
 const [x,y]=project(pt);ctx.fillStyle=color;ctx.strokeStyle='white';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,6,0,7);ctx.fill();ctx.stroke()
 ctx.font='600 12px G';let width=ctx.measureText(text).width+18;let top=y+(down?10:-37)
 ctx.beginPath();ctx.roundRect(x-width/2,top,width,26,8);ctx.fill();ctx.fillStyle='white';ctx.fillText(text,x,top+17)
 }
 for(let b of g.bins)if(b!=r.b||alt){ctx.fillStyle='#cf7033';ctx.fillRect(...project(b).map(z=>z-4),8,8)}
 for(let v of g.shops)pin(v,'ВВ','#598338')
 pin(g.nodes[r.exit],'Финиш','#263d36',true);pin(alt?g.nodes[r.box]:r.b,alt?(r.fallback?'Нет точки':'Drop Box'):'Бак',alt?'#427852':'#bc5825',dist(project(r.e),project(alt?g.nodes[r.box]:r.b))<85);pin(r.e,'Вход','#007852')
 let m=[1,2,5,10,20,50,100,200,500].filter(x=>x*scale<96).pop()||1
 ctx.fillStyle='#283b32';ctx.fillRect(15,h-18,m*scale,2);ctx.fillText(m+' м',15+m*scale/2,h-23)
 let [x,y,k]=g.origin;$('osm').href='https://www.openstreetmap.org/#map=18/'+(y-r.e[1]/111320)+'/'+(x+r.e[0]/k)
 $('via').classList.toggle('on',!alt);$('box').classList.toggle('on',alt)
 document.querySelectorAll('[data-mode]').forEach(a=>a.classList.toggle('on',a.dataset.mode==mode))
 $('hint').textContent=mode?(mode=='bin'?'Нажмите рядом с оранжевой точкой бака.':'Нажмите на карту. Выберем ближайший узел пути.'):'Серые точки — входы, оранжевые — баки. Нажмите на вход, чтобы сменить маршрут.'
}
function update(){if(overview)draw();
 const m=model(p,r),j=$('focus').selectedIndex,line=m.rows[alt?2:1],extra=alt?r.alt:r.extra
 $('metrics').innerHTML=[['Обычный путь',num(r.base)+' м'],['С остановкой',num(r.base+extra)+' м'],['Отклонение','+'+num(extra)+' м'],['С операциями',num(line.time,2)+' мин']].map(([a,b])=>'<div>'+a+'<strong>'+b+'</strong></div>').join('')
 $('notice').textContent=(r.fallback?'Нет подходящего узла. Расчёт станции условно у входа. Укажите точку вручную. ':'')+'Привязка входа к сети '+r.e[3]+' м, бака '+r.b[3]+' м. Финиш условный. '+(alt?'Средний обход к станции по входам дома '+num(r.mean)+' м. ':'')+'Доступ и принадлежность площадки требуют проверки.'
 $('summary').innerHTML='<small>РАСЧЁТ ЗА МЕСЯЦ　 /　'+num(m.n,1)+' ОПЛАТ</small><table><tr><th>Вариант</th><th>Порог, шт.</th><th>Итог / маржа</th></tr>'+m.rows.map((v,i)=>'<tr class="'+(i===(alt?2:1)?'chosen':'')+'"><td>'+v.title+'</td><td>'+num(v.min)+'</td><td class="'+(v.value<0?'loss':'')+'">'+rub(v.value)+' · '+(m.n?num(v.value/(m.n*p.price)*100,1)+'%':'—')+'</td></tr>').join('')+'</table><div class="verdict"><b>'+(m.gain>0?'Drop Box выгоднее QR с '+num(m.cross)+' оплат в месяц':'Станция не даёт экономии на пакет')+'</b><br>'+(m.payback==Infinity?'При текущем спросе вложения не возвращаются.':'Возврат вложений за '+num(m.payback,1)+' мес.')+'</div>'
 if(r.fallback)document.querySelector('.verdict').textContent='Автоподбор не нашёл места. Цифры Drop Box у входа — только ориентир.'
 else if(m.rows[2].value<0&&m.payback!==Infinity)document.querySelector('.verdict').append(' При этом сама точка убыточна.')
 const v=m.rows[j],q=[1,3,5,7,10,15]
 $('heat').innerHTML='<h3>Чувствительность к спросу</h3><p>Результат, ₽/мес. По горизонтали — оплаты от показов.</p><table><tr><th>Доставок / день</th>'+q.map(a=>'<th>'+a+'%</th>').join('')+'</tr>'+[10,25,50,75,100,150].map(d=>'<tr><td>'+d+'</td>'+q.map(a=>{let y=30*d*p.show*a/10000*v.unit-v.f;return '<td style="background:rgba('+(y<0?'231,126,69':'44,162,100')+','+(.09+.45*Math.min(1,Math.abs(y)/8000))+')">'+rub(y).slice(0,-2)+'</td>'}).join('')+'</tr>').join('')+'</table>'
 let a=simulation(p,r)[j],bins=Array(32).fill(0)
 for(let y of a)bins[Math.min(31,Math.floor(32*(y-a[0])/(a[4999]-a[0]||1)))]++
 $('risk').innerHTML='<h3>Риск убытка</h3><strong>'+num(a.filter(x=>x<0).length/50,1)+'%</strong><span> из 5 000 сценариев</span><div class="hist">'+bins.map((x,i)=>'<i style="height:'+100*x/Math.max(...bins)+'%;background:'+((a[0]+(i+.5)*(a[4999]-a[0])/32)<0?'#df804e':'#16765a')+'"></i>').join('')+'</div><p>10-й процентиль '+rub(a[500])+'　·　90-й '+rub(a[4500])+'</p><p>Доставки, конверсия и цена минуты независимо меняются на ±25% равномерно. Это допущение, не прогноз спроса.</p>'
}
function toggle(v){alt=v;$('focus').selectedIndex=alt?2:1;mode='';fit();update()}
$('via').onclick=()=>toggle(false);$('box').onclick=()=>toggle(true)
$('fit').onclick=fit;$('optimal').onclick=()=>{alt=true;calc(r.exit,r.bin)}
for(let a of document.querySelectorAll('[data-mode]'))a.onclick=()=>{if(overview)fit();if(a.dataset.mode!='exit')alt=a.dataset.mode=='station';$('focus').selectedIndex=alt?2:1;mode=mode==a.dataset.mode?'':a.dataset.mode;draw();update()}
function zoom(f){scale=Math.max(.16,Math.min(10,scale*f));draw()}
$('plus').onclick=()=>zoom(1.4);$('minus').onclick=()=>zoom(.714)
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,...center]}
cv.onpointermove=e=>{if(!drag)return;center=[drag[2]+(drag[0]-e.clientX)/scale,drag[3]+(drag[1]-e.clientY)/scale];draw()}
cv.onpointercancel=()=>drag=null
cv.onpointerup=e=>{
 if(!drag)return
 const d=dist(drag,[e.clientX,e.clientY]);drag=null;if(d>5)return
 const pt=[e.offsetX,e.offsetY]
 if(overview){let i=g.samples.reduce((a,v,k)=>dist(project(v.e),pt)<dist(project(g.samples[a].e),pt)?k:a,0);if(dist(project(g.samples[i].e),pt)<14){alt=false;$('home').value=i;home()}return}
 if(!mode){
 for(let [i,[,es]] of g.homes.entries())for(let [j,a] of es.entries())if(dist(project(a),pt)<10){$('home').value=i;sel('entry',es.map((_,k)=>'Вход '+(k+1)));$('entry').value=j;calc();return}
 return}
 let list=mode=='bin'?g.bins:g.nodes
 let i=list.reduce((best,a,k)=>dist(project(a),pt)<dist(project(list[best]),pt)?k:best,0)
 if(dist(project(list[i]),pt)>50){$('hint').textContent='Слишком далеко от точки. Выберите ближе.';return}
 calc(mode=='exit'?i:r.exit,mode=='bin'?i:r.bin,mode=='exit'?undefined:mode=='station'?i:r.box)
}
$('report').onclick=()=>window.print();$('info').onclick=()=>{$('method').open=true;$('method').scrollIntoView()}
$('focus').onchange=update;$('district').onchange=district;$('home').onchange=home;$('entry').onchange=()=>calc()
$('base').onclick=()=>{cost=false;fields()};$('settings').onclick=()=>{cost=true;fields()};$('reset').onclick=()=>{reset();update()}
sel('district',districts.map(g=>g.name));reset();district();window.onresize=()=>{if(overview){overview=false;$('overview').click()}else fit()}

$('overview').onclick=()=>{
 if(overview){overview=false;fit();return}
 mode='';alt=false;$('focus').selectedIndex=1;update();overview=true
 g.samples??=g.homes.map((_,i)=>route(g,i,0))
 center=[570,545];scale=Math.min((cv.clientWidth-16)/1220,(cv.clientHeight-20)/1240);draw()
}
function marks(){
 g.samples.forEach((v,i)=>{
 const [x,y]=project(v.e),result=model(p,v).rows[1].value
 ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fillStyle=result<0?'#c95424':'#007452';ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=1;ctx.stroke()
 })
 $('hint').textContent=g.homes.length+' домов · первый вход, QR до бака. Зелёный — от нуля, рыжий — убыток при заданном спросе. Нажмите на дом.'
}
window.onbeforeprint=()=>{fit();
 const xy=pt=>(g.origin[1]-pt[1]/111320).toFixed(6)+', '+(g.origin[0]+pt[0]/g.origin[2]).toFixed(6)
 $('print').innerHTML='<h2>Параметры расчёта</h2><p></p>'+inputs.map(([id,t,v,min,max,step,u])=>t+' — '+num(p[id],2)+' '+u).join('<br>')+'<p>¹ Включая передачу и гигиену. Порог указан в оплатах за месяц. Сценарий без полевых замеров.</p>'
 $('print').querySelector('p').textContent=g.homes[$('home').value][0]+' • Вход '+xy(r.e)+' • Бак '+xy(r.b)+' • Финиш '+xy(g.nodes[r.exit])+' • Drop Box '+xy(g.nodes[r.box])+' • Обходы '+num(r.extra)+' и '+num(r.alt)+' м. Анализ риска — '+$('focus').selectedOptions[0].text
}
const viewer=document.createElement('dialog')
viewer.innerHTML='<button id="back">← Вернуться к карте</button><iframe title="Drop Box"></iframe>'
document.body.append(viewer)
$('back').onclick=()=>viewer.close()
viewer.onclose=()=>viewer.querySelector('iframe').srcdoc=''
$('inspect').onclick=()=>{
 const m=model(p,r),params={...p,n:Math.round(m.n),scanTime:m.rows[2].time,save:m.rows[1].time-m.rows[2].time,address:(r.fallback?'Условная точка у входа · ':'')+$('home').selectedOptions[0].text}
 const src='BOX_CONTENT'
 if(src.length<100){window.open('../box/index.html','_blank');return}
 viewer.showModal()
 const raw=new TextDecoder().decode(Uint8Array.from(atob(src),v=>v.charCodeAt(0)))
 viewer.querySelector('iframe').srcdoc=raw.replace('<script>',()=>'<script>window.routeData='+JSON.stringify(params).replaceAll('<','\\u003c')+';</script><script>')
}
