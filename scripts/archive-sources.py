#!/usr/bin/env python3
"""Archive the investigated source revisions; they are not historical build attestations."""
import concurrent.futures, hashlib, json, pathlib, subprocess, tarfile
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/'upstream'/'archives'
OUT.mkdir(parents=True,exist_ok=True)
items=[]
for line in (ROOT/'licenses'/'REVISIONS.txt').read_text().splitlines():
    cols=line.split(' | ')
    if len(cols)==4 and len(cols[2])==40 and cols[3].startswith('https://github.com/'):
        name,ref,sha,url=cols
        items.append((name,ref,sha,url))
items.append(('googletest','zimg-test-submodule','703bd9caab50b139428cea1aaff9974ebee5742e','https://github.com/google/googletest'))
def get(item):
    name,ref,sha,url=item
    target=OUT/f'{name.lower()}-{sha[:12]}.tar.gz'
    uri=f'https://codeload.github.com/{url.split("github.com/")[1]}/tar.gz/{sha}'
    if not target.exists():
        tmp=target.with_suffix('.part')
        subprocess.run(['curl','-fLsS','--retry','3','--connect-timeout','15','--max-time','240',uri,'-o',str(tmp)],check=True)
        with tarfile.open(tmp,'r:gz') as tar:
            if not tar.getmembers():raise ValueError('empty archive')
        tmp.rename(target)
    with tarfile.open(target,'r:gz') as tar:
        entries=tar.getmembers()
        if not entries:raise ValueError('empty archive')
    h=hashlib.sha256()
    with target.open('rb') as f:
        for b in iter(lambda:f.read(1024*1024),b''):h.update(b)
    return dict(name=name,declared_ref=ref,commit=sha,repository=url,path=str(target.relative_to(ROOT)),sha256=h.hexdigest(),bytes=target.stat().st_size)
results=[]
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
    futures={pool.submit(get,i):i for i in items}
    for f in concurrent.futures.as_completed(futures):
        try:
            r=f.result();results.append(r);print(r['name'],r['bytes'],flush=True)
        except Exception as e:print('FAILED',futures[f][0],str(e),flush=True)
manifest={'status':'investigated revisions, not verified complete corresponding source for historical binary','sources':sorted(results,key=lambda x:x['name'])}
(ROOT/'upstream'/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
if len(results)!=len(items):raise SystemExit(1)
