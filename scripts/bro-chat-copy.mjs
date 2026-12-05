import fs from 'node:fs/promises';
import path from 'node:path';
const copy={
        en:{fallback:"Creator studio",hook:"I went back to Jesse Cohen to build something I had needed there.",lead:"At first I imagined a room with computers. Then I began to ask what would make a young person want to come back tomorrow. That question still guides me at StartOn. Here, take one hard thing and make something small from it.",talk:"Make something from it",story:"Watch why I went back",notice:"You’re talking with AI grounded in my public work, not with me personally. No personal details needed.",portrait:"Original portrait · Igor Vepretski",alt:"Igor Vepretski",title:"What could you make from this?",view:"Explore a perspective from the story",make:"Start without a preset question",create:"Continue to the creator studio",viewPrompt:"What can I learn from Igor’s public story about returning to Jesse Cohen? Separate his documented experience from your interpretation, link to the source, and ask me one relevant question.",makePrompt:"Help me turn a difficult experience into a small creative project that could help someone. Ask one question I can answer without personal details, then help me choose a first concrete step with writing, video, or a simple technology tool."},
        ru:{fallback:"Творческая мастерская",hook:"Я вернулся в Джесси Коэн, чтобы создать то, чего мне там не хватало.",lead:"Сначала я представлял комнату с компьютерами. Потом спросил себя: что побудит подростка вернуться и завтра? Этот вопрос до сих пор важен для меня в StartOn. Здесь можно взять одну трудность и сделать из неё что-то небольшое.",talk:"Сделать из этого что-то",story:"Посмотреть, почему я вернулся",notice:"Вы говорите с ИИ, который опирается на мою публичную работу, а не со мной лично. Личные подробности не нужны.",portrait:"Оригинальный портрет · Игорь Вепрецкий",alt:"Игорь Вепрецкий",title:"Что из этого можно создать?",view:"Взглянуть на историю с другой стороны",make:"Начать без готового вопроса",create:"Перейти в творческую мастерскую",viewPrompt:"Что можно взять из публичной истории Игоря и его возвращения в Джесси Коэн? Отдели источник от интерпретации, дай ссылку и задай один вопрос.",makePrompt:"Помоги превратить непростой опыт в маленький творческий проект, полезный другому человеку. Задай один вопрос без личных подробностей, затем предложи первый конкретный шаг с текстом, видео или простым цифровым инструментом."},
        ar:{fallback:"ورشة الإبداع",hook:"عدت إلى جيسي كوهين لأبني شيئاً كنت أحتاجه هناك.",lead:"في البداية تخيّلت غرفة فيها حواسيب. ثم سألت نفسي: ما الذي سيجعل الشاب يرغب في العودة غداً؟ ما زال هذا السؤال يوجّهني في StartOn. هنا يمكنك أن تأخذ صعوبة واحدة وتصنع منها شيئاً صغيراً.",talk:"اصنع شيئاً من ذلك",story:"شاهد لماذا عدت",notice:"أنت تتحدث مع ذكاء اصطناعي يستند إلى أعمالي المعلنة، وليس معي شخصياً. لا حاجة إلى تفاصيل شخصية.",portrait:"صورة أصلية · إيغور فيبريتسكي",alt:"إيغور فيبريتسكي",title:"ماذا يمكنك أن تصنع من هذه التجربة؟",view:"اكتشف زاوية من القصة",make:"ابدأ من دون سؤال جاهز",create:"انتقل إلى ورشة الإبداع",viewPrompt:"ما الذي يمكن أن أتعلمه من قصة إيغور العامة عن عودته إلى جيسي كوهين؟ ميّز بين المصدر وتفسيرك، وأضف رابط المصدر، ثم اطرح عليّ سؤالاً واحداً.",makePrompt:"ساعدني على تحويل تجربة صعبة إلى مشروع إبداعي صغير يفيد شخصاً آخر. اسألني سؤالاً واحداً لا يتطلب تفاصيل شخصية، ثم ساعدني على اختيار خطوة محددة بالكتابة أو الفيديو أو أداة تقنية بسيطة."},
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
