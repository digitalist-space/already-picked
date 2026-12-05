// No visitor-entered strings, personal list contents, search queries or IDs are sent.
export type ShopEvent = "gift_finder_complete"|"guide_open"|"compare_open"|"gift_saved"|"gift_removed"|"retailer_click"|"guide_feedback"|"research_open"|"guide_correction";
export function trackShopEvent(event:ShopEvent, count?:number){
 if(typeof window==="undefined")return false;
 try {
  if(window.localStorage.getItem("alreadypicked.analytics")!=="allowed")return false;
  const w=window as unknown as {gtag?:(...args:unknown[])=>void};
  if(typeof w.gtag!=="function")return false;
  w.gtag("event",event,typeof count==="number"?{item_count:Math.min(100,Math.max(0,Math.trunc(count)))}:{});
  return true;
 }catch{return false;}
}
