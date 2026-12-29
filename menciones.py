import json,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
c=json.load(open('src/csl/cred.json'));d=json.load(open('src/ASSET_NOTICES.json'));S={}
for g in('files','embedded'):
    for r in d[g].values():
        for s in r.get('sources',[]):
            if s['url'].startswith('http'):S.setdefault((s['title'],s['author'],s['url'],s['license']),1)
e=lambda t:' '.join(t.split()).replace('[','\\[').replace(']','\\]').replace('|','\\|').replace('<','&lt;')
l=lambda x:'- [%s](<%s>), de %s. %s'%(e(x[0]),x[1+1],e(x[1]),e(x[3]))
r=open('README.md').read().split('\n## Menciones\n')[0].rstrip()
open('README.md','w').write(r+'\n\n## Menciones\nGracias a todos. Cada obra es de su autor y mantiene su licencia. Los modelos se usan adaptados: simplificados, con huesos y movimientos agregados o combinados entre si.\n\n### Juego, modelos y librerias\n'+'\n'.join(map(l,c))+'\n\n### Fuentes de la ciudad de Blendi\n'+'\n'.join(map(l,sorted(S)))+'\n')
p='src/csl/LICENCIAS.txt';t=open(p).read();i=t.index('\nCC BY 4.0: https')
open(p,'w').write('''Ciudad Sin Ley

Hecho sobre Manhattan, de Blendi. La licencia MIT cubre el codigo y el arte propios de Blendi; los mapas, fotos, movimientos y librerias de otros mantienen su propia licencia.
Codigo nuestro: MIT, Copyright (c) 2026 Weskerty - LaWiskaPY.
Cambios en la ciudad: profundidad y oclusion nuevas, logica de juego, policia, armas, vehiculos y red propias. Cambios en los modelos: menos poligonos, texturas mas chicas, formato propio, huesos y movimientos agregados, partes sacadas o combinadas entre si.

'''+''.join('- %s, de %s\n  %s\n  Licencia: %s\n'%(x[0],x[1],x[2],x[3]) for x in c)+t[i:])
print(len(c),len(S))
