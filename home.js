/* Overview (front page) for management. Reads the same data object D as the other pages; adds no data of its own. */
(function(){
try{
if(typeof D==='undefined'||!D.mg||!D.mg.kpi)return;
var $=function(s,r){return(r||document).querySelector(s)};
var esc=function(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var n0=function(x){return Math.round(x).toLocaleString('en-US')};
var sg=function(x){return(x>0?'+':x<0?'\u2212':'')+n0(Math.abs(x))};
var dl=function(s){return new Date(s+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})};
var ds=function(s){return new Date(s+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'})};
var RED='#c23030',AMB='#e8890c',GRN='#1a8a3a',BLU='#2a78d6',NAV='#2a2c30';
var tone=function(t){return{red:RED,amber:AMB,green:GRN,blue:BLU}[t]||'#9a9a9f'};
var K=D.mg.kpi,asOf=D.mg.asOf,ALL=D.mg.cls||[],CL=ALL.filter(function(r){return /^CPA/.test(r[0])}),MK=(D.goals&&D.goals.mk)||{};
var should=K[0].v,done=K[1].v,behind=K[2].v,pct=done/should;

/* ---------- small SVG helpers ---------- */
function ring(p,size,sw,col,label,sub){var r=(size-sw)/2,c=2*Math.PI*r,o=c*(1-Math.min(Math.max(p,0),1));
 return '<svg class="hm-ring" width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'"><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="#ffffff26" stroke-width="'+sw+'"/><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="'+col+'" stroke-width="'+sw+'" stroke-linecap="round" stroke-dasharray="'+c+'" stroke-dashoffset="'+o+'" transform="rotate(-90 '+size/2+' '+size/2+')"/><text x="50%" y="'+(sub?'46%':'52%')+'" text-anchor="middle" dominant-baseline="middle" fill="#fff" font-size="'+size*.25+'" font-weight="800">'+label+'</text>'+(sub?'<text x="50%" y="66%" text-anchor="middle" fill="#c9c9ce" font-size="'+size*.075+'">'+sub+'</text>':'')+'</svg>'}
function bar(p,col,mark){p=Math.min(Math.max(p,0),1);return '<div class="hm-bar"><i style="width:'+p*100+'%;background:'+col+'"></i>'+(mark!=null?'<u style="left:'+Math.min(mark,1)*100+'%"></u>':'')+'</div>'}
function spark(vals,col,w,h){if(!vals.length)return '';var mx=Math.max.apply(null,vals)||1,bw=w/vals.length;
 return '<svg width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" class="hm-spark">'+vals.map(function(v,i){var bh=Math.max(2,v/mx*(h-2));return '<rect x="'+(i*bw+1)+'" y="'+(h-bh)+'" width="'+(bw-3)+'" height="'+bh+'" rx="2" fill="'+col+'" opacity="'+(i===vals.length-1?1:.45)+'"/>'}).join('')+'</svg>'}
function dots(up,tot){var s='';for(var i=0;i<tot;i++)s+='<i class="'+(i<up?'on':'')+'"></i>';return '<div class="hm-dots">'+s+'</div>'}
function donut(vals,cols,size){var t=vals.reduce(function(a,b){return a+b},0)||1,r=size/2-9,c=2*Math.PI*r,off=0,out='';
 vals.forEach(function(v,i){var len=v/t*c;out+='<circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="'+cols[i]+'" stroke-width="16" stroke-dasharray="'+len+' '+(c-len)+'" stroke-dashoffset="'+-off+'" transform="rotate(-90 '+size/2+' '+size/2+')"/>';off+=len});
 return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'">'+out+'<text x="50%" y="48%" text-anchor="middle" font-size="'+size*.24+'" font-weight="800" fill="#1d1d1f">'+t+'</text><text x="50%" y="64%" text-anchor="middle" font-size="'+size*.085+'" fill="#5f6368">students</text></svg>'}
function stat(d){return d>21?['Critical','red']:d>7?['Behind','amber']:['On plan','green']}

/* ---------- hero ---------- */
var sv=CL.map(function(r){var c=r[0],d=MK[c]?MK[c].bNow:0,st=stat(d);return '<div class="hm-cs"><div class="t"><b>'+esc(c)+'</b><span>'+Math.round(r[4]/r[3]*100)+'% of plan</span></div>'+bar(r[4]/r[3],tone(st[1]))+'<div class="b">'+d.toFixed(1)+' days behind</div></div>'}).join('');
var wk7=parseInt(String(K[3].s).replace(/\D/g,''),10);
var hero='<div class="hm-hero"><div class="hm-hr">'+ring(pct,150,14,pct>=.9?'#46c26a':pct>=.75?AMB:'#ff6b5e',Math.round(pct*100)+'%','of plan')+'</div>'
+'<div class="hm-hm"><div class="k">Cathay cadets are</div><div class="big">'+n0(behind)+' missions behind plan</div><div class="sub">'+n0(done)+' completed of '+n0(should)+' the Timeline plan needs for '+CL.reduce(function(a,r){return a+r[1]},0)+' students \u00b7 '+(K[4].v<0?'lost '+n0(-K[4].v)+' missions of ground last week':'made up '+n0(K[4].v)+' missions last week')+'</div></div>'
+'<div class="hm-hc">'+sv+'</div></div>';

/* ---------- tiles with a visual each ---------- */
var tiles=[];
var WK=(D.mg.wk||[]);
tiles.push({h:'Last 7 days',v:n0(K[3].v),s:'missions completed \u00b7 plan needs '+n0(wk7),t:K[3].v>=wk7?'green':'red',go:'mg',vis:bar(K[3].v/wk7,K[3].v>=wk7?GRN:RED)});
tiles.push({h:'Weekly trend',v:sg(K[4].v),s:'missions made up (+) or lost (\u2212) last week',t:K[4].v>=0?'green':'red',go:'mg',vis:spark(WK.slice(-10).map(function(w){return w.done}),K[4].v>=0?GRN:RED,170,34)});
if(D.goals&&D.goals.hours){var hh=0;Object.keys(D.goals.hours.cls||{}).forEach(function(c){hh+=D.goals.hours.cls[c].h});var gl=D.goals.hours.goal,exp=gl*D.goals.el/D.goals.nd;
 tiles.push({h:new Date(D.goals.month+'-01T00:00:00').toLocaleDateString('en-GB',{month:'long'})+' flight hours',v:n0(hh)+' h',s:'goal '+n0(gl)+' h \u00b7 line = where goal pace is today',t:hh>=exp?'green':'amber',go:'mg',vis:bar(hh/gl,hh>=exp?GRN:AMB,exp/gl)})}
var dd=D.dana&&D.dana.days&&D.dana.days[D.dana.days.length-1];
if(dd){var sch=dd.pD+dd.pS,cmp=dd.cD+dd.cS,cx=dd.xD+dd.xS,top='',best=0;Object.keys(dd.cat||{}).forEach(function(k){if(dd.cat[k]>best){best=dd.cat[k];top=k}});
 tiles.push({h:'Last flying day \u00b7 '+ds(dd.d),v:cmp+' of '+sch,s:'flights flown \u00b7 '+cx+' cancelled'+(top?', mostly '+top.toLowerCase():''),t:cmp/sch>=.75?'green':cmp/sch>=.5?'amber':'red',go:'dana',vis:bar(cmp/sch,cmp/sch>=.75?GRN:cmp/sch>=.5?AMB:RED)})}
if(D.ipb&&D.ipb.exe!=null)tiles.push({h:'Scheduled \u2192 flown, 30 days',v:Math.round(D.ipb.exe*100)+'%',s:'of scheduled flights were completed',t:D.ipb.exe>=.75?'green':D.ipb.exe>=.6?'amber':'red',go:'cnx',vis:bar(D.ipb.exe,D.ipb.exe>=.75?GRN:D.ipb.exe>=.6?AMB:RED)});
if(D.acd&&D.acd.upNow!=null)tiles.push({h:'PA28-181 available now',v:D.acd.upNow+' of '+D.acd.fleet,s:'airworthy aircraft, one dot each',t:'blue',go:'catch-up',vis:dots(D.acd.upNow,D.acd.fleet)});
var tl='<div class="hm-tiles">'+tiles.map(function(t){return '<a class="hm-tile" style="border-top-color:'+tone(t.t)+'" href="#'+t.go+'"><span class="h">'+esc(t.h)+'</span><span class="v" style="color:'+tone(t.t)+'">'+esc(t.v)+'</span>'+t.vis+'<span class="s">'+esc(t.s)+'</span></a>'}).join('')+'</div>';

/* ---------- class cards ---------- */
function gauge(d){var mx=35,p=Math.min(Math.max(d,0),mx)/mx;
 return '<div class="hm-gz"><span style="width:'+7/mx*100+'%;background:#cfe9d6"></span><span style="width:'+14/mx*100+'%;background:#fbe3bd"></span><span style="flex:1;background:#f6c9c5"></span><u style="left:'+p*100+'%"></u></div><div class="hm-gl"><span>0</span><span>7</span><span>21</span><span>35+ days</span></div>'}
var cc=CL.map(function(r){var c=r[0],m=MK[c]||{},d=m.bNow!=null?m.bNow:0,st=stat(d),mu=m.made;
 var tr=(mu!=null)?'<span style="color:'+(mu>=0?GRN:RED)+'">'+(mu>=0?'\u25b2 gained ':'\u25bc lost ')+Math.abs(mu).toFixed(1)+' days in 30 days</span>':'';
 return '<div class="hm-cc" style="border-top-color:'+tone(st[1])+'"><div class="top"><b>'+esc(c)+'</b><span class="hm-pill '+st[1]+'">'+st[0]+'</span></div>'
 +'<div class="big" style="color:'+tone(st[1])+'">'+d.toFixed(1)+'<small> days behind</small></div>'+gauge(d)+'<div class="tr">'+tr+'</div>'
 +'<div class="g"><div><b>'+sg(r[5])+'</b><span>missions vs plan</span></div><div><b>'+r[10]+' of '+r[1]+'</b><span>students behind</span></div><div><b>'+r[7]+'</b><span>done last 7 days</span></div><div><b>'+r[8].toFixed(1)+' / '+r[9].toFixed(1)+'</b><span>pace now / needed per student per month</span></div></div>'
 +'<div class="cu">Caught up by <b>'+(r[11]?dl(r[11]):'\u2013')+'</b> if every student flies '+(D.mg.goal||21)+' missions a month</div></div>'}).join('');
var classes='<div class="hm-sec"><h3>Classes</h3><span>Days behind is the class average against the Timeline plan. Green = within 7 days, amber = 7\u201321, red = over 21.</span></div><div class="hm-cls">'+cc+'</div>';

/* ---------- attention ---------- */
var PS=D.prioSummary||[],pcol=[RED,AMB,BLU,'#9a9a9f'];
var RK=(D.ranking||[]).filter(function(r){return /^P[12]/.test(r.Priority)}).slice(0,8);
var maxd=Math.max.apply(null,RK.map(function(r){return r['Days Behind']}))||1;
var atr=RK.map(function(r){var is=String(r['Issues Driving Score (points)']||'').split(';').slice(0,2).map(function(x){return x.replace(/\s*\(\d+\)/,'').trim()}).join(' \u00b7 ');var p1=/^P1/.test(r.Priority);
 var now=r['Current Missions/wk'],need=r['Missions/wk to Catch Up'];
 return '<tr><td><b>'+esc(r.Student)+'</b><div class="small">'+esc(r.Class)+' \u00b7 '+esc(r['Actual Phase'])+'</div></td><td><span class="hm-pill '+(p1?'red':'amber')+'">'+esc(r.Priority.split(' ')[0])+'</span></td>'
 +'<td style="min-width:150px"><div class="hm-n"><b>'+r['Days Behind']+'</b> days</div>'+bar(r['Days Behind']/maxd,p1?RED:AMB)+'</td>'
 +'<td style="min-width:150px"><div class="hm-n"><b>'+now+'</b> of '+need+' a week</div>'+bar(now/need,now/need>=.8?GRN:now/need>=.5?AMB:RED)+'</td><td class="small">'+esc(is)+'</td></tr>'}).join('');
var att='<div class="hm-two"><div class="card hm-card" style="margin:0"><h3>Students by priority</h3><p class="small">Priority comes from days behind, 280-day risk, unsats and stage checks.</p><div class="hm-dn">'+donut(PS.map(function(p){return p.students}),pcol,170)+'<div class="lg">'+PS.map(function(p,i){return '<div><i style="background:'+pcol[i]+'"></i><b>'+p.students+'</b> '+esc(p.level)+'</div>'}).join('')+'</div></div></div>'
+'<div class="card hm-card" style="margin:0"><h3>Days behind plan, last 30 days</h3><p class="small">Class average. Rising line = falling further behind.</p><div class="hm-ch"><canvas id="hmTr"></canvas></div></div></div>'
+'<div class="card hm-card"><h3>Students needing attention</h3><p class="small">Top urgent and high priority. Full ranking on <a href="#tm">Training Manager</a>.</p><div class="tablewrap" style="max-height:none"><table class="da-tbl"><thead><tr><th>Student</th><th>Priority</th><th>Days behind</th><th>Missions a week, now vs needed</th><th>Main issues</th></tr></thead><tbody>'+atr+'</tbody></table></div></div>';

var charts='<div class="hm-two"><div class="card hm-card"><h3>Missions completed each week vs plan</h3><p class="small">Bars = completed. Dashed line = what the Timeline plan needs that week.</p><div class="hm-ch"><canvas id="hmWk"></canvas></div></div>'
+'<div class="card hm-card"><h3>Flights flown vs scheduled, last 14 days</h3><p class="small">Dual and solo flights. Bars = flown, dots = scheduled.</p><div class="hm-ch"><canvas id="hmDay"></canvas></div></div></div>';
var links=[['dana','Daily','Flying, cancellations, schedule and execution'],['mg','Progress','Missions and goals, solos, class timeline, flight hours'],['ipb','People','IP briefs, IP and student performance, training manager'],['summary','Planning','Cathay summary and aircraft demand']];
var lk='<div class="hm-links">'+links.map(function(l){return '<a href="#'+l[0]+'"><b>'+l[1]+'</b><span>'+l[2]+'</span></a>'}).join('')+'</div>';

var html='<div class="vhead"><div style="flex:1"><h2>Overview</h2><p class="lede">The most important numbers on one page. Graded results through <b>'+dl(asOf)+'</b>. Click any tile to open its page.</p></div><button class="sotab noprint" onclick="window.print()">Print / save as PDF</button></div>'+hero+tl+classes+charts+att+lk;
var sec=document.createElement('section');sec.className='view';sec.id='v-home';sec.innerHTML=html;
var mn=document.querySelector('main');mn.insertBefore(sec,mn.firstChild);

/* ---------- charts ---------- */
if(window.Chart){
 var W=WK.slice(-12);
 new Chart($('#hmWk'),{data:{labels:W.map(function(w){return ds(w.s)}),datasets:[{type:'bar',label:'Completed',data:W.map(function(w){return w.done}),backgroundColor:W.map(function(w){return w.done>=w.plan?GRN:BLU}),borderRadius:3,order:2},{type:'line',label:'Plan needs',data:W.map(function(w){return Math.round(w.plan)}),borderColor:NAV,borderDash:[6,4],borderWidth:2,pointRadius:0,order:1}]},options:{maintainAspectRatio:false,plugins:{legend:{position:'bottom',labels:{boxWidth:12}}},scales:{y:{beginAtZero:true,title:{display:true,text:'Missions per week'}},x:{ticks:{maxRotation:60}}}}});
 var DY=((D.dana&&D.dana.days)||[]).slice(-14);
 new Chart($('#hmDay'),{data:{labels:DY.map(function(d){return ds(d.d)}),datasets:[{type:'bar',label:'Flown',data:DY.map(function(d){return d.cD+d.cS}),backgroundColor:'#1baf7a',borderRadius:3,order:2},{type:'line',label:'Scheduled',data:DY.map(function(d){return d.pD+d.pS}),borderColor:NAV,backgroundColor:NAV,showLine:false,pointRadius:4,order:1}]},options:{maintainAspectRatio:false,plugins:{legend:{position:'bottom',labels:{boxWidth:12}}},scales:{y:{beginAtZero:true,title:{display:true,text:'Flights'}},x:{ticks:{maxRotation:60}}}}});
 var CC={CPA30:'#b2481c',CPA29:'#1d5aa3',CPA32:'#0f7a54'},ds2=[],lab=null;
 Object.keys(MK).forEach(function(c){var s=MK[c].ser||[];if(!lab)lab=s.map(function(x){return ds(x[0])});ds2.push({label:c,data:s.map(function(x){return +(MK[c].b0-x[1]).toFixed(2)}),borderColor:CC[c]||'#777',backgroundColor:CC[c]||'#777',borderWidth:2.5,pointRadius:0,tension:.25})});
 if(lab)new Chart($('#hmTr'),{type:'line',data:{labels:lab,datasets:ds2},options:{maintainAspectRatio:false,interaction:{mode:'index',intersect:false},plugins:{legend:{position:'bottom',labels:{boxWidth:12}}},scales:{y:{title:{display:true,text:'Days behind plan'}},x:{ticks:{maxTicksLimit:8}}}}});
}
if(typeof route==='function')route();
}catch(e){if(window.console)console.error('overview',e)}
})();
