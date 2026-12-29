"""Compile the optional CPU inspection renderer and collect preview images."""
from pathlib import Path
import subprocess
import argparse
import os
from PIL import Image
from kit import QA, MEDIA, HERE, CACHE

CACHE.mkdir(exist_ok=True,parents=True)
BIN = CACHE / ("inspect.exe" if os.name=="nt" else "inspect")
SRC = HERE / "inspect.cpp"
CHARACTER = "body helmet armL armR legL legR"

def render(name, meshes, camera, aim, width, dim=(840,840), spp=4, floor=-1, scale=1., mode=0, save=True):
    if not BIN.exists() or BIN.stat().st_mtime<SRC.stat().st_mtime:
        subprocess.run(["g++","-std=c++17","-O2","-fopenmp",str(SRC),"-o",str(BIN)],check=True)
    buf=CACHE/(name+".raw")
    args=[BIN,buf,*dim,spp,width,*camera,*aim,floor,scale,mode]
    files=[MEDIA/(f+".skm") for f in meshes.split()] if isinstance(meshes,str) else meshes
    subprocess.run([str(arg) for arg in args]+[str(f) for f in files],check=True)
    result=Image.frombytes("RGB",dim,buf.read_bytes())
    buf.unlink()
    if save:
        QA.mkdir(exist_ok=True,parents=True)
        result.save(QA/(name+".png"))
    return result

if __name__=="__main__":
    arg=argparse.ArgumentParser()
    arg.add_argument("name")
    arg.add_argument("meshes")
    arg.add_argument("--camera",type=float,nargs=3,default=(280,-120,181))
    arg.add_argument("--aim",type=float,nargs=3,default=(0,0,134))
    arg.add_argument("--width",type=float,default=100.)
    arg.add_argument("--dim",type=int,nargs=2,default=(840,840))
    arg.add_argument("--spp",type=int,default=4)
    arg.add_argument("--floor",type=float,default=-1)
    arg.add_argument("--scale",type=float,default=1.)
    arg.add_argument("--mode",type=int,default=0)
    render(**vars(arg.parse_args()))
