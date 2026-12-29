"""Full-turn clearance check by sampling axial sections of the mesh pair.

For each section, a triangle intersects the plane in a line or a point.
Project that line to the interval of radii it occupies. The union over all
faces is the surface swept by rotation. No interval overlap at any section
means no crossed surfaces there, for any phase of the drive.
"""
import numpy as np
from scipy.ndimage import label,find_objects
from audit import read

def section(name,i,zs,rs,step):
    p,_,_,f=read(name)
    if i==0:
        p=(p-[54,0,7])[:,[1,0,2]]
    else: p=p-[0,0,7]
    tri=p[f]
    tri=tri[np.arange(len(tri))[:,None],np.argsort(tri[:,:,0],axis=1)]
    # The two portions of the sorted triangle share the long edge. A fully
    # perpendicular cap is represented by its incident sidewalls at this
    # resolution, so the sweep is a sampled diagnostic, not a solid proof.
    def half(a,b,s,t):
        i0=np.searchsorted(zs,a[:,0])
        i1=np.searchsorted(zs,b[:,0])
        counts=i1-i0
        ii=np.repeat(np.arange(len(counts)),counts)
        k=np.arange(len(ii))+np.repeat(i0-np.r_[0,np.cumsum(counts[:-1])],counts)
        def interp(x,y):
            x,y=x[ii],y[ii]
            return x[:,1:] + (y[:,1:]-x[:,1:])*((zs[k]-x[:,0])/(y[:,0]-x[:,0]))[:,None]
        l,r=interp(a,b),interp(s,t)
        delta=r-l
        u=np.clip(-(delta*l).sum(1)/np.maximum(1.e-15,(delta*delta).sum(1)),0,1)
        near=np.linalg.norm(l+delta*u[:,None],axis=1)
        far=np.maximum(np.linalg.norm(l,axis=1),np.linalg.norm(r,axis=1))
        # Mark any pair closer than approximately one radial sampling cell.
        j0=np.floor(near/step).astype(int)
        j1=np.floor(far/step).astype(int)+1
        keep=(j0<len(rs))&(j1>0)
        columns=np.zeros((len(zs),len(rs)+1),dtype=np.int32)
        np.add.at(columns,(k[keep],np.maximum(j0[keep],0)),1)
        np.add.at(columns,(k[keep],np.minimum(j1[keep],len(rs))),-1)
        return np.cumsum(columns[:,:-1],axis=1,dtype=np.int32)>0
    a,b,c=tri.transpose(1,0,2)
    return half(a,b,a,c)|half(b,c,a,c)

def intersections(i,step=.035):
    lo,hi=[(-11.,11.),(57.,59.),(10.,28.),(34.,59.)][i]
    zs=np.arange(lo+step*.41,hi,step)
    rs=np.arange(0.,20.,step)
    a,b=[section(f"tool{i}{name}",i,zs,rs,step) for name in ("","spin")]
    regions,count=label(a&b,structure=np.ones((3,3)))
    boxes=[]
    for item in find_objects(regions):
        z,r=item
        boxes.append((int((a&b)[item].sum()),round(float(zs[z.start]),3),round(float(zs[z.stop-1]),3),
                      round(float(rs[r.start]),3),round(float(rs[r.stop-1]),3)))
    return sorted(boxes,reverse=True)

if __name__=="__main__":
    for i in range(4):
        q=intersections(i)
        print(f"Tool {i}   {len(q)} contact regions    (cells, start, end, near, far)")
        for item in q[:14]: print("   ",item)
