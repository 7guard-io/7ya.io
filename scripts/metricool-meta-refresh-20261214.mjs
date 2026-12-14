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
