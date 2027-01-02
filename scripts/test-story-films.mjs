import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {filmEmbedUrl, filmTerms} from './story-films.js';
import {reviewedFilms} from './story-films.mjs';
import {reviewedCounters,snapshotDate} from './metricool-public-refresh-20261206.mjs';

const read = file=>readFile(file,'utf8');
const json = async file=>JSON.parse(await read(file));
const {records:selection}=await json('data/reviewed-story-films.json');
const {records:catalog}=await json('dist/knowledge/impact-archive-20261205.json');
const films=reviewedFilms(catalog,selection);

test('a filtered sequence starts with the first result and includes each selected film exactly once',()=>{
  for (const list of [films,films.filter(f=>f.topic==='starton'),films.slice(1,3)]) {
    const ids=list.map(f=>f.id);
    const u=new URL(filmEmbedUrl(ids));
    assert.equal(u.origin,'https://www.youtube-nocookie.com');
    assert.equal(u.pathname,'/embed/');
    assert.deepEqual(u.searchParams.get('playlist').split(','),ids);
  }
  const first=films[0].id, single=new URL(filmEmbedUrl([first]));
  assert.equal(single.pathname,'/embed/'+first);
  assert.ok(!single.searchParams.has('playlist'));
  for(const invalid of [[],[first,first],[first,'other?url'],[null]])assert.throws(()=>filmEmbedUrl(invalid));
});

test('search handles Hebrew punctuation, Arabic diacritics, script and date variations',()=>{
  assert.equal(filmTerms('גֶּ׳סִי כֹּהֵן'),filmTerms('גסי כהן'));
  assert.equal(filmTerms('الْعَلَاقَة'),filmTerms('العلاقة'));
  assert.equal(filmTerms('JOLT.il 2024-01'), 'jolt il 2024 01');
  assert.equal(filmTerms('Джесси-Коэн'),'джесси коэн');
});

test('films require individual review and a matching approved public record',()=>{
  assert.ok(films.length>=40);
  const first=selection[0], source=catalog.find(x=>x.id===first.id);
  for (const patch of [{rights:'private'},{topic:'other'},{published_at:'invalid'},{titles:{}},{publisher:'other'}]) {
    assert.throws(()=>reviewedFilms(catalog,[{...first,...patch}]));
  }
  for (const patch of [{title:null},{title:''},{archive_only:true},{political:true},{owner:false},{owner:undefined},{media:{}},{owned:false},{private:true},{url:films[1].url}]) {
    assert.throws(()=>reviewedFilms([{...source,...patch}],[first]));
  }
  assert.throws(()=>reviewedFilms(catalog,[first,first]));
  assert.throws(()=>reviewedFilms(catalog,[first,{...selection[1],poster_sha256:first.poster_sha256}]));
  assert.throws(()=>reviewedFilms([],selection));
});

test('all editions expose the person, six originals, three primary actions and one reviewed film strip',async()=>{
  const routes=['','starton','media','journey','library','influence','speaker','talk','igor-vepretski','create','contact'];
  const equivalent = new Map();
  for(const prefix of ['/','/en/','/ru/','/ar/']) for(const route of routes) {
    const file = 'dist'+prefix+(route?route+'/':'')+'index.html';
    const page=await read(file);
    const main=page.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
    assert.equal(main.match(/<h1\b/g)?.length,1,file);
    if(route) assert.match(main,/^\s*<section data-iv-intro\b/);
    if(route==='contact') {
      assert.match(main,/href="https:\/\/t\.me\/vepretski"/);
      continue;
    }
    const reels=main.match(/<section id="story-films"[\s\S]*?<\/section>/g);
    assert.equal(reels?.length,1,file);
    assert.ok(main.indexOf('<h1')<main.indexOf(reels[0]));
    const strip=reels[0];
    assert.match(page,/<script type="module" src="\/scripts\/story-films\.js\?v=3">/);
    assert.doesNotMatch(strip,/<iframe\b|poster_sha256|retrieved_at|reviewed_on|utm_/);
    assert.match(strip,/<button type="button" data-sequence hidden>/);
    assert.match(strip,/<details data-queue hidden>/);
    assert.match(strip,/href="\/feeds\/films.xml"/);
    assert.match(strip,/href="https:\/\/t\.me\/igor7vepretski"/);
    const ids=[...strip.matchAll(/data-film-id="([\w-]{11})"/g)].map(m=>m[1]);
    assert.ok(ids.length>0);
    assert.equal(new Set(ids).size,ids.length,file);
    if(!equivalent.has(route))equivalent.set(route,ids);
    assert.deepEqual(ids,equivalent.get(route),file);
    for(const id of ids) {
      const f=films.find(f=>f.id===id);
      assert.ok(f&&strip.includes('src="'+f.image+'"')&&strip.includes('datetime="'+f.published+'"'));
      // The separate searchable publication archive may link to the same
      // exact source; protect the existing film-strip uniqueness outside it.
      const withoutArchive=main.replace(/<section class="culture-social-hub" id="culture-social-showcase"[\s\S]*?<\/section>/,'');
      assert.equal(withoutArchive.split('href="'+f.url+'"').length,2,file+' '+id);
      assert.equal(strip.split('href="'+f.url+'"').length,2,file+' '+id);
      assert.equal(strip.split('data-film-link hidden href="'+prefix+'#film-'+id+'"').length,2);
      assert.ok(strip.includes('id="film-'+id+'"'));
    }
    if(route)continue;
    assert.deepEqual(ids,films.map(f=>f.id));
    assert.match(strip,/data-film-filter="latest"/);
    assert.match(strip,/id="new-films"/);
    const batch=films.map(f=>f.review).sort().at(-1);
    assert.equal((strip.match(/ data-added /g)||[]).length,films.filter(f=>f.review===batch).length);
    assert.match(strip,/data-film-terms="[^"]*גסי כהן/);
    assert.match(strip,/href="#press-preview"/);
    assert.equal(main.split('id="press-preview"').length,2);
    const press=main.match(/<div role="region"[^>]* data-press-archive>[\s\S]*?<\/div>/)?.[0];
    assert.ok(press && main.indexOf(press)===main.indexOf(strip)+strip.length);
    assert.equal((press.match(/class="press-illustration"/g)||[]).length,4);
    for(const host of ['makorrishon.co.il','mynet.co.il','13tv.co.il','theoptimist.news'])
      assert.equal((press.match(new RegExp('href="https://[^"]*'+host,'g'))||[]).length,1);
    assert.ok(press.includes('href="'+prefix+'articles/#press-archive"'));
    assert.equal((main.match(/data-premiere-kind=/g)||[]).length,6);
    assert.equal((main.match(/class="iv-connections"/g)||[]).length,8);
    const viralIds=[...main.matchAll(/data-viral-id="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(viralIds.length,18,file+' viral highlights');
    assert.equal(new Set(viralIds).size,18,file+' duplicate viral highlights');
    const actions=main.match(/<div class="iv-actions">([\s\S]*?)<\/div>/)?.[1];
    assert.deepEqual([...actions.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),['#watch-my-story',prefix+'starton/',prefix+'contact/']);
    assert.equal((page.match(/class="iv-films-link" href="#story-films"/g)||[]).length,2);
    for (const key of ['life-media-route','story','watch-my-story','service-visual-gallery','mixed-life-mosaic','viral-first','editorial-opening'])
      assert.equal(main.split('id="'+key+'"').length,2,file+' '+key);
  }
});

test('the public RSS matches each film once',async()=>{
  const xml=await read('dist/feeds/films.xml');
  assert.equal((xml.match(/<item>/g)||[]).length,films.length);
  const dates = [...xml.matchAll(/<pubDate>([^<]+)<\/pubDate>/g)].map(m=>Date.parse(m[1]));
  assert.deepEqual(dates,films.map(f=>Date.parse(f.published)).sort((a,b)=>b-a));
  for (const f of films) assert.equal(xml.split('<link>'+f.url+'</link>').length,2,f.id);
  assert.doesNotMatch(xml,/poster_sha256|reviewed_on|<iframe/);
});

test('dated counters reject partial, duplicate, foreign and untrusted snapshots',async()=>{
  const old=await json('knowledge/metricool-public-tiktok-snapshot-20261210.json');
  const fresh=await json('knowledge/metricool-public-tiktok-snapshot-20261213.json');
  const {records}=fresh;
  const map=reviewedCounters(fresh,old);
  assert.equal(map.size,118);
  assert.equal(map.get('7704679704673996053').views,92871);
  const sum=k=>records.reduce((n,r)=>n+r.metrics[k],0);
  assert.deepEqual([sum('views'),sum('comments'),sum('shares')],[292374,1011,2145]);
  for(const patch of [{source:'other'},{query_period:[]},{unexpected:true},{policy:'other'}])
    assert.throws(()=>reviewedCounters({...fresh,...patch},old));
  for(const invalid of [old,{...fresh,records:records.slice(1)},{...fresh,records:[...records,records[0]]}])
    assert.throws(()=>reviewedCounters(invalid,old));
  for(const patch of [{url:'https://example.com'},{metrics:{...records[0].metrics,shares:null}},
    {metrics:{...records[0].metrics,views:-1}},{caption:'raw'},{metric_source:'other'}])
    assert.throws(()=>reviewedCounters({...fresh,records:[{...records[0],...patch},...records.slice(1)]},old));
  const newest=await json('knowledge/metricool-public-tiktok-snapshot-'+snapshotDate.replaceAll('-','')+'.json');
  assert.ok(snapshotDate>=fresh.retrieved_at);
  for(const [id,metric] of reviewedCounters(newest,old)) {
    const row=catalog.find(r=>r.platform==='TikTok'&&r.id===id);
    assert.equal(row.asOf,newest.retrieved_at);
    assert.deepEqual(row.metrics,metric);
  }
});

test('media and library open with distinct reviewed original posters in all four languages',async()=>{
  const manifest=await json('data/public-media.json');
  for(const prefix of ['/','/en/','/ru/','/ar/'])for(const [route,id] of Object.entries({media:'portfolio-s6aTBikwhKk',library:'portfolio-R_zfXdJ5URU'})){
    const r=manifest.records.find(x=>x.id===id);const page=await read('dist'+prefix+route+'/index.html');
    const hero=page.match(/<section data-iv-intro[^>]*>[\s\S]*?<\/section>/)?.[0];
    assert.ok(hero&&hero.includes('data-opening-media="'+id+'"')&&hero.includes('src="'+r.src+'"')&&hero.includes('href="'+r.source+'"'));
    const lang=prefix==='/'?'he':prefix.slice(1,-1);const labels={"he":"\u05dc\u05e6\u05e4\u05d9\u05d9\u05d4 \u05d1\u05de\u05e7\u05d5\u05e8","en":"Watch the original","ru":"\u0421\u043c\u043e\u0442\u0440\u0435\u0442\u044c \u043e\u0440\u0438\u0433\u0438\u043d\u0430\u043b","ar":"\u0634\u0627\u0647\u062f \u0627\u0644\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u0623\u0635\u0644\u064a"};assert.ok(hero.includes(labels[lang]),lang+' opening action');assert.doesNotMatch(hero,/\?{3,}/);assert.ok(hero.includes('fetchpriority="high"'));assert.doesNotMatch(hero,/<iframe\b/);
    assert.equal(page.split('data-opening-media="'+id+'"').length,2);
    assert.equal(page.split('data-iv-reader-tools').length,2);
    assert.ok(page.indexOf('data-iv-reader-tools')>page.indexOf('data-opening-media'));
    assert.ok((await readFile('dist'+r.src)).length>0);
  }
});

test('editorial route guide connects 11 routes to verified local anchors and task-first sections',async()=>{
 const {editorialRoutes:config}=await import('./editorial-route-coherence.mjs');
 const manifest=await json('data/public-media.json');
 for(const prefix of ['/','/en/','/ru/','/ar/'])for(const [route,c] of Object.entries(config)){
 const page=await read('dist'+prefix+route+'/index.html');const nav=page.match(/<nav class="iv-route-guide"[^>]*>[\s\S]*?<\/nav>/)?.[0];assert.ok(nav,route+prefix);assert.equal(page.split('data-iv-route-guide').length,2);assert.equal(page.split('data-iv-reader-tools').length,2);assert.ok(page.includes('/styles/story-films.css?v=5'));
 for(const [target] of c.links){const href=target.startsWith('/')?(prefix==='/'?'':prefix.slice(0,-1))+target:'#'+target;assert.ok(nav.includes('href="'+href+'"'),href);if(!target.startsWith('/'))assert.ok(page.includes('id="'+target+'"'));}
 if(c.first){const film=page.indexOf('id="story-films"');assert.ok(page.indexOf('id="'+c.first+'"')<film,route+' primary before films');}
 if(c.photo){const r=manifest.records.find(x=>x.id===c.photo);assert.ok(page.includes('data-iv-context-image="'+r.id+'"'));assert.ok(page.includes('src="'+r.src+'"'));assert.ok(page.includes('href="'+r.source+'"'));assert.ok((await readFile('dist'+r.src)).length>0);}
 }
});
