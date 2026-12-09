import test from 'node:test';
import assert from 'node:assert/strict';
import {humanOpening} from './compact-personal-experience.mjs';
const sample='<section class="hero" id="home" data-first-fold-life><div class="hero-copy"><p class="eyebrow">Intro</p><h1 id="home-title">Name</h1><p class="mobile-home-intro">Intro</p><div class="actions"><a data-home-story href="#watch-my-story">Story</a><a data-home-chapters href="#life-chapters">Chapters</a></div></div><figure class="portrait"><img src="/assets/igor-home-portrait-20260712.webp" alt="Original studio portrait"><figcaption>Portrait</figcaption></figure></section>';
for(const l of ['he','en','ru','ar'])test(l+': first film lives in the existing portrait, not in the secondary reel',()=>{
 const html=humanOpening(sample,l);
 const media=html.match(/<figure class="portrait"[^>]*>[\s\S]*?<\/figure>/)?.[0]??'';
 assert.match(media,/data-film-stage/);
 assert.ok(media.includes('https://www.youtube-nocookie.com/embed/fxFAUrb1h0M'));
 assert.ok(media.includes('https://www.youtube.com/watch?v=fxFAUrb1h0M'));
 assert.ok(media.includes('/assets/igor-home-portrait-20260712.webp'));
 assert.ok(media.includes('href="/assets/recordings/life-album-2022-2025.mp4" data-film-local-preview'));
 assert.ok(media.includes('aria-controls="human-reel-player-fxFAUrb1h0M"'));
 assert.equal((html.match(/data-seven-embed="https:\/\/www\.youtube-nocookie\.com\/embed\/fxFAUrb1h0M/g)||[]).length,1);
 assert.equal((html.match(/data-seven-play\b/g)||[]).length,6);
 assert.equal((html.match(/<iframe/g)||[]).length,0);
 assert.ok(html.includes('data-home-story href="#watch-my-story"')&&html.includes('data-home-chapters href="#life-chapters"'));
});
