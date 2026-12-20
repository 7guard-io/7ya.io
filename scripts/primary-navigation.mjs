// The same personal-world navigation, on every standard public route.
const labels = {
  he:['ניווט ראשי','ראשי','הסיפור שלי','מסע החיים','StartOn','מדיה','השפעה','מחקר','צ׳אט AI','דברו איתי'],
  en:['Primary navigation','Home','My story','Life journey','StartOn','Media','Impact','Research','AI chat','Contact'],
  ru:['Основная навигация','Главная','Моя история','Жизненный путь','StartOn','Медиа','Отклик','Исследования','ИИ-чат','Связаться'],
  ar:['التنقل الرئيسي','الرئيسية','قصتي','رحلة الحياة','StartOn','الوسائط','الأثر','الأبحاث','محادثة الذكاء الاصطناعي','تواصل معي'],
};
const locales=['he','en','ru','ar'];
const routePath=(locale,route='')=>(locale==='he'?'/':`/${locale}/`)+(route?`${route}/`:'');
const destinations=['','igor-vepretski','journey','starton','media','influence','research','chat','contact'];
export function primaryNavigation(locale,route='') {
  const c=labels[locale]||labels.he;
  const links=destinations.map((destination,index)=>`<a href="${routePath(locale,destination)}"${destination==='contact'?' class="seven-human-nav-cta"':''}${route===destination?' aria-current="page"':''}>${c[index+1]}</a>`).join('');
  const languageLinks=locales.map(lang=>`<a href="${routePath(lang,route)}" lang="${lang}" dir="${lang==='he'||lang==='ar'?'rtl':'ltr'}"${lang===locale?' aria-current="true"':''}>${{he:'עברית',en:'EN',ru:'RU',ar:'العربية'}[lang]}</a>`).join('');
  return `<nav class="seven-human-nav" data-seven-human-nav aria-label="${c[0]}">${links}<span class="seven-language-switch" data-seven-languages>${languageLinks}</span></nav>`;
}
