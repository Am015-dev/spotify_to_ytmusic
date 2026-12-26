# usage: ttsfind.py "<search words>"  -> public workshop mods: id, title, size, subscribers, file url
import sys,re,json,urllib.request,urllib.parse
def get(u,d=None): return urllib.request.urlopen(urllib.request.Request(u,data=d,headers={'User-Agent':'Mozilla/5.0'}),timeout=25).read()
ids=[]
for pg in (1,2):
    h=get('https://steamcommunity.com/workshop/browse/?'+urllib.parse.urlencode({'appid':286160,'searchtext':sys.argv[1],'browsesort':'textsearch','section':'readytouseitems','p':pg})).decode('utf8','replace')
    ids+=re.findall(r'filedetails/\?id=(\d+)',h)
ids=list(dict.fromkeys(ids))[:60]
if not ids: print('none');sys.exit()
d={'itemcount':len(ids)};d.update({f'publishedfileids[{i}]':x for i,x in enumerate(ids)})
r=json.loads(get('https://api.steampowered.com/ISteamRemoteStorage/GetPublishedFileDetails/v1/',urllib.parse.urlencode(d).encode()))
for f in r['response']['publishedfiledetails']:
    print(f['publishedfileid'],f.get('file_size'),f.get('subscriptions'),f.get('title','')[:70],f.get('file_url'))
