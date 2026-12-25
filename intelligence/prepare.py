"""Extract a compact local street graph from OSM XML. Usage: python3 prepare.py folder"""
import xml.etree.ElementTree as ET
import math,json,sys,pathlib,collections
out=[]
for file,name in [('north','Парнас'),('west','Приморский'),('center','Центральный')]:
 root=ET.parse(pathlib.Path(sys.argv[1])/file).getroot()
 b=root.find('bounds')
 x0=float(b.get('minlon'));y0=float(b.get('maxlat'))
 k=111320*math.cos(math.radians(y0))
 W=(float(b.get('maxlon'))-x0)*k;H=(y0-float(b.get('minlat')))*111320
 pos={e.get('id'):[round((float(e.get('lon'))-x0)*k,1),round((y0-float(e.get('lat')))*111320,1)] for e in root.findall('node')}
 tags={e.get('id'):{a.get('k'):a.get('v') for a in e.findall('tag')} for e in root.findall('node')}
 graph=collections.defaultdict(set)
 areas=[];roads=[];homes=[];bins=[];shops=[];labels=[]
 def inside(p):return 0<p[0]<W and 0<p[1]<H
 def mean(lst):return [round(sum(v)/len(v),1) for v in zip(*lst)]
 for e in root.findall('node')+root.findall('way'):
  t={a.get('k'):a.get('v') for a in e.findall('tag')}
  ids=[a.get('ref') for a in e.findall('nd')]
  ps=[pos[i] for i in ids] if ids else [pos[e.get('id')]]
  c=mean(ps)
  if inside(c):
   if t.get('amenity')=='waste_disposal':bins.append(c)
   if t.get('name')=='ВкусВилл' and t.get('shop'):shops.append(c)
  if not ids:continue
  if 'building' in t:
   areas.append([1,ps])
   n=t.get('addr:housenumber','')
   if n and inside(c):labels.append([c,n])
   if n and 'addr:street'in t and t['building'] in ('house','residential','apartments','yes'):
    ent=list(dict.fromkeys(i for i in ids if tags[i].get('entrance') in ('yes','main','staircase') and inside(pos[i])))
    if ent:homes.append([t['addr:street']+', '+n,[pos[i] for i in ent]])
  elif t.get('landuse') in ('grass','forest','recreation_ground') or t.get('leisure')=='park':areas.append([0,ps])
  elif t.get('natural')=='water':areas.append([2,ps])
  h=t.get('highway')
  if not h:continue
  typ=0 if h in ('steps','path','footway','pedestrian') else 1 if h in ('living_street','service') else 2
  roads.append([typ,ps,t.get('name','') if typ==2 else ''])
  if h not in ('steps','path','footway','pedestrian','living_street','service','residential','unclassified') or t.get('foot',t.get('access')) in ('private','no'):continue
  for i,j in zip(ids,ids[1:]):
   if i!=j and all(inside(pos[z]) and tags[z].get('access') not in ('private','no') for z in [i,j]):
    graph[i].add(j);graph[j].add(i)
 seen=set();best=[]
 for i in graph:
  if i in seen:continue
  q=[i];seen.add(i)
  for z in q:
   for j in sorted(graph[z]-seen):seen.add(j);q.append(j)
  if len(q)>len(best):best=q
 index={z:i for i,z in enumerate(best)}
 nodes=[pos[z] for z in best]
 def snap(p):
  d,i=min((math.dist(p,v),i) for i,v in enumerate(nodes))
  return [*p,i,round(d,1)]
 bins=[s for p in bins if (s:=snap(p))[3]<=35]
 homes=[[a,es] for a,ps in sorted(homes) if (es:=[s for p in ps if (s:=snap(p))[3]<=25])]
 print(file,len(nodes),len(homes),len(bins),shops,[(h,len(e)) for h,e in homes[:4]])
 out.append(dict(name=name,origin=[x0,y0,k],nodes=nodes,links=[sorted(index[j] for j in graph[z]) for z in best],areas=sorted(areas,key=lambda a:a[0]==1),roads=roads,homes=homes,bins=bins,shops=shops,labels=labels))
pathlib.Path('districts.js').write_text('const districts='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';')
