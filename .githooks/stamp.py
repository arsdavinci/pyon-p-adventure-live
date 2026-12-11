"""Stamp the staged HTML with a build fingerprint and matching local asset URLs."""
import hashlib, re, subprocess
from pathlib import Path
def git(*args, data=None):
    return subprocess.check_output(["git",*args],input=data)
p=Path("index.html")
original=git("show",":index.html")
html=original.decode()
stamp=hashlib.sha256(git("ls-files","-s")+original).hexdigest()[:6].upper()
def update(s):
    s=re.sub(r'(<span id="liveBuild">)[^<]+',lambda m:m[1]+"TikTok LIVE版 "+stamp,s)
    return re.sub(r'((?:src|href)="[\w.-]+\.(?:js|css))(?:\?[^"]*)?"',lambda m:m[1]+"?v="+stamp+'"',s)
content=update(html).encode()
blob=git("hash-object","-w","--stdin",data=content).decode().strip()
git("update-index","--cacheinfo","100644,"+blob+",index.html")
p.write_bytes(update(p.read_bytes().decode()).encode())
