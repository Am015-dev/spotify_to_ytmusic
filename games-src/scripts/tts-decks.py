# usage: ttsdecks.py file.bin -> every deck of a mod: path of names, cards, distinct ids, face urls, grid. Own small reader, runs nothing from the file.
import sys,struct,json
b=open(sys.argv[1],'rb').read()
def cstr(i): j=b.index(b'\0',i);return b[i:j].decode('utf8','replace'),j+1
def doc(i):
    n=struct.unpack_from('<i',b,i)[0];e=i+n;i+=4;o={}
    while b[i]:
        t=b[i];k,i=cstr(i+1)
        if t==1:v=struct.unpack_from('<d',b,i)[0];i+=8
        elif t==2:
            m=struct.unpack_from('<i',b,i)[0];v=b[i+4:i+3+m].decode('utf8','replace');i+=4+m
        elif t==3:v,i=doc(i)
        elif t==4:v,i=doc(i);v=list(v.values())
        elif t==5:m=struct.unpack_from('<i',b,i)[0];v=None;i+=5+m
        elif t==8:v=bool(b[i]);i+=1
        elif t==10:v=None
        elif t==16:v=struct.unpack_from('<i',b,i)[0];i+=4
        elif t in(9,17,18):v=struct.unpack_from('<q',b,i)[0];i+=8
        else: raise Exception('type %d'%t)
        o[k]=v
    return o,e
d=json.loads(b) if b[:1]==b'{' else doc(0)[0]
def walk(o,path):
    n=(o.get('Nickname') or '').strip();p=path+[n] if n else path
    if o.get('CustomDeck') and o.get('Name','').startswith('Deck'):
        ids=o.get('DeckIDs') or []
        print('DECK',' / '.join(p) or '-',len(ids),'cards',len(set(ids)),'different');
        for k,c in o['CustomDeck'].items():print('   ',k,c.get('NumWidth'),'x',c.get('NumHeight'),sum(1 for x in ids if x//100==int(k)),c.get('FaceURL'))
    for x in (o.get('ContainedObjects') or []):
        if not o.get('CustomDeck'): walk(x,p)
    for x in (o.get('States') or {}).values(): walk(x,p)
for x in d.get('ObjectStates',[]):walk(x,[])
