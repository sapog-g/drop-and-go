const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
function shortest(g,start){
 const d=g.nodes.map(()=>Infinity),prev=[],q=[[0,start]]
 d[start]=0
 while(q.length){
  const [v,i]=q.pop()
  if(v>d[i])continue
  for(const j of g.links[i]){
   const w=v+dist(g.nodes[i],g.nodes[j])
   if(w<d[j]){
    d[j]=w;prev[j]=i
    let a=0,b=q.length
    while(a<b){const m=(a+b)>>1;if(q[m][0]>w)a=m+1;else b=m}
    q.splice(a,0,[w,j])
   }
  }
 }
 return {d,path(i){let p=[];while(i!=null){p.push(g.nodes[i]);i=prev[i]}return p.reverse()}}
}
function route(g,home,entry,exit,bin,box){
 const es=g.homes[home][1],e=es[entry],s=shortest(g,e[2])
 exit??=g.nodes.map((p,i)=>i).filter(i=>g.links[i].length>2).sort((a,b)=>Math.abs(s.d[a]-120)-Math.abs(s.d[b]-120))[0]
 const t=shortest(g,exit),base=s.d[exit]+e[3]
 const delta=(i,r=0)=>Math.max(0,s.d[i]+t.d[i]+2*r-s.d[exit])
 bin??=g.bins.map((p,i)=>i).sort((a,b)=>s.d[g.bins[a][2]]+g.bins[a][3]-s.d[g.bins[b][2]]-g.bins[b][3])[0]
 const b=g.bins[bin]
 const origins=es.map(a=>shortest(g,a[2]).d)
 const cost=i=>origins.reduce((sum,d)=>sum+d[i]+t.d[i]-d[exit],0)/es.length
 const possible=g.nodes.map((p,i)=>i).filter(i=>dist(e,g.nodes[i])<=100&&dist(e,g.nodes[i])>=12&&dist(g.nodes[exit],g.nodes[i])>=12&&g.links[i].length>1)
 const best=possible.sort((a,b)=>cost(a)-cost(b)||s.d[a]-s.d[b])[0]??e[2]
 box??=best
 return {fallback:!possible.length&&box===e[2],e,b,exit,bin,box,best,base,extra:delta(b[2],b[3]),alt:delta(box),mean:cost(box),direct:[e,...s.path(exit)],via:[e,...s.path(b[2]),b,...t.path(b[2]).reverse()],station:[e,...s.path(box),...t.path(box).reverse()]}
}
function model(p,r){
 const n=p.orders*30*p.show*p.buy/10000
 const fixed=p.service+p.capex/p.life
 const common=p.price/1.22-p.price*.027-p.pay-p.hygiene
 function line(title,meters,seconds,bag,station){
  const time=seconds/60+meters/(p.speed*60)
  const unit=common-p.minute*time-bag-(station?p.empty:0)
  const f=p.coord+(station?fixed:0)
  return {title,time,unit,f,value:n*unit-f,min:unit>0?Math.ceil(f/unit):Infinity}
 }
 const rows=[line('Свой пакет',r.extra,p.take,0,false),line('Пакет с QR',r.extra,p.take,p.bag,false),line('Drop Box',r.alt,p.scan,p.bag,true)]
 const gain=(rows[1].time-rows[2].time)*p.minute-p.empty,cash=n*gain-p.service
 return {n,rows,gain,payback:cash>0?p.capex/cash:Infinity,cross:gain>0?Math.floor(fixed/gain+1e-10)+1:Infinity}
}
function simulation(p,r){
 let seed=7919
 function draw(){seed=seed*16807%2147483647;return 1+(seed/2147483647*2-1)*p.spread/100}
 let a=[[],[],[]]
 for(let i=0;i<5000;i++){
  const m=model({...p,orders:p.orders*draw(),buy:Math.min(100,p.buy*draw()),minute:p.minute*draw()},r)
  m.rows.forEach((v,j)=>a[j].push(v.value))
 }
 return a.map(x=>x.sort((u,v)=>u-v))
}
if(typeof module!='undefined')module.exports={model,route,simulation}
