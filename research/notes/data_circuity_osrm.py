import json,math,random,time,urllib.request,statistics as S
random.seed(1)
# public city-centre coordinates only; random points, no dataset rows
C={'Bengaluru':(12.97,77.59),'Mumbai':(19.06,72.88),'Delhi':(28.62,77.21),'Hyderabad':(17.39,78.48),'Chennai':(13.07,80.25),'Pune':(18.52,73.86)}
def hav(a,b,c,d):
    p=math.radians
    return 2*6371*math.asin(math.sqrt(math.sin(p(c-a)/2)**2+math.cos(p(a))*math.cos(p(c))*math.sin(p(d-b)/2)**2))
def pt(c,R=8):
    r=R*math.sqrt(random.random());t=random.random()*2*math.pi
    return c[0]+r*math.cos(t)/111.2, c[1]+r*math.sin(t)/(111.2*math.cos(math.radians(c[0])))
out={}
for n,c in C.items():
    rows=[]
    while len(rows)<40:
        a,b=pt(c),pt(c); h=hav(*a,*b)
        if h<1: continue
        u=f"https://router.project-osrm.org/route/v1/driving/{a[1]:.5f},{a[0]:.5f};{b[1]:.5f},{b[0]:.5f}?overview=false"
        try:
            j=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'research-client'}),timeout=20))
        except Exception as e:
            print('err',e);time.sleep(3);continue
        time.sleep(1.1)
        if j.get('code')!='Ok': continue
        # drop pairs whose points snap far from a road (sea, lake, parkland)
        if max(w['distance'] for w in j['waypoints'])>250: continue
        rows.append((h,j['routes'][0]['distance']/1000,j['routes'][0]['duration']/60))
    r=sorted(x[1]/x[0] for x in rows)
    out[n]=rows
    print(n,'n',len(r),'median',round(S.median(r),2),'mean',round(S.mean(r),2),'p75',round(r[int(.75*len(r))],2),'p90',round(r[int(.9*len(r))],2),'agg',round(sum(x[1] for x in rows)/sum(x[0] for x in rows),2),'osrm kmh',round(60*sum(x[1] for x in rows)/sum(x[2] for x in rows),1),flush=True)
a=sorted(x[1]/x[0] for v in out.values() for x in v)
print('ALL n',len(a),'median',round(S.median(a),3),'mean',round(S.mean(a),3),'p75',round(a[int(.75*len(a))],2),'p90',round(a[int(.9*len(a))],2))
json.dump(out,open('osrm_pairs.json','w'))
