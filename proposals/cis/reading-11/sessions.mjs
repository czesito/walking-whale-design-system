// No member records. All shifts, names, holds and counts are illustrative.
// Keep the two examples already printed in the English project index.
export const classes=[
 ["A01","07:00","First lengths","North",16,14,0],
 ["B02","07:30","Open practice","South",24,23,1],
 ["A03","08:15","Turns","North",12,10,2],
 ["B04","09:00","Family swim","South",24,18,2],
 ["A05","10:00","First lengths","North",16,15,0],
 ["A06","11:30","Endurance","North",24,21,1],
 ["B07","12:15","Open practice","South",24,24,0],
 ["B08","13:00","Front crawl","South",18,15,0],
 ["A09","14:15","Family swim","North",24,22,1],
 ["B10","15:30","Turns","South",12,9,1],
 ["A11","16:00","Endurance","North",24,19,0],
 ["B12","16:30","First lengths","South",16,12,1],
 ["A13","17:00","Front crawl","North",24,21,2],
 ["B14","17:30","Open practice","South",24,21,0],
 ["A15","18:00","Front crawl","North",24,24,0],
 ["B16","18:30","Endurance","South",24,17,2],
 ["B17","19:00","Family swim","South",24,20,1],
 ["A18","20:00","Open practice","North",24,22,2]
].map(([id,time,title,pool,limit,booked,held])=>({id,time,title,pool,limit,booked,held,reviewed:false}));
export const available=r=>r.limit-r.booked-r.held;
export const offered=r=>available(r)===0?"Full":available(r)===1?"1 left":available(r)+" open";
export const classify=r=>available(r)===0?"full":available(r)===1?"last":"open";
export const byTime=Object.fromEntries(classes.map(r=>[r.time,r]));
