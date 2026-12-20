import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { installLifeMediaRoute, collectAchievementScenes, selectRecognitionSource, splitRecognitionPublications, renderAdditionalPublications } from './life-media-route-20261213.mjs';

test('documentary media is outside the collapsed archive in all four languages', async () => {
  const cwd = process.cwd();
  const root = await fs.mkdtemp(path.join(os.tmpdir(), '7ya-visible-media-'));
  const output = path.join(root, 'dist');
  try {
    for (const dir of ['styles','scripts','data','dist/styles','dist/assets','dist/assets/recordings','dist/knowledge','dist/en','dist/ru','dist/ar']) await fs.mkdir(path.join(root,dir), {recursive:true});
    await fs.copyFile(path.join(cwd,'styles/life-media-route-20261213.css'),path.join(root,'styles/life-media-route-20261213.css'));
    await fs.copyFile(path.join(cwd,'scripts/life-media-archive-20261213.js'),path.join(root,'scripts/life-media-archive-20261213.js'));
    const item = {id:'fixture-public',src:'/assets/public.webp',rights:'owned',kind:'photo',caption_en:'Public fixture',sha256:'fixture-hash'};
    const approved = {id:'police-photo',src:'/assets/police.webp',rights:'owned',kind:'photo',source:'https://7ya.io/assets/police.webp',credit:'Personal archive',caption_he:'תצלום משטרה',caption_en:'Police photo',caption_ru:'Фото полиции',caption_ar:'صورة الشرطة',sha256:createHash('sha256').update('approved fixture').digest('hex')};
    const restoredMeta=[['meta-vis-00645','music','https://www.instagram.com/reel/DN05ObZWJzm/'],['meta-vis-00650','now','https://www.instagram.com/p/DXYGb3ZDC5v/'],['meta-vis-00652','music','https://www.instagram.com/reel/DcJpfNAMmm0/']].map(([id,lane,source])=>({id,lane,source,src:'/assets/meta-original-20261211/'+id+'.webp',bytes:'approved original '+id}));
    const restoredRecordings=[
      ['podcast','voice','D8E876SaWpI','D8E876SaWpI.webp'],
      ['radio','voice','KFbjQv243x8','KFbjQv243x8.webp'],
      ['yt-qj6HcVSw8_Q','music','qj6HcVSw8_Q','qj6HcVSw8_Q-reviewed.jpg'],
      ['yt-sJhjAUaNF20','music','sJhjAUaNF20','sJhjAUaNF20-reviewed.jpg']
    ].map(([id,lane,video,file])=>({id,lane,source:'https://www.youtube.com/watch?v='+video,src:'/assets/recordings/'+file,bytes:'reviewed recording fixture '+id}));
    const restoredPosters=[...restoredMeta,...restoredRecordings];
    await fs.writeFile(path.join(root,'data/public-media.json'),JSON.stringify({records:[
      ...restoredPosters.map(r=>({...approved,id:r.id,src:r.src,source:r.source,rights:'external-citation',kind:'video',representation:'original-publication-poster',sha256:createHash('sha256').update(r.bytes).digest('hex')})),
      approved,
      {...approved,id:'meta-vis-00657',src:'/assets/meta-original-20261211/meta-vis-00657.webp',kind:'video',representation:'original-publication-poster',source:'https://www.instagram.com/reel/Cy9Fhw7Md7o/',sha256:createHash('sha256').update('social poster fixture').digest('hex')},
      {...approved,id:'starton-tv-cover-1',src:'/assets/tv-cover.webp',kind:'document',source:'https://starton.org.il/example-cover.png',sha256:createHash('sha256').update('original cover fixture').digest('hex')},
      {...approved,id:'legacy-public-reception',src:'/assets/public-reception.webp',source:'https://7ya.io/assets/public-reception.webp',sha256:createHash('sha256').update('public reception fixture').digest('hex')},
      {...approved,id:'legacy-service-portrait',src:'/assets/tampered.webp',source:'https://7ya.io/assets/tampered.webp',sha256:'a'.repeat(64)},
      {...approved,id:'starton-president-hall',src:'/assets/withheld.webp',source:'https://7ya.io/assets/withheld.webp',rights:'private'},
      item,
      {...item,id:'fixture-duplicate',src:'/assets/duplicate.webp'},
      {...item,id:'fixture-private',src:'/assets/private.webp',rights:'private',sha256:'private'},
      {...item,id:'fixture-escape',src:'/assets/../outside.webp',sha256:'escape'},
      {...item,id:'fixture-missing',src:'/assets/missing.webp',sha256:'missing'}
    ]}));
    const achievements=[{"id":"achievement-20261210-1","name":"academic-results.png","chapter":"research"},{"id":"academic-reference","name":"academic-reference.webp","chapter":"research"},{"id":"academic-courses-1","name":"academic-courses-1.webp","chapter":"research"},{"id":"academic-courses-2","name":"academic-courses-2.webp","chapter":"research"},{"id":"jolt-dm","name":"jolt-dm.webp","chapter":"now"},{"id":"jolt-meta","name":"jolt-meta.webp","chapter":"now"},{"id":"jolt-google","name":"jolt-google.webp","chapter":"now"},{"id":"achievement-20261210-3","name":"municipal-role.webp","chapter":"service"},{"id":"achievement-20261210-2","name":"professional-recommendation.webp","chapter":"service"}];
    await fs.mkdir(path.join(output,'assets/achievement-evidence-20261210'),{recursive:true});
    const publicDocs={classification:'PUBLIC_REDACTED_EXCERPTS',records:[]};
    for(const item of achievements){
      const sourceLink='/assets/achievement-evidence-20261210/'+item.name;
      const bytes='public redacted fixture '+item.id;
      await fs.writeFile(path.join(output,sourceLink.slice(1)),bytes);
      publicDocs.records.push({id:item.id,sourceLink,status:'DOCUMENTED',sha256:createHash('sha256').update(bytes).digest('hex')});
    }
    await fs.writeFile(path.join(root,'data/achievement-evidence-20261210.json'),JSON.stringify(publicDocs));
    await fs.mkdir(path.join(output,'assets/us-archive-20261209'),{recursive:true});
    await fs.writeFile(path.join(output,'assets/us-archive-20261209/times-square-761.webp'),'cleared archive fixture');
    assert.equal((await collectAchievementScenes(output,{...publicDocs,classification:'PRIVATE'})).length,0);
    assert.equal((await collectAchievementScenes(output,{...publicDocs,records:publicDocs.records.map(r=>({...r,sha256:'a'.repeat(64)}))})).length,0);
    assert.equal((await collectAchievementScenes(output,publicDocs,new Set(publicDocs.records.map(r=>r.sourceLink)))).length,0);
    await fs.writeFile(path.join(output,'outside.webp'),'fixture');
    await fs.writeFile(path.join(output,'assets/police.webp'),'approved fixture');
    await fs.mkdir(path.join(output,'assets/meta-original-20261211'),{recursive:true});
    await fs.writeFile(path.join(output,'assets/meta-original-20261211/meta-vis-00657.webp'),'social poster fixture');
    for(const r of restoredPosters)await fs.writeFile(path.join(output,r.src.slice(1)),r.bytes);
    await fs.writeFile(path.join(output,'assets/tv-cover.webp'),'original cover fixture');
    await fs.writeFile(path.join(output,'assets/public-reception.webp'),'public reception fixture');
    await fs.writeFile(path.join(output,'assets/tampered.webp'),'modified fixture');
    await fs.writeFile(path.join(output,'assets/withheld.webp'),'approved fixture');
    for (const name of ['public','duplicate','private']) await fs.writeFile(path.join(output,'assets',name+'.webp'),'fixture');
    for (const locale of ['','en','ru','ar']) {
      await fs.writeFile(path.join(output,locale,'index.html'),'<html><head></head><body><main><section id="home"><nav><section class="cinematic-gateway"></section></nav></section><section class="first-person-video"></section><section class="personal-moments"></section><details class="home-deep-archive" data-home-deep-archive><summary>Archive</summary><section class="story" id="story"></section></details></main></body></html>');
    }
    await fs.writeFile(path.join(output,'assets/recordings/U2d_hulZAC0.webp'),'fixture');
    await fs.writeFile(path.join(output,'assets/recordings/Fixture001C.webp'),'fixture');
    await fs.writeFile(path.join(output,'knowledge/master-public-record-20260918.json'),JSON.stringify({records:[
      {title:'כותרת ההקלטה המקורית',url:'https://www.youtube.com/watch?v=U2d_hulZAC0',political:false},
      {title:'Duplicate recording fixture',url:'https://youtu.be/U2d_hulZAC0',political:false},
      {title:'Excluded recording fixture',url:'https://www.youtube.com/watch?v=Fixture001C',political:false},
      {title:'Missing poster fixture',url:'https://www.youtube.com/watch?v=pGABP5n6DnM',political:false}
    ]}));
    await fs.mkdir(path.join(root,'knowledge'), {recursive:true});
    for (const name of ['reviewed-media-chapters-20261208.json','reviewed-public-media-expansion-20261208.json','master-public-record-20260918.json','verified-public-media-20261204.json','impact-public-posts-20261205.json']) {
      await fs.writeFile(path.join(root,'knowledge',name),JSON.stringify({records:[]}));
    }
    // Use real reviewed public records to exercise the complete generated lane, not only selectors.
    const releaseIds=['DUtryxIDLQ2','DZxDp1UAO0k','4LjSps93LnMe1c1uYIfb2L','6Lay9tA6tw7YeCAuighg9L','1724569427'];
    const videoIds=['2Z0dnj9eWa4','1Ml7kPWNU7w','c6ueWxKXNg0','weuWv0tBt1U','ZRrVRuSF4cA','s2cFUpNkVkI','RNWrGvipAqY','M25mWyG7TLg'];
    for(const [name,ids] of [
      ['reviewed-media-chapters-20261208.json',releaseIds],
      ['reviewed-public-media-expansion-20261208.json',releaseIds],
      ['impact-public-posts-20261205.json',videoIds]
    ]){
      const real=JSON.parse(await fs.readFile(path.join(cwd,'knowledge',name),'utf8')).records;
      await fs.writeFile(path.join(root,'knowledge',name),JSON.stringify({records:real.filter(row=>ids.includes(row.id))}));
    }
    await fs.writeFile(path.join(root,'knowledge','social-corpus-20260918.json'),JSON.stringify({moments:[{id:'facebook-russian-identity-statusim-2023',title:'Public source fixture',platform:'Facebook',url:'https://www.facebook.com/example/posts/12345',owned:false,archive_only:false},{id:'facebook-left-police-20230701',title:'Private source fixture',platform:'Facebook',url:'https://www.facebook.com/example/posts/67890',owned:true,archive_only:true}]}));
    process.chdir(root);
    await installLifeMediaRoute(output);
    await installLifeMediaRoute(output);
    for (const locale of ['','en','ru','ar']) {
      const html = await fs.readFile(path.join(output,locale,'index.html'),'utf8');
      const route = html.indexOf('data-life-media-route id=');
      const archive = html.indexOf('<details class="home-deep-archive"');
      assert.ok(route >= 0 && route < archive, 'visible route must precede details: '+locale);
      assert.equal((html.match(/data-life-media-route id=/g)||[]).length,1);
      assert.ok(html.indexOf('class="first-person-video"') < route && route < html.indexOf('class="personal-moments"'), 'album follows the story film and precedes secondary collections: '+locale);
      assert.match(html,/data-archive-id="fixture-public"/);
      const service = html.split('id="life-media-service"')[1]?.split('</section>')[0];
      assert.ok(service?.includes('src="/assets/police.webp"'),locale+' approved photo promoted to service');
      assert.ok(service.includes('src="/assets/us-archive-20261209/times-square-761.webp"'),locale+' cleared US portrait promoted to service and travel');
      for(const item of achievements){
        const chapter=html.split('id="life-media-'+item.chapter+'"')[1]?.split('</section>')[0];
        const src='/assets/achievement-evidence-20261210/'+item.name;
        assert.ok(chapter?.includes('src="'+src+'"')&&chapter.includes('href="https://7ya.io'+src+'"'),locale+' '+item.id+' visible and linked');
        assert.equal(html.split('src="'+src+'"').length-1,1);
        const card=chapter.split('<article class="life-media-scene"').find(part=>part.includes('src="'+src+'"'));
        assert.ok(card?.startsWith(' data-life-document>'),locale+' '+item.id+' must use uncropped document presentation');
      }
      assert.equal((html.match(/src="\/assets\/police\.webp"/g)||[]).length,1);
      assert.ok(!service.includes('/assets/tampered.webp'));
      assert.ok(!html.includes('/assets/withheld.webp'));
      for(const r of restoredPosters){
        const chapter=html.split('id="life-media-'+r.lane+'"')[1]?.split('</section>')[0];
        assert.ok(chapter?.includes('src="'+r.src+'"')&&chapter.includes('href="'+r.source+'"'),locale+' restored '+r.id);
        assert.equal(html.split('src="'+r.src+'"').length-1,1,locale+' no duplicate '+r.id);
      }
      const voice=html.split('id="life-media-voice"')[1]?.split('</section>')[0];
      assert.ok(voice?.includes('src="/assets/meta-original-20261211/meta-vis-00657.webp"') && voice.includes('href="https://www.instagram.com/reel/Cy9Fhw7Md7o/"'),locale+' original social preview visible');
      assert.equal(html.split('src="/assets/meta-original-20261211/meta-vis-00657.webp"').length-1,1);
      for (const [lane,asset,source] of [['starton','tv-cover.webp','https://starton.org.il/example-cover.png'],['now','public-reception.webp','https://7ya.io/assets/public-reception.webp']]) {
        const chapter=html.split('id="life-media-'+lane+'"')[1]?.split('</section>')[0];
        assert.ok(chapter?.includes('src="/assets/'+asset+'"') && chapter.includes('href="'+source+'"'),locale+' original scene in '+lane);
        assert.equal(html.split('src="/assets/'+asset+'"').length-1,1);
      }
      assert.match(html,/data-life-publication="facebook-russian-identity-statusim-2023"/);
      for(const [lane,ids] of [
        ['music',['4LjSps93LnMe1c1uYIfb2L','6Lay9tA6tw7YeCAuighg9L','1724569427']],
        ['impact',['DUtryxIDLQ2','DZxDp1UAO0k']],
        ['starton',videoIds.slice(0,3)],
        ['origin',videoIds.slice(3,5)],
        ['service',videoIds.slice(5,6)],
        ['music',videoIds.slice(6)]
      ]){
        const chapter=html.split('id="life-media-'+lane+'"')[1]?.split('</section>')[0];
        assert.ok(chapter,locale+' '+lane);
        for(const id of ids){
          assert.ok(chapter.includes('data-life-publication="'+id+'"'),locale+' '+id+' must appear in its visible chapter');
          assert.equal(html.split('data-life-publication="'+id+'"').length-1,1,locale+' '+id+' must occur only once');
        }
        assert.doesNotMatch(chapter,/<iframe\b/);
      }
      assert.doesNotMatch(html,/Private source fixture/);
      assert.match(html,/<span data-ya-original lang="en" dir="auto">Public source fixture<\/span>/);
      assert.doesNotMatch(html,/data-archive-id="fixture-(duplicate|private|missing|escape)"/);
      assert.ok(html.includes('</nav></section><nav class="life-visitor-routes"'), 'portal follows the whole hero');
      const matches = [...html.matchAll(/<img src="\/assets\/recordings\/U2d_hulZAC0.webp" alt="([^"]+)"/g)];
      assert.equal(matches.length, 1, locale + ' exact approved poster, once');
      assert.match(matches[0][1], {'':/כותרת ההקלטה המקורית/, en:/at risk/, ru:/риска/, ar:/للخطر/}[locale]);
      if (locale) assert.ok(!html.includes('כותרת ההקלטה המקורית'));
      assert.ok(html.includes('href="/assets/public.webp"'));
      assert.doesNotMatch(html,/Duplicate recording fixture|Excluded recording fixture|Missing poster fixture/);
      assert.match(html,/life-media-archive-20261213\.js\?v=8/);
    }
    // Even an approved poster is ineligible when the current public record changes scope.
    await fs.writeFile(path.join(output,'assets/recordings/pGABP5n6DnM.webp'),'fixture');
    await fs.writeFile(path.join(output,'knowledge/master-public-record-20260918.json'),JSON.stringify({records:[
      {title:'Restricted',url:'https://youtu.be/pGABP5n6DnM',political:true}
    ]}));
    await fs.writeFile(path.join(output,'index.html'),'<html><head></head><body><main><section id="home"></section><details data-home-deep-archive></details></main></body></html>');
    await installLifeMediaRoute(output);
    assert.ok(!(await fs.readFile(path.join(output,'index.html'),'utf8')).includes('pGABP5n6DnM'));
  } finally {
    process.chdir(cwd);
    await fs.rm(root,{recursive:true,force:true});
  }
});


test('home reframe preserves nested public-feed subscription in personal moments in all locales', async () => {
  const { installPersonalLifeRoute } = await import('./home-journey-reset-20261213.mjs');
  const { topLevelChildren } = await import('./compact-personal-experience.mjs');
  const output = await fs.mkdtemp(path.join(os.tmpdir(), '7ya-nested-moments-'));
  const moments = '<section class="personal-moments"><div><section data-public-feed-subscription><p>Feed</p></section><p>After feed</p></div></section>';
  const fold = '<details class="seven-compact-fold"><summary>Archive</summary><section id="story"></section></details>';
  const wrapped = '<details class="seven-compact-fold"><summary>Moments</summary><div class="seven-compact-content">'+moments+'</div></details>';
  try {
    for (const dir of ['styles','en','ru','ar']) await fs.mkdir(path.join(output,dir), {recursive:true});
    for (const locale of ['','en','ru','ar']) {
      await fs.writeFile(path.join(output,locale,'index.html'),'<html><head></head><body><main><section id="home"><nav><section>Hero</section></nav></section><nav class="life-album-index"></nav><section class="first-person-video"></section>'+(locale?wrapped:moments)+fold+'<section id="preserved"></section></main></body></html>');
    }
    await installPersonalLifeRoute(output);
    for (const locale of ['','en','ru','ar']) {
      const html = await fs.readFile(path.join(output,locale,'index.html'),'utf8');
      const main = html.match(/<main>([\s\S]*?)<\/main>/)[1];
      const children = topLevelChildren(main);
      const match = children.find(({opening}) => opening.includes('class="personal-moments"'));
      assert.ok(match, locale + ': moments remain top-level');
      assert.equal(main.slice(match.start,match.end), moments);
      assert.equal((main.match(/data-public-feed-subscription/g)||[]).length,1);
      const archive = children.find(({opening}) => opening.includes('data-home-deep-archive'));
      assert.ok(archive && main.slice(archive.start,archive.end).includes(fold));
      assert.ok(children.some(({opening}) => opening.includes('id="preserved"')));
    }
  } finally {
    await fs.rm(output,{recursive:true,force:true});
  }
});


test('photo viewer enhances only local existing scene assets and retains source access', async () => {
  const runtime = await fs.readFile(path.join(process.cwd(),'scripts/life-media-archive-20261213.js'),'utf8');
  const style = await fs.readFile(path.join(process.cwd(),'styles/life-media-route-20261213.css'),'utf8');
  assert.match(runtime,/\.life-media-scene > \.life-media-card/);
  assert.match(runtime,/dialog\.showModal\(\)/);
  assert.match(runtime,/source\.href=item\.card\.href/);
  assert.match(runtime,/opener\?\.focus\(\)/);
  assert.match(runtime,/group=entries\.filter\(item=>item\.lane===entry\.lane\)/);
  assert.match(style,/\.life-photo-full\{[^}]*object-fit:contain/);
});

test('album player opens, closes, switches, rejects unsafe URLs and retains source fallback', async () => {
  const {runInNewContext}=await import('node:vm');
  const {renderAdditionalPublications}=await import('./life-media-route-20261213.mjs');
  const source=await fs.readFile(path.join(process.cwd(),'scripts/life-media-archive-20261213.js'),'utf8');
  const runtime=source.slice(source.indexOf('let activeLifePlayer=null;'),source.indexOf('/* Browse the already-rendered'));
  const make=(url)=>{let frame=null,click;const button={textContent:'Open',dataset:{lifePublicationPlayer:url,playerClose:'Close'},attrs:{'aria-expanded':'false'},addEventListener:(name,fn)=>{click=fn},closest:()=>card,setAttribute(k,v){this.attrs[k]=v},insertAdjacentElement(_,f){frame=f;f.remove=()=>{frame=null}}};const card={querySelector:s=>s==='iframe'?frame:{textContent:'Film'}};return {button,card,click:()=>click(),frame:()=>frame}};
  const a=make('https://www.youtube-nocookie.com/embed/C_gIXXaeasI'),b=make('https://www.tiktok.com/player/v1/7704679704673996053'),bad=make('https://example.invalid/embed/unsafe');
  let created=0;
  runInNewContext(runtime,{URL,document:{querySelectorAll:()=>[a.button,b.button,bad.button],createElement:()=>{created++;return {setAttribute(){}}}}});
  assert.equal(created,0);a.click();assert.equal(a.button.attrs['aria-expanded'],'true');assert.equal(a.button.textContent,'Close');assert.ok(a.frame());assert.equal(a.frame().referrerPolicy,'strict-origin-when-cross-origin');bad.click();assert.ok(a.frame());assert.equal(created,1);b.click();assert.equal(a.frame(),null);assert.equal(a.button.textContent,'Open');assert.equal(a.button.attrs['aria-expanded'],'false');assert.ok(b.frame());assert.equal(b.frame().referrerPolicy,'no-referrer');b.click();assert.equal(b.frame(),null);assert.equal(b.button.attrs['aria-expanded'],'false');b.click();assert.ok(b.frame());assert.equal(created,3);
  for(const locale of ['he','en','ru','ar']){
    const html=renderAdditionalPublications(locale,[{id:'example',title:'Example',platform:'YouTube',href:'https://www.youtube.com/watch?v=C_gIXXaeasI',player:'https://www.youtube-nocookie.com/embed/C_gIXXaeasI'}]);
    assert.match(html,/aria-expanded="false" data-player-close="[^"]+"/);assert.match(html,/href="https:\/\/www.youtube.com\/watch\?v=C_gIXXaeasI"/);assert.doesNotMatch(html,/<iframe/);
  }
});


test('promoted chapter films retain exact sources, dated metrics and deduplicate URL aliases', async () => {
  const {selectFurtherVideos,renderAdditionalPublications}=await import('./life-media-route-20261213.mjs');
  const rows=JSON.parse(await fs.readFile(path.join(process.cwd(),'knowledge','impact-public-posts-20261205.json'),'utf8')).records;
  const ids=['weuWv0tBt1U','ZRrVRuSF4cA','s2cFUpNkVkI','RNWrGvipAqY','M25mWyG7TLg'];
  const records=rows.filter(row=>ids.includes(row.id));
  const items=selectFurtherVideos([...records,...records],new Set());
  assert.equal(items.length,5);
  for(const item of items){
    assert.equal(item.href,'https://www.youtube.com/watch?v='+item.id);
    assert.equal(item.image,'https://i.ytimg.com/vi/'+item.id+'/hqdefault.jpg');
    assert.equal(item.player,'https://www.youtube-nocookie.com/embed/'+item.id);
    if(item.id==='s2cFUpNkVkI')assert.equal(item.views,null);
    else assert.match(item.observed,/^2026-12-0[56]$/);
  }
  assert.equal(selectFurtherVideos(records,new Set(['https://youtu.be/weuWv0tBt1U','https://www.youtube.com/shorts/ZRrVRuSF4cA'])).length,3);
  assert.equal(selectFurtherVideos(records.map(row=>({...row,archive_only:true})),new Set()).length,0);
  assert.equal(selectFurtherVideos(records.map(row=>({...row,political:true})),new Set()).length,0);
  assert.equal(selectFurtherVideos(records.map(row=>({...row,url:'https://example.invalid/'+row.id})),new Set()).length,0);
  for(const locale of ['he','en','ru','ar']){
    const html=renderAdditionalPublications(locale,items);
    assert.equal((html.match(/data-life-publication="/g)||[]).length,5);
    assert.equal((html.match(/data-life-publication-player=/g)||[]).length,5);
    assert.doesNotMatch(html,/<iframe\b/);
  }
});


test('recognition highlights retain exact sources without duplicating or embedding unreviewed family footage',()=>{
  const row={id:'DMG-080',url:'https://www.youtube.com/shorts/xQBFuu5qE6E',platform:'YouTube Shorts',source_class:'public-url',archive_only:false,political:false,relationship:'owned Short created from Igor’s source',title:'אבא רוסי'};
  const [source]=selectRecognitionSource([row],new Set());
  assert.equal(source.href,row.url);
  assert.equal(source.image,'');
  assert.equal(source.player,'');
  assert.equal(selectRecognitionSource([row],new Set(['https://www.youtube.com/watch?v=xQBFuu5qE6E'])).length,0);
  assert.equal(selectRecognitionSource([{...row,archive_only:true}],new Set()).length,0);
  assert.equal(selectRecognitionSource([{...row,political:true}],new Set()).length,0);
  assert.equal(selectRecognitionSource([{...row,url:'https://example.com/xQBFuu5qE6E'}],new Set()).length,0);
  const semion={id:'DZxDp1UAO0k',chapter:'impact'},other={id:'other',chapter:'music'},caucasus={id:'tiktok-public-7704679704673996053',chapter:'impact'};
  const {featured,remaining}=splitRecognitionPublications([other,caucasus,semion,source]);
  assert.deepEqual(featured.map(x=>x.id),[source.id,semion.id,caucasus.id]);
  assert.deepEqual(remaining,[other]);
  for(const locale of ['he','en','ru','ar']){
    const html=renderAdditionalPublications(locale,[source],'Recognition');
    assert.match(html,/data-life-publication="DMG-080"/);
    assert.match(html,/https:\/\/www\.youtube\.com\/shorts\/xQBFuu5qE6E/);
    assert.doesNotMatch(html,/<img|<iframe|data-life-publication-player|<time/);
  }
});
