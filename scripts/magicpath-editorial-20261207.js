/* Search existing original moments; all links remain intact without JavaScript. */
(() => {
  const section=document.querySelector('.personal-moments');
  const grid=section?.querySelector('.personal-moments-grid');
  if(!grid||section.querySelector('.mosaic-tools'))return;
  const cards=Array.from(grid.querySelectorAll('a.personal-moment'));
  if(!cards.length)return;
  const locale=document.documentElement.lang.split('-')[0];
  const labels={he:['חיפוש ברגעים האישיים','רגעים מוצגים'],en:['Search personal moments','moments shown'],ru:['Поиск по личным моментам','моментов показано'],ar:['ابحث في اللحظات الشخصية','لحظات معروضة']}[locale]||['Search personal moments','moments shown'];
  const controls=document.createElement('div'); controls.className='mosaic-tools';
  const input=document.createElement('input'); input.type='search'; input.placeholder=labels[0];input.setAttribute('aria-label',labels[0]);
  const output=document.createElement('output');output.setAttribute('aria-live','polite');
  controls.append(input,output);grid.before(controls);
  const normalize=value=>value.normalize('NFKC').toLocaleLowerCase().trim();
  const update=()=>{const q=normalize(input.value);let count=0;
    for(const card of cards){const value=normalize(card.textContent+' '+(card.querySelector('img')?.alt||''));card.hidden=!value.includes(q);if(!card.hidden)count++}
    grid.classList.toggle('is-filtered',!!q);output.textContent=count+' / '+cards.length+' '+labels[1];
  };
  input.addEventListener('input',update);update();
})();