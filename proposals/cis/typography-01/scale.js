// Apply defaults only while drawing. The questionnaire state never sees them.
const families={
  display:["Marcellus",400,"normal"],body:["Libre Baskerville",400,"normal"],
  strong:["Libre Baskerville",600,"normal"],italic:["Libre Baskerville",400,"italic"],
  ui:["Inter",400,"normal"],mono:["IBM Plex Mono",400,"normal"]
};
const ladder={
  compact:[[30,24,20],[40,30,23]],
  measured:[[34,26,21],[48,34,25]],
  pronounced:[[38,30,24],[56,40,28]]
};
const round=v=>+v.toFixed(3);
const em=v=>v===0?"0":(v>0?"+":"−")+Math.abs(v)+" em";
const px=v=>round(v)+" px";
const ratio=v=>v.toFixed(2)+" 倍";
const role=(font,size,line,track=0)=>({font,size,line,track});
function makeChoices(evaluate,raw={},override={}){
  // Re-evaluate after every change so previewing a later option can never
  // reference an unavailable setting, even on an otherwise blank form.
  const effective=evaluate({...raw,...override});
  const actual={};
  for(const id of effective.visible){
    const value=effective.answers[id][0];
    if(artistic(byQuestion[id],value))actual[id]=value;
  }
  const used={...actual};
  let s=evaluate(used);
  for(const q of items){
    if(!s.visible.includes(q.id)||s.answers[q.id].length)continue;
    used[q.id]=recommend(q,s);
    s=evaluate(used);
  }
  const cfg=Object.fromEntries(s.visible.map(k=>[k,s.answers[k][0]]));
  return {cfg,temporary:effective.visible.filter(k=>!actual[k]),actual};
}
function resolveType(v,wide){
  const wi=wide?1:0;
  const [h1,h2,h3]=ladder[v.scale][wi];
  const add=({same:[0,0],opening:[8,16],monument:[14,26]})[v.display][wi];
  const track=({tight:-.015,native:0,airy:.02})[v.headTrack];
  const hline=({close:1.10,regular:1.18,loose:1.26})[v.headLine];
  const heading=s=>role("display",s,hline,track);
  const opening=add===0?heading(h1):role("display",h1+add,
    ({tight:1.02,even:1.10,open:1.18})[v.displayLine],
    ({old:-.03,close:-.01,zero:0})[v.displayTrack]);
  const bs=({small:16,book:17,large:18})[v.body];
  const bt=({close:-.01,native:0,open:.015})[v.bodyTrack];
  const body=role("body",bs,locked.leading.lineHeight,bt);
  const lead=v.lead==="plain"?body:role("body",bs+(v.lead==="step"?2:4),
    ({tight:1.34,middle:1.46,open:1.56})[v.leadLine],bt);
  const quote=v.quote==="inside"?body:role(v.quote==="book"?"body":"display",
    v.quote==="book"?bs+(wide?8:5):(wide?36:27),
    (v.quote==="book"?{close:1.22,middle:1.36,loose:1.50}:{close:1.08,middle:1.20,loose:1.32})[v.quoteLine],
    v.quote==="book"?bt:track);
  const section=({close:[24,8],middle:[36,12],open:[48,16]})[v.sectionGap];
  const measure=({narrow:44,reading:52,wide:60})[v.measure];
  const ps=({little:.6,space:1,indent:0})[v.paragraph];
  const minor=role("strong",bs+(v.minor==="block"?1:0),v.minor==="inline"?locked.leading.lineHeight:1.35,bt);
  const cs=({small:13,normal:14,large:15})[v.caption];
  const caption=role("ui",cs,({tight:1.35,middle:1.48,loose:1.60})[v.captionLine]);
  const index=role("mono",cs+({below:-1,match:0,above:1})[v.index],1.4);
  const kicker=role("mono",13,1.4,({neutral:0,slight:.06,wide:.06})[v.kickerTrack]||0);
  return {v,wide,opening,h1:heading(h1),h2:heading(h2),h3:heading(h3),body,lead,minor,quote,measure,
    paragraph:bs*ps,indent:v.paragraph==="indent"?bs*1.25:0,caption,index,kicker,
    labelTrack:v.kickerTrack==="wide"?.14:kicker.track,section,
    join:({close:12,normal:20,wide:32})[v.openingGap],
    emphasis:({plain:"body",italic:"italic",bold:"strong"})[v.emphasis]};
}
function detail(q,v,wide){
  const s=resolveType(v,wide),other=resolveType(v,!wide);
  const leading=r=>ratio(r.line)+" · "+px(r.size*r.line);
  const both=(size,size2)=>"窄 "+(wide?size2:size)+" ／ 寬 "+(wide?size:size2)+" px";
  const option=q.options.find(opt=>opt.id===v[q.id]);
  if(!option)return "";
  switch(q.id){
    case "scale":{
      const trio=u=>[u.h1.size,u.h2.size,u.h3.size].join(" / ");
      return both(trio(s),trio(other));
    }
    case "display":return both(s.opening.size,other.opening.size);
    case "displayTrack":return em(s.opening.track);
    case "displayLine":return ratio(s.opening.line);
    case "headTrack":return em(s.h1.track);
    case "headLine":return ratio(s.h1.line);
    case "body":return px(s.body.size)+" · 行高 "+px(s.body.line*s.body.size);
    case "bodyTrack":return em(s.body.track);
    case "measure":return s.measure+" ch · 約 "+px(Math.round(measureWidth(s)));
    case "paragraph":return s.indent?"首行 1.25 em · 段距 0":(s.paragraph/s.body.size).toFixed(1)+" em · "+px(s.paragraph);
    case "lead":return s.lead===s.body?"正文 "+px(s.body.size):px(s.lead.size);
    case "leadLine":return leading(s.lead);
    case "openingGap":return px(s.join);
    case "sectionGap":return "章名前 "+s.section[0]+" ／ 後 "+s.section[1]+" px";
    case "kickerTrack":return v.kickerTrack==="wide"?"編號 +0.06 ／ 分類 +0.14 em":em(s.kicker.track);
    case "quote":return v.quote==="inside"?px(s.body.size):families[s.quote.font][0]+" · "+both(s.quote.size,other.quote.size);
    case "quoteLine":return ratio(s.quote.line);
    case "caption":return px(s.caption.size);
    case "captionLine":return leading(s.caption);
    case "index":return "編號 "+s.index.size+" ／ 圖說 "+s.caption.size+" px";
    case "minor":return v.minor==="none"?option.detail:option.detail+" · "+px(s.minor.size);
    default:return option.detail;
  }
}
function shortSpec(q,v){
  const o=q.options.find(option=>option.id===v[q.id]);
  if(!o)return "";
  const d=detail(q,v,false);
  return o.code+"　"+o.title+(d?"（"+d+"）":"");
}
function specRows(cfg){
  const small=resolveType(cfg,false),large=resolveType(cfg,true);
  const part=(name,id)=>[name,families[small[id].font][0]+" "+families[small[id].font][1],
    small[id].size+(large[id].size!==small[id].size?" / "+large[id].size:""),
    small[id].line.toFixed(2),em(small[id].track)];
  return [
    cfg.display!=="same"&&part("扉頁","opening"),
    part("篇名 H1","h1"),part("章名 H2","h2"),part("小節 H3","h3"),
    cfg.minor!=="none"&&part(cfg.minor==="block"?"小標":"段首小標","minor"),
    cfg.lead!=="plain"&&part("導言","lead"),part("正文","body"),
    cfg.quote!=="inside"&&part("引句","quote"),
    cfg.kicker!=="none"&&part("題前編號","kicker"),
    cfg.kicker==="full"&&["題前分類","IBM Plex Mono 400","13","1.40",em(small.labelTrack)],
    part("圖說","caption"),part("編號與日期","index")
  ].filter(Boolean);
}
