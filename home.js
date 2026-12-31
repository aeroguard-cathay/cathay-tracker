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
var K=D.mg.kpi,asOf=D.mg.asOf;
var tiles=[];
var should=K[0].v,done=K[1].v,behind=K[2].v;
tiles.push({h:'Missions completed to date',v:n0(done),s:'of '+n0(should)+' the plan needs \u00b7 '+Math.round(done/should*100)+'%',t:'amber',go:'mg'});
tiles.push({h:'Behind plan',v:'\u2212'+n0(behind),s:K[2].s,t:'red',go:'mg'});
tiles.push({h:'Completed, last 7 days',v:n0(K[3].v),s:K[3].s,t:K[3].v>=parseInt(String(K[3].s).replace(/\D/g,''),10)?'green':'red',go:'mg'});
tiles.push({h:'Made up (+) / lost (\u2212) last week',v:sg(K[4].v),s:K[4].s.replace(/^[^\w]+/,''),t:K[4].v>=0?'green':'red',go:'mg'});
if(D.goals&&D.goals.hours){var hh=0;Object.keys(D.goals.hours.cls||{}).forEach(function(c){hh+=D.goals.hours.cls[c].h});var gl=D.goals.hours.goal;
 var exp=gl*D.goals.el/D.goals.nd;
 tiles.push({h:'December flight hours',v:n0(hh)+' h',s:'goal '+n0(gl)+' h \u00b7 '+Math.round(hh/gl*100)+'% \u00b7 '+(hh>=exp?'on':'behind')+' goal pace',t:hh>=exp?'green':'amber',go:'mg'})}
var dd=D.dana&&D.dana.days&&D.dana.days[D.dana.days.length-1];
if(dd){var sch=dd.pD+dd.pS,cmp=dd.cD+dd.cS,cx=dd.xD+dd.xS,top='';
 var best=0;Object.keys(dd.cat||{}).forEach(function(k){if(dd.cat[k]>best){best=dd.cat[k];top=k}});
 tiles.push({h:'Last flying day \u00b7 '+ds(dd.d),v:cmp+' of '+sch,s:'dual + solo flights flown \u00b7 '+cx+' cancelled'+(top?' (mostly '+top.toLowerCase()+')':''),t:cmp/sch>=.75?'green':cmp/sch>=.5?'amber':'red',go:'dana'})}
if(D.ipb&&D.ipb.exe!=null)tiles.push({h:'Scheduled \u2192 flown (last 30 days)',v:Math.round(D.ipb.exe*100)+'%',s:'share of scheduled flights that were completed',t:D.ipb.exe>=.75?'green':D.ipb.exe>=.6?'amber':'red',go:'cnx'});
if(D.acd&&D.acd.upNow!=null)tiles.push({h:'PA28-181 available now',v:D.acd.upNow+' of '+D.acd.fleet,s:'airworthy aircraft vs active fleet',t:'blue',go:'catch-up'});
/* class table */
var CL=D.mg.cls||[],MK=(D.goals&&D.goals.mk)||{};
function stat(d){return d>21?['Critical','red']:d>7?['Behind','amber']:['On plan','green']}
var rows=CL.map(function(r){var c=r[0],d=MK[c]?MK[c].bNow:null,st=d==null?['\u2013','']:stat(d);
 return '<tr><td><b>'+esc(c)+'</b></td><td class="n">'+r[1]+'</td><td class="n">'+(d==null?'\u2013':d.toFixed(1))+'</td><td>'+(d==null?'':'<span class="hm-pill '+st[1]+'">'+st[0]+'</span>')+'</td><td class="n">'+sg(r[5])+'</td><td class="n">'+r[10]+' of '+r[1]+'</td><td class="n">'+r[7]+'</td><td class="n">'+r[8].toFixed(1)+' / '+r[9].toFixed(1)+'</td><td class="n">'+(r[11]?dl(r[11]):'\u2013')+'</td></tr>'}).join('');
/* attention list */
var PS=D.prioSummary||[],RK=(D.ranking||[]).filter(function(r){return /^P[12]/.test(r.Priority)}).slice(0,8);
var pcol=['red','amber','blue','grey'];
var ptiles=PS.map(function(p,i){return '<div class="hm-pt '+pcol[i]+'"><b>'+p.students+'</b><span>'+esc(p.level)+'</span></div>'}).join('');
var atr=RK.map(function(r){var is=String(r['Issues Driving Score (points)']||'').split(';').slice(0,2).map(function(x){return x.replace(/\s*\(\d+\)/,'').trim()}).join(' \u00b7 ');
 return '<tr><td><b>'+esc(r.Student)+'</b><div class="small">'+esc(r.Class)+' \u00b7 '+esc(r['Actual Phase'])+'</div></td><td><span class="hm-pill '+(/^P1/.test(r.Priority)?'red':'amber')+'">'+esc(r.Priority.split(' ')[0])+'</span></td><td class="n">'+r['Days Behind']+'</td><td class="n">'+r['Current Missions/wk']+' / '+r['Missions/wk to Catch Up']+'</td><td class="small">'+esc(is)+'</td></tr>'}).join('');
var links=[['dana','Daily','Yesterday\u2019s flying, cancellations, schedule and execution'],['mg','Progress','Missions and goals, solos, class timeline, flight hours'],['ipb','People','IP briefs and goals, IP and student performance, training manager'],['summary','Planning','Cathay summary and aircraft demand']];
var html='<div class="vhead"><div style="flex:1"><h2>Overview</h2><p class="lede">The most important numbers on one page. Data as of <b>'+dl(asOf)+'</b>. Click any tile to open its page.</p></div><button class="sotab noprint" onclick="window.print()">Print / save as PDF</button></div>'
+'<div class="hm-tiles">'+tiles.map(function(t){return '<a class="hm-tile '+t.t+'" href="#'+t.go+'"><span class="h">'+esc(t.h)+'</span><span class="v">'+esc(t.v)+'</span><span class="s">'+esc(t.s)+'</span></a>'}).join('')+'</div>'
+'<div class="card hm-card"><h3>Classes</h3><p class="small">Days behind = class average against the Timeline plan (on plan within 7 days, behind 7\u201321, critical over 21). Pace = missions per student per month, now / needed to catch up.</p><div class="tablewrap" style="max-height:none"><table class="da-tbl"><thead><tr><th>Class</th><th class="n">Students</th><th class="n">Days behind</th><th>Status</th><th class="n">Missions vs plan</th><th class="n">Students behind</th><th class="n">Last 7 days</th><th class="n">Pace now / needed</th><th class="n">Caught up by*</th></tr></thead><tbody>'+rows+'</tbody></table></div><p class="small" style="margin:6px 0 0">* if every student flies the goal of '+(D.mg.goal||21)+' missions a month.</p></div>'
+'<div class="hm-two"><div class="card hm-card"><h3>Missions completed each week vs plan</h3><p class="small">Bars = completed. Dashed line = what the Timeline plan needs that week.</p><div class="hm-ch"><canvas id="hmWk"></canvas></div></div>'
+'<div class="card hm-card"><h3>Flights flown vs scheduled, last 14 days</h3><p class="small">Dual and solo flights. Bars = flown, dots = scheduled.</p><div class="hm-ch"><canvas id="hmDay"></canvas></div></div></div>'
+'<div class="card hm-card"><h3>Students needing attention</h3><div class="hm-pts">'+ptiles+'</div><div class="tablewrap" style="max-height:none"><table class="da-tbl"><thead><tr><th>Student</th><th>Priority</th><th class="n">Days behind</th><th class="n">Missions/wk now / needed</th><th>Main issues</th></tr></thead><tbody>'+atr+'</tbody></table></div><p class="small" style="margin:6px 0 0">Top urgent and high priority students. The full ranking is on <a href="#tm">Training Manager</a>.</p></div>'
+'<div class="hm-links">'+links.map(function(l){return '<a href="#'+l[0]+'"><b>'+l[1]+'</b><span>'+l[2]+'</span></a>'}).join('')+'</div>';
var sec=document.createElement('section');sec.className='view';sec.id='v-home';sec.innerHTML=html;
document.querySelector('main').insertBefore(sec,document.querySelector('main').firstChild);
/* charts */
if(window.Chart){
 var W=(D.mg.wk||[]).slice(-12);
 new Chart($('#hmWk'),{data:{labels:W.map(function(w){return ds(w.s)}),datasets:[{type:'bar',label:'Completed',data:W.map(function(w){return w.done}),backgroundColor:'#2a78d6',borderRadius:3,order:2},{type:'line',label:'Plan needs',data:W.map(function(w){return Math.round(w.plan)}),borderColor:'#0f2742',borderDash:[6,4],borderWidth:2,pointRadius:0,order:1}]},options:{maintainAspectRatio:false,plugins:{legend:{position:'bottom',labels:{boxWidth:12}}},scales:{y:{beginAtZero:true,title:{display:true,text:'Missions per week'}},x:{ticks:{maxRotation:60}}}}});
 var DY=((D.dana&&D.dana.days)||[]).slice(-14);
 new Chart($('#hmDay'),{data:{labels:DY.map(function(d){return ds(d.d)}),datasets:[{type:'bar',label:'Flown',data:DY.map(function(d){return d.cD+d.cS}),backgroundColor:'#1baf7a',borderRadius:3,order:2},{type:'line',label:'Scheduled',data:DY.map(function(d){return d.pD+d.pS}),borderColor:'#0f2742',backgroundColor:'#0f2742',showLine:false,pointRadius:4,order:1}]},options:{maintainAspectRatio:false,plugins:{legend:{position:'bottom',labels:{boxWidth:12}}},scales:{y:{beginAtZero:true,title:{display:true,text:'Flights'}},x:{ticks:{maxRotation:60}}}}});
}
if(typeof route==='function')route();
}catch(e){if(window.console)console.error('overview',e)}
})();
