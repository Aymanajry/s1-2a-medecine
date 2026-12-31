# -*- coding: utf-8 -*-
"""Résumés par chapitre : tools/resumes/<id>.txt → c/res-<id>.html (environ 2 pages pour 10 pages de cours).
   python3 tools/resume.py $PWD id...
Syntaxe : `# Titre | p. 3-5` section · `## ` sous-titre · `- ` puce · `| a | b |` tableau (1re ligne = en-tête) ·
`> ` paragraphe · `>> a > b > c` étapes · `! Titre : texte` piège (turquoise) · `= texte` à retenir · `: Terme : déf` définition · **gras** · ★ étoiles d'annales."""
import re,sys,json,html,subprocess,os,tempfile
R=sys.argv[1];IDS=sys.argv[2:]
C={c['id']:c for c in json.load(open(R+'/data/courses.json',encoding='utf8'))}
base=open(R+'/c/fa-viro.html',encoding='utf8').read();css=re.search(r'(?s)<style>(.*?)</style>',base).group(1)
css+='''
/* résumés */.in{font-size:13.9px}table{font-size:12.4px}.bx{font-size:13.2px}li{margin-bottom:4px}h1{font-size:23px;margin:2px 0 3px}h2{font-size:15px;padding:7px 12px;margin:13px 0 8px;display:flex;justify-content:space-between;align-items:center;gap:12px}h2 i{font:400 10.5px "DejaVu Sans",sans-serif;opacity:.75;white-space:nowrap}h3{margin:9px 0 4px;font-size:13.4px}.in>*:first-child{margin-top:0}
.bx{margin:7px 0 9px;padding:8px 12px}.eta{display:flex;align-items:stretch;gap:5px;margin:6px 0 10px;font-size:11.4px;line-height:1.35}.eta div{flex:1;border:1px solid #c8a765;background:#f8f3e5;border-radius:6px;padding:6px 7px;text-align:center;display:flex;align-items:center;justify-content:center}.eta b{align-self:center;color:#b8892b}.eta div b{color:inherit;display:contents}
html[data-theme=dark] .eta div{background:#33291f;border-color:#6f5b44}html[data-theme=royal] .eta div{background:#3d1019;border-color:#d9b24c}html[data-theme=vert] .eta div{background:#113225;border-color:#d9b24c}'''
def st(m):
    n=len(m.group(0));return f'<span class="et{n}" title="Tombé {n} fois{" ou plus" if n==3 else ""} en annales">{"★"*n}</span>'
def il(t):
    t=html.escape(t.strip(),quote=False);t=re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',t);t=re.sub(r'__(.+?)__',r'<i>\1</i>',t)
    t=re.sub(r'\s*(★+)',lambda m:st(re.match('★+',m.group(1))),t)
    t=re.sub(r' ([:;?!»%])','\u00a0\\1',t);return t.replace('« ','«\u00a0')
def conv(src):
    out=[];L=src.strip().split('\n');i=0
    while i<len(L):
        l=L[i].strip()
        if not l:i+=1;continue
        if l.startswith('# '):
            a,_,p=l[2:].partition(' | ');assert '★' not in a;out.append(f'<h2><span>{il(a)}</span>'+(f'<i>cours, {p}</i>' if p else '')+'</h2>')
        elif l.startswith('## '):assert '★' not in l;out.append(f'<h3>{il(l[3:])}</h3>')
        elif l.startswith('- ') or l.startswith(': '):
            k=l[0];b=[]
            while i<len(L) and L[i].strip().startswith(k+' '):b.append(L[i].strip()[2:]);i+=1
            if k==':':
                b=[re.sub(r'^(.+?) : ',r'**\1** : ',x,count=1) for x in b]
            u='<ul>'+''.join(f'<li>{il(x)}</li>' for x in b)+'</ul>'
            out.append(u if k=='-' else f'<div class="bx def"><div class="h">Définitions</div>{u}</div>');continue
        elif l.startswith('|'):
            b=[]
            while i<len(L) and L[i].strip().startswith('|'):
                r=[x.strip() for x in L[i].strip()[1:].rstrip('|').split('|')]
                if L[i].rstrip().endswith('| |'):r=[x.strip() for x in L[i].strip()[1:-1].split('|')]
                if b and len(r)!=len(b[0]):break  # autre nombre de colonnes : nouveau tableau
                b.append(r);i+=1
            n=len(b[0]);assert all(len(x)==n for x in b),b
            out.append('<table><tr>'+''.join(f'<th>{il(x)}</th>' for x in b[0])+'</tr>'+''.join('<tr>'+''.join(f'<td>{"<b>"+il(x)+"</b>" if j==0 and "**" not in x else il(x)}</td>' for j,x in enumerate(r))+'</tr>' for r in b[1:])+'</table>');continue
        elif l.startswith('>> '):out.append('<div class="eta">'+'<b>→</b>'.join(f'<div><span>{il(x)}</span></div>' for x in l[3:].split(' > '))+'</div>')
        elif l.startswith('> '):out.append(f'<p>{il(l[2:])}</p>')
        elif l.startswith('! '):
            a,_,t=l[2:].partition(' : ');out.append(f'<div class="bx rose"><div class="h">{il(a)}</div><p>{il(t)}</p></div>')
        elif l.startswith('= '):out.append(f'<div class="bx or"><div class="h">À retenir</div><p>{il(l[2:])}</p></div>')
        else:raise SystemExit('ligne non reconnue : '+l)
        i+=1
    return ''.join(out)
job=[]
for i in IDS:
    t=C[i]['t'];src=open(f'{R}/tools/resumes/{i}.txt',encoding='utf8').read()
    hd=f'<h1>Résumé · {il(t)}</h1><p class="sub">L’essentiel du cours ({C[i]["n"]} pages) · <span class="et1">★</span> notion déjà tombée en annales</p>'
    job.append({'id':i,'t':t,'n':C[i]['n'],'h':hd+conv(src)})
tail='</div><script src="view.js"></script></body></html>'
fd,tmp=tempfile.mkstemp('.json');os.write(fd,json.dumps({'css':css,'job':job}).encode());os.close(fd)
r=json.loads(subprocess.run(['node',R+'/tools/resume.js',R,tmp],capture_output=True,text=True,check=True).stdout);os.unlink(tmp)
P=R+'/data/courses.json';D=json.load(open(P,encoding='utf8'));X=json.load(open(R+'/data/text.json',encoding='utf8'))
for o in r:
    i=o['id'];c=C[i];n=len(o['p']);rid='res-'+i
    pages=''.join(f'<div class="pf" id="pf{k}"><div class="in">{h}</div><div class="ft"><span>Résumé · {il(c["t"])} · DFGSM2 Lille</span><span>{k} / {n}</span></div></div>' for k,h in enumerate(o['p'],1))
    open(f'{R}/c/{rid}.html','w',encoding='utf8').write(f'<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Résumé · {html.escape(c["t"])}</title><style>{css}</style><link rel="stylesheet" href="view.css"></head><body><div id="page-container">{pages}{tail}')
    e={'id':rid,'s':c['s'],'t':'Résumé · '+c['t'],'n':n,'w':794,'ph':[1123]*n,'q':[],'nq':0,'d':f'résumé d’un cours de {c["n"]} pages'}
    k=next((k for k,x in enumerate(D) if x['id']==rid),None)
    if k is None:
        a=[k for k,x in enumerate(D) if x['s']==c['s'] and x['id'].startswith('res-')]or[k for k,x in enumerate(D) if x['s']==c['s']];D.insert(max(a)+1,e)
    else:D[k]=e
    tx={'id':rid,'p':[re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',h))).strip() for h in o['p']]}
    k=next((k for k,x in enumerate(X) if x['id']==rid),None)
    if k is None:X.append(tx)
    else:X[k]=tx
    print(rid,'cours',c['n'],'p → résumé',n,'p (cible',round(c['n']/5,1),') dernière page remplie à',o['last'],'%')
json.dump(D,open(P,'w',encoding='utf8'),ensure_ascii=False);json.dump(X,open(R+'/data/text.json','w',encoding='utf8'),ensure_ascii=False)
