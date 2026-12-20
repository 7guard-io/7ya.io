// Dated Metricool observations for exact URLs already in the public owned archive.
export const metaSnapshotDate='2026-12-14';
export const metaMetricSource='Instagram via Metricool';
const rows=[
 ['DgHYVMmgbuz',16791,221,10,1509,30],
 ['Df6R0B_gAf8',2473,42,2,7,2],
 ['DfZteNqAR1n',816,2,0,5,0]
];
const byUrl=new Map(rows.map(([id,views,likes,comments,shares,saves])=>['https://www.instagram.com/reel/'+id+'/',{views,likes,comments,shares,saves}]));
export function refreshReviewedInstagram(row){
 const metrics=byUrl.get(row.url);
 if(row.platform!=='Instagram'||row.owner!==true||!metrics||row.asOf>=metaSnapshotDate)return row;
 const previous=row.asOf&&row.source&&row.metrics?{asOf:row.asOf,source:row.source,metrics:row.metrics}:null;
 return {...row,asOf:metaSnapshotDate,source:metaMetricSource,metrics:{...metrics},...(previous?{previousMetricObservation:previous}:{})};
}
export function refreshInstagramEditorial(row){
 const next=refreshReviewedInstagram({...row,owner:row.relation==='owned',asOf:row.date});
 if(next.source!==metaMetricSource)return row;
 const {views,likes,comments,shares}=next.metrics;
 return {...row,date:next.asOf,source:next.source,primary:'views',metrics:{views,likes,comments,shares}};
}

// Original public Instagram embed previews visually reviewed on 2026-12-14.
// Titles describe the visible frame/audio label only; full playback is not verified.
// Family-themed candidate remains private pending full privacy review.
const reviewedNew=[
 ['DfXJfMjgm95','2026-11-05','ישראלים VS קווקזים',5875,145,8,186,11],
 ['Dfq3FNEgg5V','2026-11-13','קטע עם ״מת על אקסל״',4990,30,0,11,4],
 ['DgJ5pbYg9F-','2026-11-25','קטע מול המיקרופון',4093,364,38,38,9]
];
export function mergeReviewedMetaMedia(rows){
 const all=new Map(rows.map(r=>[r.platform+':'+r.id,r]));
 for(const [id,date,title,views,likes,comments,shares,saves] of reviewedNew){
  const key='Instagram:'+id;
  if(all.has(key))continue;
  const url='https://www.instagram.com/reel/'+id+'/';
  all.set(key,{platform:'Instagram',id,url,title,owner:true,date,asOf:metaSnapshotDate,source:metaMetricSource,metrics:{views,likes,comments,shares,saves},recovery:'reviewed-media',reviewedAt:metaSnapshotDate,reviewScope:'Official public embed preview and account visually verified; full playback unverified',media:{embed:url+'embed/'}});
 }
 return [...all.values()];
}

/** Same approved observations in public social/atlas format, preserving source publication date. */
export function refreshMetaSocialMetric(row){
 if(row.archive_only===true||row.owned!==true)return row;
 const next=refreshReviewedInstagram({...row,owner:row.owned,asOf:row.metric_as_of,source:row.metric_source});
 if(next.asOf!==metaSnapshotDate||next.source!==metaMetricSource||(row.metric_as_of||'')>=metaSnapshotDate)return row;
 return {...row,metric_as_of:next.asOf,metric_source:next.source,metric_display:null,metrics:{...next.metrics}};
}
export function reviewedMetaSocialRecords(){
 return mergeReviewedMetaMedia([]).map(r=>({id:'meta-reviewed-'+r.id,platform:r.platform,url:r.url,title:r.title,date:r.date,publisher:'@igor.vepretski · Instagram',owned:true,kind:'owned_meta_publication',theme:'media',metric_as_of:r.asOf,metric_source:r.source,metrics:{...r.metrics},archive_only:false,source_class:'public-url'}));
}
