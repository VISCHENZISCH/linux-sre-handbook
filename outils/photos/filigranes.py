# Filigranes d'OpenBook, en deux calques que le CSS colore :
#   fond.svg    commun : des vagues organiques en haut à gauche, de petits tirets sur la colline du bas
#   <page>.svg  des vagues sinusoïdales à côté des organiques, la colline claire et les logos de la page
# Usage : python3 filigranes.py   (numpy, contourpy, Pillow et ImageMagick). Écrit dans app/filigranes/ : Next.js met l'empreinte du fichier dans son adresse, donc un dessin modifié s'affiche tout de suite.
import subprocess, os, io, math
import numpy as np
from PIL import Image
from contourpy import contour_generator
pub=os.path.dirname(os.path.abspath(__file__))+'/../../public'
L,H=2400,620 # le milieu du dessin suit le milieu de la page
# nom, centre x, centre y, taille. Le premier logo est le plus grand : c'est lui qu'on garde sur tablette et téléphone.
def domaine(grand,*petits): return [(grand,1186,140,124)]+[(n,x,66,78) for n,x in zip(petits,(1330,1510,1690))]
scenes={'accueil':[('kubernetes',1300,120,136),('docker',1515,80,150),('linux',1730,70,112)],
  'devops':domaine('kubernetes','docker','terraform','prometheus'), 'devsecops':domaine('trivy','git','owasp','github'),
  'soc':domaine('virustotal','splunk','powershell','windows'), 'systeme':domaine('linux','c','bash','rust')}
pleins={'docker','c','splunk','virustotal','terraform','windows'} # pas de blanc à évider

def logo(nom,cx,cy,t): # silhouette vectorielle : les parties blanches du logo restent vides
    k=4; png=subprocess.run(['convert','-background','none','-density','600',f'{pub}/logos/{nom}.svg','-resize',f'{t*k}x{t*k}','-gravity','center','-extent',f'{t*k+8}x{t*k+8}','png:-'],check=True,capture_output=True).stdout
    a=np.asarray(Image.open(io.BytesIO(png)).convert('RGBA'),float)/255; m=a[...,3]
    if nom not in pleins: m=m*(1-np.clip((a[...,:3].mean(-1)-.62)*5,0,1))
    out=''
    for c in contour_generator(z=m).lines(.5):
        if len(c)<24: continue
        q=np.round((np.vstack([c[::4],c[-1:]])-(t*k+8)/2)/k+(cx,cy),1); v=np.round(np.diff(q,axis=0),1)
        out+=f'M{q[0][0]:g} {q[0][1]:g}l'+' '.join(f'{x:g} {y:g}' for x,y in v)+'Z'
    return f'<path d="{out}"/>'
colline=lambda x:455-205*(x/L)**1.25-26*np.sin(x/L*5.2) # hauteur du bord de la colline
bord=lambda x:318+34*np.sin(x/260+.6)-360*np.clip((x-600)/520,0,1)**1.4 # limite entre les deux familles de vagues
# Vagues organiques : un champ presque linéaire en x, tordu par un bruit doux, coupé à intervalles réguliers
E=4; yy,xx=np.mgrid[0:380:E,0:1640:E].astype(float); rng=np.random.default_rng(11); f=xx/7.6
for k,n,q in((.0042,7,7.),(.011,9,2.6),(.027,10,.75)):
    for _ in range(n): a=rng.uniform(0,6.283); w=k*rng.uniform(.7,1.3); f+=q/n**.5*1.6*np.sin(xx*w*np.cos(a)*1.5+yy*w*np.sin(a)*.8+rng.uniform(0,6.283))
veines=''
for n in range(int(f.min()),int(f.max())+1):
    for c in contour_generator(z=np.ma.array(f,mask=yy>=bord(xx))).lines(n+.5):
        if len(c)<5: continue
        q=np.round(np.vstack([c[::2],c[-1:]])*E).astype(int); v=np.diff(q,axis=0); veines+=f'M{q[0][0]} {q[0][1]}l'+' '.join(f'{x} {y}' for x,y in v)
# Vagues sinusoïdales : une seule courbe, répétée à intervalle fixe vers le bas. Des courbes simplement décalées ne se croisent jamais.
X=np.arange(-20,L+21,14); PAS=19; Y=(13+5*np.sin(X/410))*np.sin(X/46+.5*np.sin(X/300))
vague='M'+' '.join(f'{x} {y:.1f}' for x,y in zip(X,Y))
def vagues(places): # effacées autour des logos, arrêtées avant la colline et avant les vagues organiques
    trous=''.join(f'<circle cx="{x}" cy="{y}" r="{t*1.3:.0f}" fill="url(#t)"/>' for _,x,y,t in places)
    zone='M0 -20'+'L'+' '.join(f'{x} {bord(x)+12:.0f}' for x in range(0,1141,20))+'V-20Z'
    return (f'<defs><radialGradient id="t"><stop offset=".84"/><stop offset="1" stop-opacity="0"/></radialGradient><path id="v" d="{vague}"/>'
      f'<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="{L}" height="{H}"><path fill="#fff" d="M0 0H{L}V{colline(L)-8:.0f}L'+' '.join(f'{x} {colline(x)-8:.0f}' for x in range(L-40,-1,-40))+f'Z"/><path d="{zone}"/>{trous}</mask></defs>'
      f'<g mask="url(#m)" fill="none" stroke="#000" stroke-width="1.6" stroke-linejoin="round" opacity=".62">'+''.join(f'<use href="#v" y="{y}"/>' for y in range(-10,480,PAS))+'</g>')
def semis(places): # autour de chaque logo : de petits tirets et des points, sans toucher ni le logo ni les vagues
    out=''; pris=[]
    for _,cx,cy,t in places:
        for y0 in range(int(cy-t*1.1),int(cy+t*1.1),12):
            x=cx-t*1.1+rng.uniform(0,16)
            while x<cx+t*1.1:
                l=rng.choice([.1,rng.uniform(6,15)]); y=y0+rng.uniform(-2,2); m=x+l/2
                libre=all(math.hypot(px-a,y-b)>c*.60+5 for px in(x,m,x+l) for _,a,b,c in places) and all(abs(y-v)>7 or x>w+7 or x+l<u-7 for u,v,w in pris)
                if libre and math.hypot(m-cx,y-cy)<t*1.06 and not(y<bord(x)+14 and x<1140): out+=f'M{x:.0f} {y:.0f}h{l:.1f}'; pris.append((x,y,x+l))
                x+=l+rng.uniform(9,24)
    return f'<path fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" opacity=".7" d="{out}"/>'
tirets='' # petits traits à peine courbés, en rangées irrégulières, couchés selon la pente
for y0 in range(200,H,13):
    x=rng.uniform(0,40)
    while x<L:
        l=rng.uniform(8,30); y=y0+rng.uniform(-3,3)
        if y>colline(x)+9 and y>colline(x+l)+9: tirets+=f'M{x:.0f} {y:.0f}q{l/2:.0f} {rng.uniform(-3,1):.0f} {l:.0f} {(colline(x+l)-colline(x))*.6:.0f}'
        x+=l+rng.uniform(14,46)
def ecrire(nom,corps): svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {L} {H}">{corps}</svg>'; open(f'{pub}/../app/filigranes/{nom}.svg','w').write(svg); print(nom,len(svg)//1024,'Ko')
ecrire('fond',f'<g fill="none" stroke="#000" stroke-linecap="round"><path stroke-width="1.5" d="{veines}"/><path stroke-width="1.3" opacity=".8" d="{tirets}"/></g>')
sol='M0 620V'+f'{colline(0):.0f}'+'L'+' '.join(f'{x} {colline(x):.0f}' for x in range(40,L+1,40))+f'V{H}Z'
for nom,places in scenes.items():
    ecrire(nom,f'<path opacity=".5" d="{sol}"/>{vagues(places)}{semis(places)}<g fill-rule="evenodd">{"".join(logo(*p) for p in places)}</g>')
