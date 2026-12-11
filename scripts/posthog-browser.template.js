/* 7YA PostHog MVP: explicit consent, technical signals only. */
(function () {
  'use strict';
  if (window.SevenAnalytics || location.hostname !== '7ya.io') return;
  const config = __SEVEN_CONFIG__;
  const match = location.pathname.match(/^\/(?:(en|ru|ar|he)\/)?(media|library|create)\/(?:index\.html)?$/);
  if (!match) return;
  const language = match[1] || 'he';
  const section = match[2];
  const events = new Set(['7ya_page_ready','7ya_media_open_requested','7ya_media_load_failed','7ya_native_media_started','7ya_native_media_completed']);
  let consent = false, initialized = false, ready = false, counted = 0;
  function capture(name) {
    if (!consent || !ready || !events.has(name) || counted >= 30) return;
    counted++;
    try { window.posthog.capture(name, { section, language, release: config.release }); } catch (_) { /* analytics never blocks the site */ }
  }
  function beforeSend(event) {
    if (!consent || !event || !events.has(event.event)) return null;
    const p = event.properties || {};
    // Keep only the SDK's anonymous identifier plus coarse technical dimensions.
    event.properties = {distinct_id:p.distinct_id, $process_person_profile:false, section, language, release:config.release};
    return event;
  }
  function start() {
    if (initialized) return;
    initialized = true;
    // Official PostHog HTML bootstrap; not executed until consent.
    !function(t,e){var o,n,p,r;e.__SV||(window.posthog && window.posthog.__loaded)||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}p||((p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",p.onerror=function(){p=null},(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r));var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e}}),Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+".people (stub)"}}),o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
    window.posthog.init(config.token, {
      api_host: config.host, defaults: '2026-08-30',
      person_profiles: 'never', persistence: 'memory',
      autocapture: false, capture_pageview: false, capture_pageleave: false,
      disable_session_recording: true, disable_surveys: true,
      advanced_disable_flags: true, capture_performance: false,
      capture_exceptions: false, before_send: beforeSend,
      loaded: function (client) {
        if (!consent) { client.opt_out_capturing(); return; }
        ready = true; capture('7ya_page_ready');
      }
    });
  }
  window.SevenAnalytics = Object.freeze({
    // Call only from an approved consent control, never from page load alone.
    setConsent: function (granted) {
      if (granted !== true) {
        consent = false; ready = false;
        if (initialized && window.posthog) try { window.posthog.opt_out_capturing(); } catch (_) {}
        return;
      }
      if (consent) return;
      consent = true;
      if (!initialized) { try { start(); } catch (_) {} }
      else if (window.posthog && window.posthog.__loaded) {
        try { window.posthog.opt_in_capturing({captureEventName:false}); ready = true; capture('7ya_page_ready'); } catch (_) {}
      }
    },
    capture: capture
  });
  document.addEventListener('click', function (e) {
    const target = e.target instanceof Element ? e.target.closest('[data-seven-play]') : null;
    if (target && target.getAttribute('aria-expanded') !== 'true') capture('7ya_media_open_requested');
  }, true);
  document.addEventListener('error', function (e) {
    if (e.target instanceof HTMLImageElement || e.target instanceof HTMLMediaElement) capture('7ya_media_load_failed');
  }, true);
  document.addEventListener('play', function (e) {
    if (e.target instanceof HTMLMediaElement) capture('7ya_native_media_started');
  }, true);
  document.addEventListener('ended', function (e) {
    if (e.target instanceof HTMLMediaElement) capture('7ya_native_media_completed');
  }, true);
}());
