import fs from 'node:fs/promises';
import path from 'node:path';
const copy={
        en:{fallback:"Creator studio",hook:"You didn’t choose what happened. You can choose what you make from it.",lead:"From returning to Jesse Cohen to founding StartOn, Igor put a difficult past to work. Bring something of your own and build a first step.",talk:"Start a conversation",story:"See the original story",notice:"AI grounded in Igor’s public work. It isn’t Igor himself. No personal details needed.",portrait:"Original portrait · Igor Vepretski",alt:"Igor Vepretski",title:"What could you make from this?",view:"Explore a perspective from the story",make:"Turn a difficulty into something to build",create:"Continue to the creator studio",viewPrompt:"What can I learn from Igor’s public story about returning to Jesse Cohen? Separate his documented experience from your interpretation, link to the source, and ask me one relevant question.",makePrompt:"Help me turn a difficult experience into a small creative project that could help someone. Ask one question I can answer without personal details, then help me choose a first concrete step with writing, video, or a simple technology tool."},
        ru:{fallback:"Творческая мастерская",hook:"Прошлое не выбирают. Но можно выбрать, что из него создать.",lead:"Игорь вернулся в Джесси Коэн и основал StartOn. Его опыт стал делом. Возьмите что-то из своей жизни и сделайте первый шаг.",talk:"Начать разговор",story:"Посмотреть историю в оригинале",notice:"ИИ опирается на публичную работу Игоря. Это не сам Игорь. Личные подробности не нужны.",portrait:"Оригинальный портрет · Игорь Вепрецкий",alt:"Игорь Вепрецкий",title:"Что из этого можно создать?",view:"Взглянуть на историю с другой стороны",make:"Превратить трудность в идею для проекта",create:"Перейти в творческую мастерскую",viewPrompt:"Что можно взять из публичной истории Игоря и его возвращения в Джесси Коэн? Отдели источник от интерпретации, дай ссылку и задай один вопрос.",makePrompt:"Помоги превратить непростой опыт в маленький творческий проект, полезный другому человеку. Задай один вопрос без личных подробностей, затем предложи первый конкретный шаг с текстом, видео или простым цифровым инструментом."},
        ar:{fallback:"ورشة الإبداع",hook:"لم تختر ما حدث. لكن يمكنك أن تختار ما تصنعه منه.",lead:"عاد إيغور إلى حي جيسي كوهين وأسّس StartOn. حوّل تجربته إلى عمل. ابدأ بشيء من حياتك وابنِ خطوتك الأولى.",talk:"ابدأ الحوار",story:"شاهد القصة من مصدرها",notice:"ذكاء اصطناعي يستند إلى أعمال إيغور العامة. ليس إيغور نفسه. لا حاجة إلى تفاصيل شخصية.",portrait:"صورة أصلية · إيغور فيبريتسكي",alt:"إيغور فيبريتسكي",title:"ماذا يمكنك أن تصنع من هذه التجربة؟",view:"اكتشف زاوية من القصة",make:"حوّل الصعوبة إلى فكرة قابلة للتنفيذ",create:"انتقل إلى ورشة الإبداع",viewPrompt:"ما الذي يمكن أن أتعلمه من قصة إيغور العامة عن عودته إلى جيسي كوهين؟ ميّز بين المصدر وتفسيرك، وأضف رابط المصدر، ثم اطرح عليّ سؤالاً واحداً.",makePrompt:"ساعدني على تحويل تجربة صعبة إلى مشروع إبداعي صغير يفيد شخصاً آخر. اسألني سؤالاً واحداً لا يتطلب تفاصيل شخصية، ثم ساعدني على اختيار خطوة محددة بالكتابة أو الفيديو أو أداة تقنية بسيطة."},
        he:{fallback:"סדנת היצירה",alt:"איגור ופרצקי",viewPrompt:"מה אפשר ללמוד מהסיפור הציבורי של איגור על החזרה לג׳סי כהן? הפרד בין מה שמתועד לבין הפרשנות שלך, הבא קישור למקור ושאל אותי שאלה אחת.",makePrompt:"עזור לי להפוך חוויה קשה לפרויקט יצירתי קטן שיכול לעזור למישהו. שאל אותי שאלה אחת שאפשר לענות עליה בלי פרטים אישיים, ואז עזור לי לבחור צעד ראשון שאפשר לעשות בכתיבה, בווידאו או בכלי טכנולוגי פשוט."}
};

const esc=x=>String(x).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function localizeBroChat(html, locale) {
  const c=copy[locale];
  if(!c||!html.includes('data-bro-chat'))return html;
  const content=html.replace(/(<(h2|p|a|span|button)\b[^>]*data-bro-copy="([a-z]+)"[^>]*>)[\s\S]*?(<\/\2>)/g,(all,open,tag,key,close)=>c[key]?open+esc(c[key])+close:all)
    .replace(/(<img\b[^>]*data-bro-photo[^>]*alt=")[^"]*"/g,(_all,start)=>start+esc(c.alt)+'"');
  return content.replace(/(data-bro-ask="(view|make)")/g,(_all,tag,key)=>tag+' data-bro-prompt="'+esc(c[key+'Prompt'])+'"');
}

export async function installBroChatCopy(output) {
  for (const locale of ['he','en','ru','ar']) {
    const file=path.join(output,locale==='he'?'':locale,'chat','index.html');
    const html=await fs.readFile(file,'utf8');
    if (!html.includes('data-bro-chat') || html.includes('data-bro-prompt')) throw new Error('Invalid BRO CHAT mount: '+locale);
    await fs.writeFile(file,localizeBroChat(html,locale));
  }
}
