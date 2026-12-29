const $ = id => document.getElementById(id)
const fmt = x => x.toLocaleString('ru-RU',{maximumFractionDigits:1})
const pairs = Atlas.parse(snapshot.csv)
const {areas, fields} = snapshot
const state = {...Atlas.base}
const controls = [...$('legs').children]
let result

function project(points, width, height, margin) {
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
  for (const [x,y] of points) {
    left=Math.min(left,x);top=Math.min(top,y)
    right=Math.max(right,x);bottom=Math.max(bottom,y)
  }
  const scale=Math.min((width-2*margin)/(right-left||1),(height-2*margin)/(bottom-top||1))
  return ([x,y])=>[width/2+(x-(left+right)/2)*scale,height/2+(y-(top+bottom)/2)*scale]
}

function draw() {
  const canvas=$('city'), ctx=canvas.getContext('2d')
  const w=canvas.clientWidth,h=canvas.clientHeight
  canvas.width=w*2
  canvas.height=h*2
  ctx.scale(2,2)
  const inside = id => state.district<0 || state.district===id
  const outlines=areas.filter((_,i)=>inside(i)).flatMap(d=>d[1])
  const xy=project(outlines.flat(),w,h,10)
  ctx.strokeStyle='#b7cabe'
  ctx.fillStyle='#fbfcf6'
  for (const outline of outlines) {
    ctx.beginPath()
    outline.forEach((v,i)=>i?ctx.lineTo(...xy(v)):ctx.moveTo(...xy(v)))
    ctx.fill()
    ctx.stroke()
  }
  ctx.fillStyle='#7fa78a45'
  for (const p of pairs) {
    if (!inside(p.district)) continue
    const [x,y]=xy([p.x,p.y])
    ctx.fillRect(x-1,y-1,2,2)
  }
  ctx.fillStyle='#00744a'
  ctx.strokeStyle='#f0ffd7'
  for (const p of result.selected) {
    const [x,y]=xy([p.x,p.y])
    ctx.beginPath()
    ctx.arc(x,y,state.district<0?3:4,0,Math.PI*2)
    ctx.fill()
    ctx.stroke()
  }
}

function update() {
  state.orders=Number($('orders').value)
  state.correction=Number($('correction').value)
  state.district=Number($('district').value)
  controls.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===state.legs)))
  result=Atlas.evaluate(pairs,state)
  $('count').textContent=fmt(result.selected.length)
  $('of').textContent='из '+fmt(result.reviewed)
  $('summary').textContent='По пути — '+fmt(result.totals[0])+', в одну сторону — '+fmt(result.totals[1])+
    ', туда и обратно — '+fmt(result.totals[2])+'. Пары могут пересекаться.'
  $('quantity').textContent=state.orders
  $('bias').textContent=state.correction+' м'
  draw()
}
areas.forEach(([label],i)=>$('district').add(new Option(label,i)))
for (const id of ['district','orders','correction']) $(id).oninput=update
controls.forEach((el,i)=>el.onclick=()=>{state.legs=i;update()})
$('reset').onclick=()=>{
  Object.assign(state,Atlas.base)
  for(const key of ['orders','district','correction']) $(key).value=state[key]
  update()
}
window.addEventListener('resize',draw)
update()

function showField() {
  const f=fields[Number($('pair').value)],p=pairs[f.row]
  const gap=Atlas.check(p,f)
  $('where').textContent=areas[p.district][0]+' район'
  $('homes').textContent=f.addresses.join(' + ')
  const status={unknown:'Не установлено',same:'Совпало',different:'Разное'}
  const values=[
    ['Название УК или ТСЖ',status[f.management]],
    ['Входы на карте',f.entrances.join(' + ')],
    ['От станции до бака',p.walk+' м'],
    ['Запас пути',gap===null?'Нет оценки':fmt(Math.round(gap))+' м']
  ]
  $('rows').innerHTML=values.map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')
  $('advice').textContent=f.closer
    ? 'Уточнить доступ к другим бакам. На карте есть отметки, которые по прямой ближе минимум на 100 м, чем путь до выбранного бака.'
    : 'Найти площадку, закреплённую за домами. Засечь оба пути от одной двери до одного выхода из двора.'
  if (f.task) $('advice').textContent=f.task
  $('bin').href='https://www.openstreetmap.org/'+f.bin
  $('open').href='https://www.openstreetmap.org/#map=18/'+(60-p.y/111320)+'/'+(30+p.x/55800)
  const xy=project([[p.x,p.y],...f.checks.flatMap(r=>r[4])],540,252,22)
  const [x,y]=xy([p.x,p.y])
  let lines='',markers=''
  f.checks.forEach(([home,,,,path],i)=>{
    const [cx,cy]=xy(path[0]),color=home?'#5948a2':'#006847'
    lines+='<polyline fill="none" stroke="'+color+'" stroke-width="3" points="'+path.map(xy).join(' ')+'"/>'
    markers+='<circle fill="'+color+'" cx="'+cx+'" cy="'+cy+'" r="11"/><text fill="white" text-anchor="middle" x="'+cx+'" y="'+(cy+4)+'" font-size="12">'+(i+1)+'</text>'
  })
  $('scheme').innerHTML=lines ? lines+markers+'<rect transform="translate('+x+' '+y+') rotate(45)" width="14" height="14" x="-7" y="-7" fill="#192d24"/>'
    : '<text x="20" y="130">Нет доступных путей от размеченных входов</text>'
  $('walks').innerHTML=f.checks.map(([home,id,box,bin],i)=>
    '<tr><td><a href="https://www.openstreetmap.org/node/'+id+'" target="_blank" rel="noopener">№ '+(i+1)+' ↗</a></td><td>'+(home+1)+'</td><td>'+box+' м</td><td>'+bin+' м</td></tr>').join('')
}
function filter() {
  $('pair').replaceChildren()
  fields.forEach((f,i)=>{
    const passed=f.management==='same' && Atlas.check(pairs[f.row],f)>0
    if ([f.rank>0,passed,true][$('filter').selectedIndex])
      $('pair').add(new Option(f.addresses.join(' + '),i))
  })
  showField()
}
$('filter').onchange=filter
$('pair').onchange=showField
filter()
