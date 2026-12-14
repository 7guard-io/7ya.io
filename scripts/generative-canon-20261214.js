(()=>{const root=document.querySelector('[data-gc]');if(!root)return;
const form=root.querySelector('form'),grid=root.querySelector('.gc-grid'),status=root.querySelector('.gc-status'),cards=[...grid.children],copy=JSON.parse(root.dataset.copy);
const themes={all:[],roots:['immigration','jersey'],police:['police'],starton:['starton'],now:['now']};
const params=new URLSearchParams(location.search);let seed=Number(params.get('gcSeed'))||0;seed=Math.max(0,Math.min(999999,Math.trunc(seed)));
form.q.value=(params.get('gcQ')||'').slice(0,100);form.theme.value=Object.hasOwn(themes,params.get('gcTheme'))?params.get('gcTheme'):'all';
const norm=s=>s.normalize('NFKC').toLocaleLowerCase().trim();
function render(){const terms=norm(form.q.value).split(/\s+/).filter(Boolean),tags=themes[form.theme.value]||[],matched=cards.filter(c=>(!tags.length||tags.some(t=>c.dataset.gcTags.split(' ').includes(t)))&&terms.every(t=>norm(c.dataset.gcSearch).includes(t)));
const offset=matched.length?seed%matched.length:0;const selected=matched.slice(offset).concat(matched.slice(0,offset)).slice(0,6);
for(const c of cards)c.hidden=true;for(const c of selected){c.hidden=false;grid.append(c)}status.textContent=selected.length?selected.length+' '+copy.count:copy.empty;
}
function link(){const u=new URL(location.href);u.searchParams.set('gcQ',form.q.value.trim());u.searchParams.set('gcTheme',form.theme.value);u.searchParams.set('gcSeed',String(seed));u.hash='generative-canon';return u.href}
form.addEventListener('submit',e=>{e.preventDefault();seed=0;render()});form.theme.addEventListener('change',()=>{seed=0;render()});
root.querySelector('[data-gc-next]').addEventListener('click',()=>{seed=(seed+1)%1000000;render()});
root.querySelector('[data-gc-share]').addEventListener('click',async()=>{const url=link();try{if(navigator.share){await navigator.share({title:document.title,url});return}await navigator.clipboard.writeText(url);status.textContent=copy.copied}catch(e){if(e.name!=='AbortError')status.textContent=url}});
form.hidden=false;render();

/* MASTER 7: device-local discovery, not a claim of knowledge or completed viewing. */
const locale=(document.documentElement.lang||'he').split('-')[0];
const discoveryCopy={
he:['מסע ההיכרות · MASTER 7','התקדמות לפי פתיחת מקורות מקוריים. פתיחה אינה הוכחת צפייה או ידע. ההתקדמות נשמרת במכשיר בלבד.','שורשים','השכונה','השירות והמשטרה','StartOn','החיים והיצירה','7 מקורות שונים','יצירת מסלול אישי','הורד את המסלול שלי','איפוס התקדמות','נפתחו','מתוך 7 שלבים','המסלול שלך מוכן','MASTER 7 · השלמת מסע הגילוי'],
en:['Discovery journey · MASTER 7','Progress records original source openings, not proof of viewing or knowledge. Saved only on this device.','Roots','Neighborhood','Service & police','StartOn','Life & creativity','7 different sources','Create a personal journey','Download my journey','Reset progress','Sources opened:','of 7 stages','Your journey is ready','MASTER 7 · Discovery complete'],
ru:['Путь знакомства · MASTER 7','Прогресс отмечает открытие первоисточников, а не просмотр или знания. Хранится только на этом устройстве.','Корни','Район','Служба и полиция','StartOn','Жизнь и творчество','7 разных источников','Личный маршрут','Скачать мой маршрут','Сбросить прогресс','Открыто источников:','из 7 этапов','Ваш маршрут готов','MASTER 7 · Путь пройден'],
ar:['رحلة التعارف · MASTER 7','التقدم يسجل فتح المصادر الأصلية وليس إثبات المشاهدة أو المعرفة. يُحفظ على هذا الجهاز فقط.','الجذور','الحي','الخدمة والشرطة','StartOn','الحياة والإبداع','7 مصادر مختلفة','إنشاء رحلة شخصية','نزّل رحلتي','إعادة ضبط التقدم','المصادر المفتوحة:','من 7 مراحل','رحلتك جاهزة','MASTER 7 · اكتملت رحلة الاكتشاف']
};
const dc=discoveryCopy[locale]||discoveryCopy.en, key='7ya.discovery.v1';
const sourceOf=c=>c.querySelector('a[href]').href;
const available=new Map(cards.map(c=>[c.dataset.gcId,c]));
let state={opened:[],exported:false};
try{const raw=JSON.parse(localStorage.getItem(key)||'null');if(raw&&Array.isArray(raw.opened))state={opened:[...new Set(raw.opened.filter(id=>available.has(id)))],exported:raw.exported===true}}catch{}
const persist=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}};
const create=(tag,cls,value)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(value)e.textContent=value;return e};
const panel=create('div','gc-discovery'), heading=create('h3','',dc[0]), intro=create('p','',dc[1]), meter=create('progress','gc-discovery-meter'), summary=create('p','gc-discovery-summary'), steps=create('ol','gc-discovery-steps'), actions=create('div','gc-discovery-actions'), save=create('button','',dc[9]), reset=create('button','',dc[10]);
meter.max=7;meter.setAttribute('aria-label',dc[0]);summary.setAttribute('aria-live','polite');save.type=reset.type='button';
const milestones=dc.slice(2,9).map(label=>{const li=create('li','',label);steps.append(li);return li});
actions.append(save,reset);panel.append(heading,intro,meter,summary,steps,actions);root.insertBefore(panel,grid);
const tags=['immigration','jersey','police','starton','now'];
function refreshDiscovery(){
 const opened=state.opened.map(id=>available.get(id)).filter(Boolean), sources=new Set(opened.map(sourceOf));
 const achieved=[...tags.map(t=>opened.some(c=>c.dataset.gcTags.split(' ').includes(t))),sources.size>=7,state.exported];
 const n=achieved.filter(Boolean).length;
 meter.value=n;summary.textContent=Math.round(n/7*100)+'% · '+n+' '+dc[12]+' · '+dc[11]+' '+sources.size+(n===7?' · '+dc[14]:'');
 milestones.forEach((li,i)=>{li.dataset.done=String(achieved[i]);li.setAttribute('aria-label',(achieved[i]?'✓ ':'○ ')+dc[i+2])});
 save.disabled=!cards.some(c=>!c.hidden);
}
grid.addEventListener('click',e=>{const a=e.target.closest('a[href]'),card=a?.closest('[data-gc-id]');if(!card||!available.has(card.dataset.gcId))return;if(!state.opened.includes(card.dataset.gcId)){state.opened.push(card.dataset.gcId);persist();refreshDiscovery()}});
form.addEventListener('submit',refreshDiscovery);form.theme.addEventListener('change',refreshDiscovery);root.querySelector('[data-gc-next]').addEventListener('click',refreshDiscovery);
save.addEventListener('click',()=>{const selected=[...grid.children].filter(c=>!c.hidden);if(!selected.length)return;const lines=['7YA · '+dc[0],link(),''];for(const c of selected)lines.push(c.querySelector('h3').textContent,sourceOf(c),'');const blob=new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob),a=create('a');a.href=url;a.download='7ya-journey.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);state.exported=true;persist();refreshDiscovery();status.textContent=dc[13]});
reset.addEventListener('click',()=>{state={opened:[],exported:false};persist();refreshDiscovery()});
refreshDiscovery();

/* Source literacy challenge: answers come from the approved public catalog, not AI inference. */
const quizCopy={
he:['אתגר המקורות','חמש שאלות קצרות. בחר את הרשומה המתאימה, ואז בדוק את המקור המקורי.','איזו רשומה עוסקת בילדות, הגירה ושייכות?','איזו רשומה מתעדת חזרה לג׳סי כהן?','איזו רשומה עוסקת בעזיבת המשטרה?','איזו רשומה מציגה חללים אינטראקטיביים לנוער בסיכון?','איזו רשומה מתעדת שיתוף פעולה מוזיקלי עם NAWAN בשם BIZZI?','נכון','התשובה הנכונה','פתח את המקור','לשאלה הבאה','התחל מחדש','תוצאה','השאלות בודקות זיהוי מקורות בלבד.'],
en:['Source challenge','Five short questions. Choose the matching record, then check the original source.','Which record discusses childhood, migration and belonging?','Which record documents returning to Jesse Cohen?','Which record discusses leaving the police?','Which record presents interactive spaces for at-risk youth?','Which record documents the BIZZI music collaboration with NAWAN?','Correct','Correct answer','Open source','Next question','Restart','Result','The questions measure source recognition only.'],
ru:['Проверка источников','Пять коротких вопросов. Выберите подходящую запись, затем проверьте первоисточник.','Какая запись посвящена детству, миграции и принадлежности?','Какая запись посвящена возвращению в Джесси Коэн?','Какая запись посвящена уходу из полиции?','Какая запись представляет интерактивные пространства для подростков группы риска?','Какая запись посвящена музыкальному проекту BIZZI с NAWAN?','Верно','Правильный ответ','Открыть источник','Следующий вопрос','Начать заново','Результат','Вопросы проверяют только распознавание источников.'],
ar:['تحدي المصادر','خمسة أسئلة قصيرة. اختر السجل المناسب ثم تحقق من المصدر الأصلي.','أي سجل يتناول الطفولة والهجرة والانتماء؟','أي سجل يوثق العودة إلى حي جيسي كوهين؟','أي سجل يتناول مغادرة الشرطة؟','أي سجل يعرض مساحات تفاعلية للشباب المعرضين للخطر؟','أي سجل يوثق التعاون الموسيقي BIZZI مع NAWAN؟','صحيح','الإجابة الصحيحة','افتح المصدر','السؤال التالي','ابدأ من جديد','النتيجة','تقيس الأسئلة التعرف على المصادر فقط.']
};
const qc=quizCopy[locale]||quizCopy.en;
const quizIds=['roots','return-interview','police-voice','starton','music-bizzi'];
if(quizIds.every(id=>available.has(id))){
 const quiz=create('div','gc-quiz'), qtitle=create('h3','',qc[0]), qintro=create('p','',qc[1]), qcount=create('p','gc-quiz-count'), question=create('h4',''), choices=create('div','gc-quiz-choices'), feedback=create('div','gc-quiz-feedback'), nextQ=create('button','gc-quiz-next',qc[10]);
 feedback.setAttribute('aria-live','polite');nextQ.type='button';
 quiz.append(qtitle,qintro,qcount,question,choices,feedback,nextQ);panel.append(quiz);
 let qindex=0,score=0,answered=false;
 const titleOf=id=>available.get(id).querySelector('h3').textContent;
 function showQuestion(){
  choices.replaceChildren();feedback.replaceChildren();answered=false;nextQ.hidden=true;
  if(qindex===quizIds.length){qcount.textContent=qc[12]+' · '+score+'/'+quizIds.length;question.textContent=qc[13];nextQ.textContent=qc[11];nextQ.hidden=false;return}
  qcount.textContent=(qindex+1)+' / '+quizIds.length;question.textContent=qc[qindex+2];nextQ.textContent=qc[10];
  const options=[quizIds[qindex],quizIds[(qindex+1)%5],quizIds[(qindex+3)%5]];
  const shift=(qindex+1)%3;options.push(...options.splice(0,shift));
  for(const id of options){const button=create('button','',titleOf(id));button.type='button';choices.append(button);button.addEventListener('click',()=>{
   if(answered)return;answered=true;const correct=id===quizIds[qindex];if(correct)score++;
   for(const child of choices.children)child.disabled=true;button.dataset.answer=correct?'correct':'incorrect';
   const answer=quizIds[qindex], card=available.get(answer), label=create('strong','',correct?qc[7]:qc[8]+': '+titleOf(answer));
   const original=card.querySelector('img'), a=create('a','gc-quiz-source',qc[9]+' ↗');a.href=sourceOf(card);a.target='_blank';a.rel='noopener noreferrer';
   feedback.append(label);if(original){const img=create('img','');img.src=original.src;img.alt=titleOf(answer);img.loading='lazy';feedback.append(img)}feedback.append(a);
   nextQ.hidden=false;
  })}
 }
 nextQ.addEventListener('click',()=>{if(qindex===quizIds.length){qindex=0;score=0}else if(answered)qindex++;showQuestion()});
 showQuestion();
}
})();
