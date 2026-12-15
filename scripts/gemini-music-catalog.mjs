// Reviewed Gemini handoff: Music_Catalog, provider oEmbed title/ID checks 2026-12-15.
// Public links only. No private Drive references, downloads, or unverified view totals.
// The privacy-held Perach BaMidbar entry is deliberately excluded.
import fs from 'node:fs/promises';
import path from 'node:path';
const rows=[
  [
    "artist",
    "7jbbLh0bQ6P7eSZ6v3JQ4Y",
    "Igor Vepretski",
    "Spotify · artist",
    null
  ],
  [
    "artist",
    "0fgRoQ6PoCHlVCIr8a5d6u",
    "Ido Vepretski",
    "Spotify · artist",
    null
  ],
  [
    "track",
    "3eVSdl8O4f6iTW3z5GnFtC",
    "חצופה",
    "2024 · Spotify",
    "ab67616d00001e02863b7682c162f31e49d8a4f2"
  ],
  [
    "track",
    "2nCRXH0UNhuR7J09qdreaw",
    "אני עידו",
    "2020 · Spotify · Explicit",
    "ab67616d00001e028ccebc7bbcb43a6cd9088f9a"
  ],
  [
    "track",
    "7xIXy5Cg0Y2CkOQz71s8Cn",
    "СупаПорп",
    "2024 · Spotify",
    null
  ],
  [
    "track",
    "0yhqIR9Odwfu0hsekd67xm",
    "BIZZI",
    "2025 · Spotify",
    "ab67616d00001e021619f4b324d05e8a374100b0"
  ],
  [
    "album",
    "3qNdMkJYEriPcnqtJPh9Pp",
    "מת על אקסל",
    "Spotify · release",
    "ab67616d00001e02847c8b316f33ae986b2a686f"
  ],
  [
    "video",
    "H9tn761ou3Y",
    "Kipod · XL",
    "2020 · Kipod",
    null
  ],
  [
    "video",
    "R58T4DQu33w",
    "אני עידו",
    "2020 · YouTube · Explicit",
    null
  ],
  [
    "video",
    "qj6HcVSw8_Q",
    "#PMV EP.2",
    "2025 · YouTube · RU",
    null
  ]
];
const copy={
he:['מוזיקה, קליפים והדהוד','הקלטות ופרופילי אמן רשמיים, לצד פרסומים מהתרבות הדיגיטלית.','למקור','פרופילי אמן','יצירות וקליפים','פרסום חיצוני'],
en:['Music, videos and cultural echoes','Official releases and artist profiles alongside digital culture publications.','Open source','Artist profiles','Releases and videos','External publication'],
ru:['Музыка, клипы и культурный отклик','Официальные релизы, профили артистов и публикации цифровой культуры.','Открыть источник','Профили артистов','Релизы и видео','Внешняя публикация'],
ar:['الموسيقى والفيديو والصدى الثقافي','إصدارات رسمية وصفحات الفنان ومنشورات الثقافة الرقمية.','افتح المصدر','صفحات الفنان','الإصدارات والفيديو','منشور خارجي']
};
// Gemini Music_Screening_Room_v2: link equivalent releases already present in the canonical music archive.
// Use only independently corroborated public video IDs; never expose staging or private Drive URLs.
const linkedVideos=Object.freeze({
 '0yhqIR9Odwfu0hsekd67xm':'jRjZjpqAgEw',
 '3qNdMkJYEriPcnqtJPh9Pp':'2HGMUN2jDwQ',
 '2nCRXH0UNhuR7J09qdreaw':'R58T4DQu33w'
});
const videoLabels={he:'הקליפ המקורי',en:'Original music video',ru:'Оригинальный клип',ar:'الفيديو الموسيقي الأصلي'};
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderGeminiCatalog(locale){
 const [title,intro,open,profiles,releases,external]=copy[locale];
 const card=([kind,id,name,note,art])=>{
 const url=kind==='video'?'https://www.youtube.com/watch?v='+id:'https://open.spotify.com/'+kind+'/'+id;
 const img=kind==='video'?'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg':art?'https://image-cdn-fa.spotifycdn.com/image/'+art:null;
 return '<article data-gemini-media-id="'+id+'">'+(img?'<img src="'+img+'" width="320" height="'+(kind==='video'?240:320)+'" loading="lazy" decoding="async" alt="" referrerpolicy="no-referrer">':'')+'<div><small dir="auto">'+esc(note)+(id==='H9tn761ou3Y'?' · '+external:'')+'</small><h3 dir="auto">'+esc(name)+'</h3><a href="'+url+'" target="_blank" rel="noopener noreferrer">'+open+' ↗</a>'+(linkedVideos[id]?'<a class="gemini-related-video" href="https://www.youtube.com/watch?v='+linkedVideos[id]+'" target="_blank" rel="noopener noreferrer">'+videoLabels[locale]+' ↗</a>':'')+'</div></article>';
 };
 return '<section id="gemini-music-catalog" class="gemini-music-catalog" aria-labelledby="gemini-catalog-title"><header><h2 id="gemini-catalog-title">'+title+'</h2><p>'+intro+'</p></header><h3>'+profiles+'</h3><div class="gemini-catalog-grid">'+rows.filter(r=>r[0]==='artist').map(card).join('')+'</div><h3>'+releases+'</h3><div class="gemini-catalog-grid">'+rows.filter(r=>r[0]!=='artist').map(card).join('')+'</div></section>';
}
const css='<style data-gemini-catalog-css>.gemini-music-catalog{box-sizing:border-box;width:min(1120px,calc(100% - 28px));margin:2rem auto;padding:clamp(14px,3vw,30px);background:#151719;color:#f2f2ee;border:1px solid #414345;border-radius:10px;scroll-margin-top:5rem}.gemini-music-catalog h2,.gemini-music-catalog h3{color:#f2f2ee!important;margin:.6em 0;line-height:1.25}.gemini-music-catalog p,.gemini-music-catalog small{color:#bbb!important}.gemini-catalog-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:12px}.gemini-catalog-grid article{min-width:0;border:1px solid #444;border-radius:6px;overflow:hidden;background:#202224}.gemini-catalog-grid img{width:100%;height:auto;aspect-ratio:1;object-fit:contain;background:#101112;display:block}.gemini-catalog-grid article>div{padding:12px}.gemini-catalog-grid a{display:inline-flex;align-items:center;min-height:44px;color:#e5c28c!important;text-decoration:underline}.gemini-catalog-grid .gemini-related-video{display:flex;width:fit-content;border-block-start:1px solid #444}.gemini-catalog-grid a:focus-visible{outline:2px solid #e5c28c}</style>';
export async function installGeminiCatalog(out){
 for(const locale of Object.keys(copy)){
 const file=path.join(out,locale==='he'?'':locale,'media','index.html');
 const page=await fs.readFile(file,'utf8');
 if(page.includes('id="gemini-music-catalog"')||!page.includes('</main>')||!page.includes('</head>'))throw Error('Gemini catalog mount '+locale);
 // Keep the main narrative first; this is an openly visible, source-linked gallery.
 await fs.writeFile(file,page.replace('</main>',renderGeminiCatalog(locale)+'</main>').replace('</head>',css+'</head>'));
 }
}
