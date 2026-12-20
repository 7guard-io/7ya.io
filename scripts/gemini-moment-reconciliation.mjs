// Canonical source identities and publication timestamps reported by Gemini Batch 2
// (YouTube API observations, 2026-12-15). Never infer capture time from publication.
export const momentReconciliation = Object.freeze({
  M06: {
    canonicalId: 'FyWSwDXX47A', publishedAt: '2022-09-20T04:35:24Z',
    source: 'https://www.youtube.com/watch?v=FyWSwDXX47A',
    mirrors: [
      { id: 'NX5NHRfDNUQ', url: 'https://www.youtube.com/watch?v=NX5NHRfDNUQ', publishedAt: '2022-09-22T23:51:35Z' },
      { id: 'zx2JmfcHoL0', url: 'https://www.youtube.com/watch?v=zx2JmfcHoL0' },
      { url: 'https://www.podbean.com/eau/pb-yhr5m-12c1569' }
    ]
  },
  M10: { canonicalId: 'c6ueWxKXNg0', publishedAt: '2023-08-07T11:53:19Z' },
  M16: { canonicalId: 'zKe8u4HdGXE', publishedAt: '2024-08-08T07:08:06Z' },
  M17: { canonicalId: 'qj6HcVSw8_Q', publishedAt: '2025-01-27T10:52:56Z' }
});
export function getMomentIdentity(id) {
  return Object.values(momentReconciliation).find(row => row.canonicalId === id || row.mirrors?.some(m => m.id === id)) || null;
}
export const mirrorLabels = { he:'מקורות נוספים לאותה שיחה', en:'Other sources for the same conversation', ru:'Другие источники той же беседы', ar:'مصادر أخرى للمحادثة نفسها' };
