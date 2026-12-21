"""Bake the spinning Claudia clip for CSS. Run with Python, numpy and Pillow."""
from pathlib import Path
import numpy as np
from PIL import Image

FRAMES, SIZE, AA = 120, 66, 2
P = SIZE * AA
# Eight-point silhouette of the clip, in the original 22 CSS pixel icon slot.
outline = np.array([(34,0),(53,11),(71,0),(79,24),(100,28),(89,49),(99,73),(76,74),
                    (65,100),(49,87),(25,100),(25,76),(0,72),(15,51),(2,28),(25,24)])
outline = (outline - 50) * [.161, -.19]

def unit(v):
    return v / np.linalg.norm(v)

def rotation(angle, axis):
    c, s = np.cos(angle), np.sin(angle)
    return np.array([[1,0,0],[0,c,-s],[0,s,c]]) if axis == 'x' else np.array([[c,0,s],[0,1,0],[-s,0,c]])

def ring(scale, depth):
    return np.column_stack((outline * scale, np.full(len(outline), depth)))

# A shallow domed face, bevel, straight copper rim and matching reverse.
rings = [ring(r,z) for r,z in [(0,2.15),(.84,1.86),(1,1.06),(1,-1.06),(.84,-1.86),(0,-2.15)]]
triangles = []
for k,(a,b) in enumerate(zip(rings,rings[1:])):
    for i in range(len(a)):
        for face in [(a[i-1],a[i],b[i]),(a[i-1],b[i],b[i-1])]:
            u,v,w = face
            n = np.cross(w-u,v-u)
            if np.linalg.norm(n) > 1e-6:
                triangles.append((np.array(face),unit(n),k))

def shade(n,k):
    key = unit(np.array([-.52,.76,.74]))
    fill = unit(np.array([.9,.32,.18]))
    diffuse = .61 + .53*max(0,n@key) + .21*max(0,n@fill)
    copper = np.array([220,109,72]) if k != 2 else np.array([176,81,48])
    spec = max(0,n@unit(key+[0,0,1]))**24 + .56*max(0,n@unit(fill+[0,0,1]))**32
    return np.clip(copper*diffuse + np.array([100,118,105])*spec,0,255)

def render(angle):
    view = rotation(.18,'x') @ rotation(angle,'y')
    pixels = np.zeros((P,P,4),np.uint8)
    depth = np.full((P,P),-np.inf)
    for vertices,normal,k in triangles:
        n = view @ normal
        if n[2] <= 0: continue
        projected = vertices @ view.T * [P/22,-P/22,1] + [P/2,P/2,0]
        x0,y0 = np.maximum(0, np.floor(projected[:,:2].min(axis=0)).astype(int))
        x1,y1 = np.minimum(P, np.ceil(projected[:,:2].max(axis=0)).astype(int))
        a,b,c = projected
        dy,dx = np.mgrid[y0:y1,x0:x1]+.5
        dx -= a[0]
        dy -= a[1]
        u,v = b-a,c-a
        det = u[0]*v[1]-u[1]*v[0]
        if abs(det)<1e-7: continue
        s,t = (dx*v[1]-dy*v[0])/det,(dy*u[0]-dx*u[1])/det
        z = a[2] + s*u[2] + t*v[2]
        region = depth[y0:y1,x0:x1]
        inside = (s>=-1e-8)&(t>=-1e-8)&(s+t<=1.00000001)&(z>region)
        region[inside] = z[inside]
        pixels[y0:y1,x0:x1][inside] = [*shade(n,k),255]
    return Image.fromarray(pixels).resize((SIZE,SIZE),Image.Resampling.LANCZOS)

if __name__ == '__main__':
    film = Image.new('RGBA',(SIZE*FRAMES,SIZE))
    for frame in range(FRAMES):
        film.paste(render(2*np.pi*frame/FRAMES-.34),(frame*SIZE,0))
    film.save(Path(__file__).resolve().parents[1]/'frontend/assets/images/clip-turn.png',optimize=True)
