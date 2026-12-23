#!/usr/bin/env python3
"""خلفية الموقع: مخطط مدينة من الأعلى (ساحل، محور، أحياء، مزارع، جبال) يُرسم مرة واحدة ويُحفظ صورتين نهاراً وليلاً.
الاستخدام: python3 scripts/ground-plan.py  (يحتاج shapely و cairocffi و Pillow)"""
import math, random, os
import cairocffi as cairo
from shapely.geometry import Polygon, LineString, Point, box
from shapely.affinity import rotate, translate
from shapely.ops import unary_union
from PIL import Image
W, H = 1800, 6400
OUT = os.path.join(os.path.dirname(__file__), "..", "media", "ground")
os.makedirs(OUT, exist_ok=True)
rnd = random.Random(7)
def curve(pts, n=40):
    out = []
    P = [pts[0]] + pts + [pts[-1]]
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i-1:i+3]
        for k in range(n):
            t = k / n; t2, t3 = t*t, t*t*t
            out.append(tuple(.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3) for j in (0, 1)))
    out.append(pts[-1]); return out
coast = curve([(250,-60),(330,300),(210,640),(300,980),(420,1240),(330,1560),(250,1900),(350,2300),(300,2700),(180,3100),(260,3500),(200,3900),(60,4300),(-80,4700)])
sea = Polygon([(-300,-60)] + coast + [(-300,4700)]).buffer(0)
creek = LineString(curve([(300,1010),(520,1060),(640,1220),(780,1300),(860,1480),(1010,1560)])).buffer(1)
creek = unary_union([LineString(curve([(300,1010),(520,1060),(640,1220)])).buffer(74), LineString(curve([(520,1060),(640,1220),(780,1300)])).buffer(54), LineString(curve([(640,1220),(780,1300),(860,1480),(1010,1560)])).buffer(30)]).buffer(24).buffer(-24)
isl = unary_union([Point(90,1750).buffer(46), Point(130,1790).buffer(34), Point(70,2480).buffer(30)]).buffer(8)
water = unary_union([sea, creek]).difference(isl).buffer(0)
ave = LineString(curve([(760,-60),(820,420),(1000,900),(1180,1300),(1120,1800),(900,2250),(860,2700),(1040,3200),(1150,3700),(980,4200),(900,4700),(1010,5200),(1200,5700),(1100,6460)]))
cross = [LineString(curve([(330,560),(840,500),(1350,640),(1860,520)])), LineString(curve([(360,2360),(900,2260),(1400,2420),(1860,2300)])), LineString(curve([(230,3480),(1110,3440),(1500,3300),(1860,3420)])), LineString(curve([(1130,1500),(1500,1420),(1860,1560)])), LineString(curve([(60,4420),(960,4300),(1400,4460),(1860,4340)]))]
ra = [ave.intersection(c).centroid for c in cross]
roads = unary_union([ave.buffer(21)] + [c.buffer(12) for c in cross] + [p.buffer(66) for p in ra])
ra_in = [p.buffer(40) for p in ra]
parks = [Polygon(curve([(1330,700),(1560,690),(1640,860),(1500,1010),(1330,940),(1330,700)])), Polygon(curve([(520,1700),(720,1640),(860,1820),(740,2030),(540,1960),(520,1700)])), Polygon(curve([(1280,2700),(1520,2640),(1640,2820),(1500,3020),(1300,2960),(1280,2700)])), Polygon(curve([(420,3080),(640,3000),(760,3150),(600,3290),(420,3230),(420,3080)]))]
parkU = unary_union(parks)
city = box(-20,-40,W+20,4560).difference(water.buffer(26)).difference(roads.buffer(7)).difference(parkU.buffer(12))
bands = [(-60,620,-8,118,74),(620,1500,16,126,72),(1500,2330,-14,112,80),(2330,3380,7,130,76),(3380,4380,-10,150,92)]
blocks, blds = [], []
for y0, y1, ang, bw, bh in bands:
    zone = city.intersection(box(-20,y0,W+20,y1)); cx, cy = W/2, (y0+y1)/2
    for i in range(-14, 15):
        for j in range(-11, 12):
            x, y = cx + i*(bw+13), cy + j*(bh+11)
            q = rotate(box(x,y,x+bw,y+bh), ang, origin=(cx,cy)).intersection(zone)
            if q.is_empty: continue
            for g in (q.geoms if hasattr(q,'geoms') else [q]):
                if g.geom_type != 'Polygon' or g.area < 900: continue
                g = g.buffer(-3).buffer(3)
                if g.is_empty or g.geom_type != 'Polygon': continue
                blocks.append(g)
                thin = max(0, (y-3300)/1300)
                if rnd.random() < .06: parks.append(g.buffer(-3)); continue
                n = max(2, round(bw/27)); m = 2; pw, ph = bw/n, bh/m
                inner = g.buffer(-1)
                for a in range(n):
                    for b in range(m):
                        if rnd.random() < .08 + thin*.75: continue
                        px, py = x+a*pw+rnd.uniform(2,4), y+b*ph+rnd.uniform(2,5); w, h = pw-rnd.uniform(5,9), ph-rnd.uniform(6,13)
                        s = box(px,py,px+w,py+h); k = rnd.random()
                        if k < .28: s = s.difference(box(px+w*.52,py+h*.5,px+w+1,py+h+1))
                        elif k < .38: s = s.difference(box(px+w*.32,py+h*.32,px+w*.68,py+h*.68))
                        s = rotate(s, ang, origin=(cx,cy))
                        if inner.contains(s): blds.append((s, rnd.choice([3,4,5,6,9])))
farms = []
for _ in range(900):
    r = rnd.choice([34,46,58,72]); p = Point(rnd.uniform(40,W-40), rnd.uniform(4520,5560)); c = p.buffer(r, 40)
    if c.distance(roads) < 12 or any(c.distance(f[0]) < 9 for f in farms) or c.distance(water) < 20: continue
    farms.append((c, rnd.uniform(0,math.tau), rnd.uniform(.9,5.4), rnd.random()))
    if len(farms) > 58: break
def terrain(x, y):
    k = max(0, (y-5100)/1000)
    return k*(math.sin(x*.0062+1.2)+math.sin(y*.0071+x*.002)+.6*math.sin(x*.013-y*.011)+.35*math.sin(x*.027+y*.019)+1.2)
def contours():
    st = 14; nx, ny = W//st+2, (H-5000)//st+2
    g = [[terrain(i*st, 5000+j*st) for i in range(nx)] for j in range(ny)]; segs = []
    for lv in [l*.22 for l in range(1,26)]:
        for j in range(ny-1):
            for i in range(nx-1):
                c = [(i,j),(i+1,j),(i+1,j+1),(i,j+1)]; v = [g[b][a]-lv for a,b in c]; pts = []
                for e in range(4):
                    a, b = v[e], v[(e+1)%4]
                    if (a<0) != (b<0):
                        t = a/(a-b); p, q = c[e], c[(e+1)%4]; pts.append(((p[0]+t*(q[0]-p[0]))*st, 5000+(p[1]+t*(q[1]-p[1]))*st))
                if len(pts) >= 2: segs.append((pts[0], pts[1], round(lv/.22) % 5 == 0))
    return segs
CT = contours()
trees = []
for p in parks:
    if p.is_empty: continue
    x0,y0,x1,y1 = p.bounds; n = int(p.area/420)
    for _ in range(n):
        q = Point(rnd.uniform(x0,x1), rnd.uniform(y0,y1)); r = rnd.uniform(4,8.5)
        if p.buffer(-r).contains(q): trees.append((q.x,q.y,r))
for d in range(0, int(ave.length), 30):
    if any(ave.interpolate(d).distance(p) < 74 for p in ra) or ave.interpolate(d).y > 4500: continue
    a, b = ave.interpolate(d), ave.interpolate(d+1); dx, dy = b.x-a.x, b.y-a.y
    trees.append((a.x-dy*0, a.y+dx*0, 4.4))
PAL = {
 "day": dict(bg="#EDF3F1", block="#F4F8F6", road="#E2EBE8", bld="#FFFFFF", sh=(3/255,75/255,87/255,.115), edge=(3/255,75/255,87/255,.07), water="#D3E6E2", wl="#C4DCD7", park="#DFECE1", tree="#CADFCF", farm=["#DDEADC","#E8EBD6","#E3EDE6"], ct=(3/255,75/255,87/255,.13), sand="#F3EFE2"),
 "night": dict(bg="#04222A", block="#07282F", road="#0A3039", bld="#0D3640", sh=(0,0,0,.34), edge=(190/255,232/255,226/255,.05), water="#031A21", wl="#0A3440", park="#08302F", tree="#0D403B", farm=["#0A3230","#10352E","#093036"], ct=(190/255,232/255,226/255,.12), sand="#0A2E35"),
}
def hexc(h): return tuple(int(h[i:i+2],16)/255 for i in (1,3,5))
def render(name, C):
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H); c = cairo.Context(s)
    def col(v): c.set_source_rgba(*v) if isinstance(v, tuple) else c.set_source_rgb(*hexc(v))
    def path(g):
        for p in (g.geoms if hasattr(g,'geoms') else [g]):
            if p.geom_type != 'Polygon': continue
            for ring in [p.exterior, *p.interiors]:
                xy = list(ring.coords); c.move_to(*xy[0][:2]); [c.line_to(*q[:2]) for q in xy[1:]]; c.close_path()
    c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
    def fill(g, v): path(g); col(v); c.fill()
    col(C["bg"]); c.paint()
    fill(water.buffer(20), C["sand"]); fill(water, C["water"])
    c.set_line_width(1.6)
    for k in range(1,7):
        path(water.buffer(-k*k*2.6-7)); c.set_source_rgba(*hexc(C["wl"]), 1-k*.13); c.stroke()
    fill(roads, C["road"])
    for b in blocks: fill(b, C["block"])
    for p in parks: fill(p, C["park"])
    for r in ra_in: fill(r, C["park"]); path(r.buffer(-14)); col(C["tree"]); c.fill()
    for f, a0, sp, k in farms:
        fill(f, C["farm"][0 if k<.45 else 1 if k<.75 else 2]); r = math.sqrt(f.area/math.pi); q = f.centroid
        c.move_to(q.x,q.y); c.arc(q.x,q.y,r,a0,a0+sp); c.close_path(); c.set_source_rgba(*hexc(C["tree"]), .55); c.fill()
        c.set_line_width(1)
        for z in (.33,.66): c.arc(q.x,q.y,r*z,0,math.tau); col(C["edge"]); c.stroke()
    c.set_line_width(1.1)
    for p, q, big in CT:
        c.move_to(*p); c.line_to(*q); r,g,b,a = C["ct"]; c.set_source_rgba(r,g,b,a*(1.7 if big else 1)); c.stroke()
    for x,y,r in trees: c.arc(x+2,y+2.4,r,0,math.tau); col(C["sh"]); c.fill()
    for x,y,r in trees: c.arc(x,y,r,0,math.tau); col(C["tree"]); c.fill()
    for b, h in blds: fill(translate(b, h*.75, h*.9).union(translate(b, h*.4, h*.45)), C["sh"])
    for b, h in blds: fill(b, C["bld"]); path(b); col(C["edge"]); c.set_line_width(.8); c.stroke()
    im = Image.frombuffer("RGB",(W,H),bytes(s.get_data()),"raw","BGRX",0,1)
    im.save(f"{OUT}/plan-{name}.webp", quality=62, method=6); im.resize((900,H//2),Image.LANCZOS).save(f"{OUT}/plan-{name}-m.webp", quality=60, method=6); return im
for n, C in PAL.items(): render(n, C)
print(len(blocks), "blocks", len(blds), "buildings", len(farms), "farms")
