// Synthetic only. Real storage shape; no invented learner history.
export function makeScaleFixture({count=10000,reviewCount=1,matureCards=0,matureReviews=24}={}){
 const book={},sessions={},start=1700000000000,day=86400000;
 for(let i=0;i<count;i++){
  const id='scale-card-'+String(i).padStart(5,'0'),h=i%4===0?'你好':'水',skills=i%4===0?['face','meaning','composition']:['face','meaning','assembly'];
  const memorySrs={};
  for(const skill of skills){
   const observations={},n=i<matureCards?matureReviews:reviewCount;
   for(let j=0;j<n;j++){
    const e=[start+j*30*day,'scale-'+i+'-'+skill+'-'+j,j%7===0?1:3,'self-rating'];
    observations[JSON.stringify(e)]=e;
   }
   memorySrs[skill]={base:null,events:[],observations};
  }
  book[id]={h,senseId:id,kind:h.length>1?'word':'character',seen:1,tier:i%4,memoryVersion:1,nextReviewAt:start+day,memoryLegacyDue:start+day,memorySrs};
 }
 for(let i=0;i<100;i++)sessions['scale-session-'+i]={id:'scale-session-'+i,context:{type:'review',ids:[i%15+1]},index:0,page:0,boards:{'0:0':{tiles:Array.from({length:24},(_,j)=>({text:'水',done:j<2})),matched:1,pending:'match',roundToken:'scale-board-'+i}},pendingGrade:'scale-card-00000'};
 return {'hanzi-garden-v1':book,'hanzi-match-navigation-v1':{sessions,lastSession:'scale-session-99'},'hanzi-match-hsk-v1':{done:{}},'hanzi-garden-progress-v2':{xp:10}};
}

// Qualification follows the actual compiled catalogue, including all future
// levels, not just frozen HSK1. Preserve the old minimum and count aliases
// once by canonical identity; use the higher conservative bound.
export function curriculumScaleCount(cardDescriptors,radicals,registry){
 const canonical=registry?new Set(registry.aliases.values()).size:0;
 return Math.max(1000,Math.ceil(Math.max(cardDescriptors.length+radicals.length,canonical)/100)*100);
}
