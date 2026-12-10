from pathlib import Path
from PIL import Image, ImageOps
import hashlib,json
root=Path('assets/research-original-20261210')
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
labels={
'01-ark':['התיבה — לשמר את האנושי','The Ark — preserve what is human','Ковчег — сохранить человеческое','السفينة — صون الإنسان'],
'03-preservation':['קהילה, למידה ושייכות','Community, learning and belonging','Сообщество, обучение и принадлежность','المجتمع والتعلّم والانتماء'],
'04-verification':['היונה ועלה הזית — אימות','Dove and olive branch — verification','Голубь и оливковая ветвь — проверка','الحمامة وغصن الزيتون — التحقق'],
'05-flood':['מבול הנתונים','The data flood','Потоп данных','طوفان البيانات'],
'06-layers':['שכבות ההגנה','Layers of protection','Уровни защиты','طبقات الحماية'],
'07-return':['החזרה לחיים','Return to life','Возвращение к жизни','العودة إلى الحياة'],
'resonant-self-cover':['עטיפת The Resonant Self','The Resonant Self cover','Обложка The Resonant Self','غلاف The Resonant Self'],
'strategic-sedation-manuscript':['גרפיקת כתב היד Strategic Sedation','Strategic Sedation manuscript graphic','Графика рукописи Strategic Sedation','رسم مخطوطة Strategic Sedation'],
'strategic-sedation-release':['גרפיקת הכרזת Strategic Sedation','Strategic Sedation announcement graphic','Графика анонса Strategic Sedation','رسم إعلان Strategic Sedation']}
rows=[]
for registry in ('carousel-provenance.json','publication-art-provenance.json'):
 for r in json.loads((root/registry).read_text(encoding='utf-8'))['assets']:
  name=Path(r.get('path',r.get('file',''))).name
  p=root/name
  assert sha(p)==r['sha256'],name
  with Image.open(p) as original:
   im=ImageOps.exif_transpose(original).convert('RGB')
   w,h=im.size; variants=[]
   for target in sorted({min(w,640),min(w,1080)}):
    height=round(h*target/w)
    dest=root/(p.stem+'-'+str(target)+'.webp')
    out=im.resize((target,height),Image.Resampling.LANCZOS) if target!=w else im
    out.save(dest,format='WEBP',quality=86,method=6)
    variants.append(dict(path=dest.as_posix(),width=target,height=height,sha256=sha(dest),bytes=dest.stat().st_size))
  rows.append(dict(asset_id='sha256:'+r['sha256'],source_path=p.as_posix(),source_sha256=r['sha256'],source_bytes=p.stat().st_size,source_width=w,source_height=h,provenance_registry=(root/registry).as_posix(),archive_date=r['archive_date'],kind=r['kind'],rights_status='EXISTING_PUBLIC_SCOPE_ONLY',independent_rights_review='PENDING',alt=dict(zip(('he','en','ru','ar'),labels[p.stem.removeprefix('supernoah-carousel-')])),variants=variants))
assert len(rows)==9 and len({r['asset_id'] for r in rows})==9
(root/'responsive-derivatives.json').write_text(json.dumps({'schema':1,'scope':'Existing research artwork only; no new approval or documentary claim','assets':rows},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('generated',len(rows),'assets',sum(len(r['variants']) for r in rows),'variants')
print('source bytes',sum(r['source_bytes'] for r in rows),'mobile bytes',sum(r['variants'][0]['bytes'] for r in rows),'desktop bytes',sum(r['variants'][-1]['bytes'] for r in rows))
