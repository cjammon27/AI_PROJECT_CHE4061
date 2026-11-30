"""Package only fully verified artifacts, then compare every ZIP member."""
from pathlib import Path
import hashlib,json,zipfile
root=Path(__file__).resolve().parent
result=json.loads((root/'verification-results.json').read_text(encoding='utf-8'))
assert result['passed'],'Run verify_all.py successfully before packaging'
for name,digest in result['v2_source_SHA256'].items():assert hashlib.sha256((root/name).read_bytes()).hexdigest()==digest,'Verified source changed: '+name
required=['Meat-Process-Lab-v2.html','model.js','app.js','pfd.html','README.md','VERIFICATION.md','pfd-desktop.png','pfd-steady-state.png','pfd-mobile-pan.png','pfd-mobile-fit.png']
for name in required:assert (root/name).is_file(),name
files=sorted(p for p in root.iterdir() if p.is_file() and p.name!='MANIFEST.sha256')
manifest=''.join(hashlib.sha256(p.read_bytes()).hexdigest()+'  '+p.name+'\n' for p in files)
(root/'MANIFEST.sha256').write_text(manifest,encoding='utf-8')
files.append(root/'MANIFEST.sha256');files=sorted(files)
destination=root.parent/'Meat-Process-Lab-v2.zip'
with zipfile.ZipFile(destination,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
 for file in files:z.write(file,arcname=root.name+'/'+file.name)
with zipfile.ZipFile(destination) as z:
 assert z.testzip() is None
 assert len(z.namelist())==len(files)
 for file in files:assert z.read(root.name+'/'+file.name)==file.read_bytes(),file.name
report={'zip':str(destination),'member_count':len(files),'zip_bytes':destination.stat().st_size,'zip_SHA256':hashlib.sha256(destination.read_bytes()).hexdigest(),'CRC_pass':True,'all_members_byte_match_disk':True,'main_HTML_bytes':(root/'Meat-Process-Lab-v2.html').stat().st_size,'verification_passed':result['passed']}
(root.parent/'Meat-Process-Lab-v2-package-verification.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps(report))
