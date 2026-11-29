#!/usr/bin/env python3
"""Verify archived candidate source and prepare a network-independent library source context."""
import hashlib,json,pathlib,re,shutil,sys,tarfile
root=pathlib.Path(__file__).resolve().parents[1]
target=pathlib.Path(sys.argv[1]).resolve()
target.mkdir(parents=True,exist_ok=True)
m=json.loads((root/'upstream/manifest.json').read_text())
def digest(p):
    h=hashlib.sha256()
    with p.open('rb') as f:
        for b in iter(lambda:f.read(1048576),b''):h.update(b)
    return h.hexdigest()
def extract(p,d):
    d.mkdir(parents=True,exist_ok=True)
    with tarfile.open(p,'r:gz') as f:
        for member in f.getmembers():
            parts=pathlib.PurePosixPath(member.name).parts
            if len(parts)<2:continue
            if '..' in parts or member.name.startswith('/') or member.isdev():raise ValueError(member.name)
            member.name=str(pathlib.PurePosixPath(*parts[1:]))
            f.extract(member,d)
sdl=root/'upstream/archives/sdl2-release-2.24.2.zip'
if hashlib.sha512(sdl.read_bytes()).hexdigest()!='b178bdc8f7c40271e09a72f639649d1d61953dda4dc12b77437259667b63b961fd3b2c67b0de6fdc5f9f9c80c49bfafd164e4c13715bc1056e550acc8bad5a3c':raise ValueError('SDL2 archive hash mismatch')
by_name={}
for x in m['sources']:
    path=root/x['path']
    if digest(path)!=x['sha256']:raise ValueError('digest mismatch: '+str(path))
    by_name[x['name'].lower()]=x
    if x['name'].lower()!='emscripten':extract(path,target/'sources'/x['name'].lower())
extract(root/'licenses/ffmpeg-wasm-0.12.10-source.tar.gz',target)
# zimg's test-only submodule is pinned and was recursively cloned upstream.
shutil.copytree(target/'sources/googletest',target/'sources/zimg/test/extra/googletest',dirs_exist_ok=True)
dockerfile=(target/'Dockerfile').read_text()
repos={x['repository'].lower():x['name'].lower() for x in m['sources']}
def replace(match):
    repo=match.group(1).lower()
    return 'COPY sources/'+repos[repo]+'/ /src/'
dockerfile=re.sub(r'ADD (https://github.com/[^\s]+?)\.git#\$\w+ /src',replace,dockerfile)
dockerfile=dockerfile.replace('RUN git clone --recursive -b $ZIMG_BRANCH https://github.com/sekrit-twc/zimg.git /src','COPY sources/zimg/ /src/')
if 'ADD https://github.com/' in dockerfile or 'git clone --recursive' in dockerfile:raise ValueError('unreplaced source reference')
(target/'Dockerfile').write_text(dockerfile)
print('Verified',len(m['sources']),'archives and prepared',target)
