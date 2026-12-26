# usage: tts-images.py mod.bin -> every single picture of a mod that is not a deck (boards, tiles, tokens, strips): name path, object kind, front, back
import sys,os,json,struct,re
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'tts-decks.py')).read().split('d=json.loads')[0];exec(src)
d=json.loads(b) if b[:1]==b'{' else doc(0)[0];seen=set()
def walk(o,path):
    n=(o.get('Nickname') or '').strip();p=path+[n] if n else path;c=o.get('CustomImage') or {};m=o.get('CustomMesh') or {}
    f,k=c.get('ImageURL') or m.get('DiffuseURL') or '',c.get('ImageSecondaryURL') or ''
    if f and (f,k) not in seen: seen.add((f,k));print(' / '.join(p)[:70] or '-','|',o.get('Name'),'|',f,'|',k)
    for i,x in (o.get('CustomDeck') or {}).items():
        if not o.get('Name','').startswith('Deck') and x.get('FaceURL') not in seen: seen.add(x.get('FaceURL'));print(' / '.join(p)[:70] or '-','| card',x.get('NumWidth'),'x',x.get('NumHeight'),'|',x.get('FaceURL'),'|',x.get('BackURL'))
    for x in (o.get('ContainedObjects') or []):walk(x,p)
    for x in (o.get('States') or {}).values():walk(x,p)
for x in d.get('ObjectStates',[]):walk(x,[])
