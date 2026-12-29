// Standalone offline inspection renderer. Reads the final little-endian SKM1
// files from disk, applies backface culling and traces soft shadows and AO.
// Build with g++ -std=c++17 -O2 -fopenmp inspect.cpp -o inspect
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdint>
#include <cstdlib>
#include <vector>
#include <limits>
#include <cstring>
#include <omp.h>
using namespace std;
using u32=uint32_t;
constexpr float PI=3.14159265f;
float sat(float x){return clamp(x,0.f,1.f);}
struct v3{
    float x=0,y=0,z=0;
    float operator[](int i)const{return i==0?x:i==1?y:z;}
    v3 operator-()const{return {-x,-y,-z};}
    v3 operator+(v3 a)const{return {x+a.x,y+a.y,z+a.z};}
    v3 operator-(v3 a)const{return {x-a.x,y-a.y,z-a.z};}
    v3 operator*(v3 a)const{return {x*a.x,y*a.y,z*a.z};}
    v3 operator*(float a)const{return {x*a,y*a,z*a};}
    v3 operator/(float a)const{return {x/a,y/a,z/a};}
    float dot(v3 a)const{return x*a.x+y*a.y+z*a.z;}
    float len2()const{return dot(*this);}
    v3 cross(v3 a)const{return {y*a.z-z*a.y,z*a.x-x*a.z,x*a.y-y*a.x};}
    v3 unit()const{return *this/sqrtf(max(1e-20f,len2()));}
};
const v3 X{1,0,0},Y{0,1,0},Z{0,0,1},white{1,1,1};
v3 lo(v3 a,v3 b){return {min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)};}
v3 hi(v3 a,v3 b){return {max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)};}
struct seed{
    u32 s;
    float operator()(){s^=s<<13;s^=s>>17;s^=s<<5;return (s>>8)/16777216.f;}
    v3 ball(){float x=(*this)()*2-1,a=(*this)()*PI*2,r=sqrtf(max(0.f,1-x*x));return {r*cosf(a),r*sinf(a),x};}
};
struct ray{
    v3 o,d,id;
    ray(v3 o,v3 d):o(o),d(d),id{1/(d.x+1e-22f),1/(d.y+1e-22f),1/(d.z+1e-22f)}{}
};
struct bounds{
    v3 a{1e8,1e8,1e8},b{-1e8,-1e8,-1e8};
    void add(v3 p){a=lo(p,a);b=hi(p,b);}
    bool hit(const ray& r,float maxdist)const{
        v3 t0=(a-r.o)*r.id,t1=(b-r.o)*r.id;
        v3 z=hi(t0,t1),w=lo(t0,t1);
        return max(max(0.f,w.x),max(w.y,w.z))<=min(min(maxdist,z.x),min(z.y,z.z));
    }
};
struct vertex{v3 p,n;unsigned char c[4];};
static_assert(sizeof(vertex)==28);
struct tri{ v3 a,e1,e2,c; u32 i,j,k; };
struct node{bounds box; int begin,end,left=-1,right=-1,axis=0;};
struct hit{float t=1e6,u=0,v=0;int id=-1;};
vector<vertex> verts;
vector<tri> tris;
vector<node> nodes;
void load(const char* path){
    FILE* f=fopen(path,"rb");if(!f){perror(path);exit(1);}
    u32 h[3];fread(h,4,3,f);if(h[0]!=0x314d4b53||h[2]%3)exit(2);
    int first=verts.size();verts.resize(first+h[1]);fread(&verts[first],28,h[1],f);
    vector<u32> idx(h[2]);fread(idx.data(),4,h[2],f);fclose(f);
    for(int k=0;k<h[2];k+=3){
        u32 a=idx[k]+first,b=idx[k+1]+first,c=idx[k+2]+first;
        v3 p=verts[a].p,q=verts[b].p,r=verts[c].p;
        tris.push_back({p,q-p,r-p,(p+q+r)/3,a,b,c});
    }
}
int build(int l,int r){
    int i=nodes.size();
    node n{};n.begin=l;n.end=r;bounds centers;
    for(int k=l;k<r;k++){auto& t=tris[k];n.box.add(t.a);n.box.add(t.a+t.e1);n.box.add(t.a+t.e2);centers.add(t.c);}
    nodes.push_back(n);
    if(r-l>5){
        v3 d=centers.b-centers.a;int a=d.x>d.y?0:1;if(d.z>d[a])a=2;
        int m=(l+r)/2;
        nth_element(tris.begin()+l,tris.begin()+m,tris.begin()+r,[a](tri& x,tri& y){return x.c[a]<y.c[a];});
        n.axis=a;n.left=build(l,m);n.right=build(m,r);nodes[i]=n;
    }return i;
}
template<bool any> bool trace(const ray& r,hit& h){
    int stack[64],s=1;stack[0]=0;
    while(s){
        auto& n=nodes[stack[--s]]; if(!n.box.hit(r,h.t))continue;
        if(n.left>=0){
            bool flip= r.d[n.axis]<0;
            stack[s++]=flip?n.left:n.right;stack[s++]=flip?n.right:n.left;
        }else for(int k=n.begin;k<n.end;k++){
            auto& t=tris[k]; v3 p=r.d.cross(t.e2);float det=t.e1.dot(p);
            if(any?fabs(det)<1e-8f:det<1e-8f) continue;
            v3 v=r.o-t.a;float inv=1/det;float u=p.dot(v)*inv;
            if(u<0||u>1)continue;v3 q=v.cross(t.e1);float b=r.d.dot(q)*inv;
            if(b<0||u+b>1)continue;float z=q.dot(t.e2)*inv;
            if(z<.0008f||z>=h.t)continue;
            h={z,u,b,k};if(any)return true;
        }
    }return h.id>=0;
}
v3 rgb(const vertex& v){v3 c{v.c[0]/255.f,v.c[1]/255.f,v.c[2]/255.f};return c*c;}
float rough(const vertex& v){return v.c[3]>200?.35f:max(.04f,v.c[3]/200.f);}
float emission(const vertex& v){return v.c[3]>200?(v.c[3]-200)/12.f:0;}
v3 eye,viewDir,rightv,upv,key,edge;
int mode=0;float scale=1,ground=-1;
v3 shade(ray r,seed& rng,float height,float horizontal){
    hit h;trace<false>(r,h);
    if(mode==6)return h.id<0?v3{}:white;
    float floorT=r.d.z<-.001f?(ground-r.o.z)/r.d.z:1e9f;
    bool floor=ground>-.001f && floorT>0 && floorT<h.t;
    bool studio=mode==4||mode==5;
    v3 bg=v3{.075,.133,.196}*(.65f+height*.85f);
    if(studio){
        float radius=horizontal*horizontal*3.4f+(height-.53f)*(height-.53f)*2.6f;
        float glow=expf(-radius*1.9f);
        bg=v3{.015,.025,.035}*(.69f+.56f*height)+v3{.034,.052,.061}*glow;
    }
    if(!floor&&h.id<0)return bg;
    v3 p,n,base,flat;float rr,glow;
    if(floor){p=r.o+r.d*floorT;n=flat=Z;base=studio?v3{.053,.078,.096}:v3{.125,.194,.235};rr=.92f;glow=0;}
    else{
        p=r.o+r.d*h.t;
        auto& t=tris[h.id];auto& a=verts[t.i];auto& b=verts[t.j];auto& c=verts[t.k];
        float k=1-h.u-h.v;
        flat=t.e1.cross(t.e2).unit();
        n=(a.n*k+b.n*h.u+c.n*h.v).unit();
        base=rgb(a)*k+rgb(b)*h.u+rgb(c)*h.v;
        rr=rough(a)*k+rough(b)*h.u+rough(c)*h.v;
        glow=emission(a)*k+emission(b)*h.u+emission(c)*h.v;
        if(mode==1)return base;
        if(mode==2)return (n+white)*.5;
        if(mode==3&&n.dot(flat)<.05f)return {2,0,0};
    }
    v3 start=p+flat*.011f+n*.006f;
    float ao=0;
    for(int j=0;j<3;j++){
        v3 d=(n+rng.ball()).unit();
        hit occ;occ.t=27*scale;
        if(flat.dot(d)>0 && trace<true>(ray(start,d),occ))
            ao+=sat(1.f-occ.t/(27*scale))*.3333f;
    }
    float vis=1-(studio?.84f:.76f)*ao;
    float sky=.5f+.5f*n.z;
    v3 indirect=v3{.36,.415,.515}*(.63f+.67f*sky);
    if(studio)indirect=v3{.29,.342,.402}*(.62f+.69f*sky)+v3{.076,.048,.029}*(1-sky);
    v3 direct{};
    v3 refl{};
    float facing=sat(-r.d.dot(n)),fresnel=powf(1-facing,3);
    for(int i=0;i<2;i++){
        v3 l=i?edge:key;
        v3 tint=i?v3{.49,.78,1.05}:v3{1.08,1.0,.865};
        if(studio)tint=i?v3{.56,.84,.97}:v3{1.19,1.079,.976};
        v3 dir=(l+rng.ball()*(i?.16f:.24f)).unit();
        float diffuse=sat(n.dot(dir));if(diffuse<.0001f)continue;
        hit shadow;if(trace<true>(ray(start,dir),shadow))continue;
        direct=direct+tint*diffuse;
        float w=sat(n.dot((l-r.d).unit()));
        float exp=(i?2.9f:2.f)/(.007f+rr*rr*rr);
        float polished=studio?sat((.39f-rr)*3.45f):0;
        refl=refl+tint*(powf(w,exp)*(.024f+.65f*fresnel)*(1.f+.091f*exp)*(1-.97f*polished));
    }
    v3 reflected=r.d+n*(2*facing);
    float skylight=powf(sat(reflected.dot((Z*.93f-rightv*.35f).unit())),3.4f);
    refl=refl+v3{.88,.97,1.}*((.52f*fresnel+.061f*skylight)*(1-.8f*rr));
    if(studio){
        // Diffused overhead and vertical strip lights reflected in polished
        // metal and glass. They use shading normals from the SKM1 file.
        float polished=sat((.52f-rr)*2.6f);
        float width=.032f+rr*rr*.71f;
        float x=reflected.dot(rightv), y=reflected.dot(upv);
        auto strip=[](float x,float y,float w,float h){
            float a=x/w,b=y/h;
            return expf(-a*a*a*a-b*b*b*b);
        };
        float soft=strip(x+.35f,y-.69f+.079f*x,.46f,width)*sat(.86f-reflected.dot(viewDir));
        soft+=.49f*strip(x-.78f,y-.23f,width*.84f,.32f);
        refl=refl+v3{.83,.94,1.}*(soft*polished*.24f);
    }
    v3 color=base*((indirect*vis+direct*(1-.28f*ao))*.84f+white*(glow*.93f))+refl*vis;
    if(floor){
        float distance=sqrtf(p.x*p.x+p.y*p.y);
        float fade=sat((distance-60)/290);
        if(studio){
            fade=sat((distance-26)/135);
            fade=fade*fade*(3-2*fade);
        }
        color=color*(1-fade)+bg*fade;
    }
    return color;
}
unsigned char outc(float x){
    x=max(0.f,x);
    if(x>.80f)x=.8f+.2f*(1-expf(-5*(x-.8f)));
    return (unsigned char)(.5f+255*sqrtf(sat(x)));
}
int main(int argc,char** argv){
    if(argc<16)return 1;
    int j=1;const char* dest=argv[j++];
    auto num=[&](){return (float)atof(argv[j++]);};
    int W=num(),H=num(),spp=num();float view=num();
    eye={num(),num(),num()};v3 aim{num(),num(),num()};ground=num();scale=num();mode=num();
    for(;j<argc;j++)load(argv[j]);
    build(0,tris.size());
    viewDir=(aim-eye).unit();rightv=Z.cross(viewDir).unit();upv=viewDir.cross(rightv);
    key=(-viewDir*.68f-rightv*.54f+Z*1.1f).unit();edge=(viewDir*.86f+rightv*.8f+Z*.65f).unit();
    if(mode==4||mode==5) {
        key=(-viewDir*.76f-rightv*.85f+Z*1.08f).unit();
        edge=(viewDir*.72f+rightv*.97f+Z*.55f).unit();
    }
    vector<unsigned char> pixels(W*H*3);
    omp_set_num_threads(min(12,omp_get_max_threads()));
    #pragma omp parallel for schedule(dynamic,4)
    for(int y=0;y<H;y++)for(int x=0;x<W;x++){
        seed rng{(u32)(1+y*W+x)*2654435761u};v3 col{};
        float phase=rng();
        for(int k=0;k<spp;k++){
            float u=(x+(k+rng())/spp)/W-.5f,v=(.5f*H-y-fmodf(phase+k*.61803399f,1.f))/W;
            v3 d=rightv*u+upv*v;
            auto r=view>0?ray(eye+d*view,viewDir):ray(eye,(viewDir+d*(2*tanf(-PI/360*view))).unit());
            col=col+shade(r,rng,1.f-float(y)/H,u);
        }
        col=col/float(spp);
        for(int i=0;i<3;i++)pixels[(y*W+x)*3+i]=outc(col[i]);
    }
    FILE* f=fopen(dest,"wb");fwrite(pixels.data(),1,pixels.size(),f);fclose(f);
}
