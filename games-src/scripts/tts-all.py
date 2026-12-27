# Every object of a workshop mod, loose boards, tokens, bags, PDFs and notes included (tts-decks.py lists only decks). Reads the file as data, runs nothing.
#   python3 -I tts-all.py <mod.bin|json|folder> [regex]          names with count and picture links; the regex searches name, description and notes
#   python3 -I tts-all.py <mod|folder> <regex> --get <out dir>   also saves the pictures and PDFs of the matches
# Old links work after a rewrite: http -> https, both old picture hosts -> cdn.steamusercontent.com. A 403/404 without it does not mean "gone".
import os,re,sys,collections,subprocess
a=[x for x in sys.argv[1:]];out=None
if '--get' in a: i=a.index('--get');out=a[i+1];del a[i:i+2]
src=a[0];rx=re.compile(a[1],re.I) if len(a)>1 else None
fix=lambda u:re.sub(r'^http:','https:',re.sub(r'^https?://(cloud-3\.steamusercontent\.com|steamusercontent-a\.akamaihd\.net)','https://cdn.steamusercontent.com',u))
KEY=re.compile(rb'\b(Nickname|Description|Name|FaceURL|BackURL|ImageURL|ImageSecondaryURL|PDFUrl|DiffuseURL|Text|body|title)(?:\x00.{4}|"\s*:\s*")([^\x00"]{1,1500})',re.S)
files=[src] if os.path.isfile(src) else [os.path.join(r,f) for r,_,fs in os.walk(src) for f in fs if re.search(r'\.(bin|json)$',f)]
for f in sorted(files):
    b=open(f,'rb').read()
    if b'ObjectStates' not in b: continue
    cnt=collections.Counter();url=collections.defaultdict(dict);txt=collections.defaultdict(str);kind='';nick=''
    for k,v in KEY.findall(b):
        k=k.decode();v=v.decode('utf-8','replace').strip()
        if k=='Name': kind=v;nick=''
        elif k=='Nickname': nick=v;cnt[(kind,nick)]+=1
        elif v.startswith('http'): url[(kind,nick)].setdefault(fix(v),k)
        else: txt[(kind,nick)]+=' '+v[:400]
    print('##',f);n=0
    for key in dict.fromkeys(list(cnt)+list(url)+list(txt)):
        if rx and not rx.search(' '.join(key)+txt[key]): continue
        print(f'{cnt[key]:4d} {key[0]} | {key[1] or "(no name)"} |{txt[key][:160]!r}')
        for u,k in list(url[key].items())[:None if rx else 3]:
            print('       ',k,u)
            if out:
                os.makedirs(out,exist_ok=True);n+=1;p=os.path.join(out,f'{n:03d}-'+re.sub(r'\W+','_',key[1])[:40]+('.pdf' if k=='PDFUrl' else '.img'))
                subprocess.run(['curl','-sL','-m','60','-o',p,u])
