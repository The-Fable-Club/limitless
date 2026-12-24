import json,sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.boundsPen import BoundsPen
f=instancer.instantiateVariableFont(TTFont(sys.argv[1]),{"wght":800})
gs=f.getGlyphSet(); cm=f.getBestCmap(); cap=f['OS/2'].sCapHeight
out={}
N=4
for ch in "LIMTES0123456789:APB":
    g=cm[ord(ch)]; p=DecomposingRecordingPen(gs); gs[g].draw(p)
    bp=BoundsPen(gs); gs[g].draw(bp); x0,y0,x1,y1=bp.bounds
    cs=[];cur=None
    for op,a in p.value:
        if op=='moveTo': cur=[a[0]]; cs.append(cur)
        elif op=='lineTo': cur.append(a[0])
        elif op=='qCurveTo':
            pts=[cur[-1]]+list(a)
            on=pts[0]
            for i in range(1,len(pts)-1):
                c=pts[i]; e=pts[i+1] if i==len(pts)-2 else ((pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2)
                for k in range(1,N+1):
                    t=k/N; cur.append(((1-t)**2*on[0]+2*t*(1-t)*c[0]+t*t*e[0],(1-t)**2*on[1]+2*t*(1-t)*c[1]+t*t*e[1]))
                on=e
        elif op=='curveTo': raise SystemExit('cubic')
    r=[]
    for c in cs:
        d=[c[0]]
        for q in c[1:]:
            if abs(q[0]-d[-1][0])+abs(q[1]-d[-1][1])>.6: d.append(q)
        if abs(d[0][0]-d[-1][0])+abs(d[0][1]-d[-1][1])<.6: d.pop()
        # drop collinear
        k=[]
        n=len(d)
        for i in range(n):
            a,b,cc=d[i-1],d[i],d[(i+1)%n]
            cr=abs((b[0]-a[0])*(cc[1]-b[1])-(b[1]-a[1])*(cc[0]-b[0]))
            if cr>1.0: k.append(b)
        r.append([[round((x-x0)/cap,4),round(y/cap,4)] for x,y in k])
    out[ch]={"w":round((x1-x0)/cap,4),"l":round(x0/cap,4),"a":round(gs[g].width/cap,4),"y0":round(y0/cap,4),"y1":round(y1/cap,4),"c":r}
    print(ch,out[ch]["w"],[len(c) for c in r],file=sys.stderr)
json.dump(out,open('glyphs.json','w'))
