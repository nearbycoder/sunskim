"""Full-turn clearance for the exported tool halves.

A rotating point retains its axial coordinate and its distance from the axis.
Each triangle is contained in a rectangle in that two-dimensional space.
Cover those rectangles with closed cells, including end caps. Empty overlap
is conservative for all phases. A flagged cell needs a closer inspection
because the rectangular bounds can include empty space near a taper.
"""
import numpy as np
from scipy.ndimage import label,find_objects
from audit import read
from kit import TOOLS


def bounds(name,i,web=False,data=None):
    p,_,_,f=read(name,None if data is None else data[name])
    if web:
        p=np.rint(p*16.)/16.
    axis=TOOLS[i]["axis"]
    p=p-TOOLS[i]["pivot"]
    if axis=="+Y":
        p=p[:,[1,0,2]]
    elif axis!="+X":
        raise ValueError(f"Unhandled drive axis {axis}")
    tri=p[f]
    a=tri[:,:,1:]
    b=np.roll(a,-1,axis=1)
    d=b-a
    t=np.clip(-(d*a).sum(2)/np.maximum(1.e-16,(d*d).sum(2)),0,1)
    closest=np.linalg.norm(a+t[:,:,None]*d,axis=2).min(1)
    # The nearest projected point may be in the interior of the triangle.
    # A degenerate projection has no interior, but may include the origin
    # on an edge, already handled above.
    sign=a[:,:,0]*b[:,:,1]-a[:,:,1]*b[:,:,0]
    inside=((sign>=-1.e-10).all(1)|(sign<=1.e-10).all(1)) & (np.abs(sign.sum(1))>1.e-10)
    closest[inside]=0.
    farthest=np.linalg.norm(a,axis=2).max(1)
    return np.column_stack((tri[:,:,0].min(1),closest,tri[:,:,0].max(1),farthest))


def section(rects,lo,hi,step,margin):
    """Rasterise conservative intervals via four-corner difference updates."""
    start=np.floor((rects[:,:2]-lo-margin)/step).astype(int)
    stop=np.floor((rects[:,2:]-lo+margin)/step).astype(int)+1
    size=np.ceil((hi-lo)/step).astype(int)+1
    grid=np.zeros(tuple(size+1),np.int32)
    i0,j0=np.clip(start,0,size).T
    i1,j1=np.clip(stop,0,size).T
    for x,y,amount in [(i0,j0,1),(i1,j1,1),(i0,j1,-1),(i1,j0,-1)]:
        np.add.at(grid,(x,y),amount)
    grid.cumsum(0,out=grid)
    grid.cumsum(1,out=grid)
    return grid[:-1,:-1]>0


def intersections(i,step=.0125,web=False,margin=.0,data=None):
    fixed,drive=[bounds(f"tool{i}{suffix}",i,web,data) for suffix in ("","spin")]
    # Limit the grid to the rotor's projection, including the requested gap.
    lo=drive[:,:2].min(0)-margin-2*step
    hi=drive[:,2:].max(0)+margin+2*step
    overlap=section(fixed,lo,hi,step,margin)&section(drive,lo,hi,step,0.)
    if not overlap.any():
        return []
    regions,_=label(overlap,structure=np.ones((3,3)))
    boxes=[]
    for item in find_objects(regions):
        z,r=item
        boxes.append((int(overlap[item].sum()),round(float(lo[0]+step*z.start),3),
                      round(float(lo[0]+step*z.stop),3),round(float(lo[1]+step*r.start),3),
                      round(float(lo[1]+step*r.stop),3)))
    return sorted(boxes,reverse=True)


if __name__=="__main__":
    for t in TOOLS:
        i=t["index"]
        contacts=intersections(i)
        print(f"Tool {i}   {len(contacts)} regions    (cells, start, end, near, far)")
        for item in contacts[:14]:
            print("   ",item)
