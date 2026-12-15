import importlib.util, json, os
s=importlib.util.spec_from_file_location('d',os.path.join(os.path.dirname(os.path.abspath(__file__)),'def.py'));m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
for c in m.C:
    esc=[]
    for i,e in enumerate(c['escenas']):
        d={"id":f"{c['id'].lower()}{chr(97+i)}","modo":"D" if i%2==0 else "L","kicker":e['kicker'],"texto":e['texto'],"claves":e['claves'],"visual":e['visual']}
        for k in ("ancho","mostrar"):
            if k in e: d[k]=e[k]
        esc.append(d)
    p={"id":c['id'],"nombre":c['id'],"formato":"16:9","tema":c['tema'],"marca":{"kicker":f"Onboarding · Red Arestora · {c['id']}","titulo":c['titulo']},"escenas":esc}
    json.dump(p,open(f"{c['id']}.json","w"),ensure_ascii=False,indent=1)
print("ok")
