/* Terminated / withdrawn students (management only). Posts to the data service; takes effect at the next data update. */
(function(){
try{
if(typeof D==='undefined'||!D.studentTimeline)return;
var esc=function(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var stu=D.studentTimeline.map(function(s){return{c:s.Class,n:s.Student}}).sort(function(a,b){return a.c<b.c?-1:a.c>b.c?1:a.n<b.n?-1:1});
var classes=[];stu.forEach(function(s){if(classes.indexOf(s.c)<0)classes.push(s.c)});
var today=new Date().toISOString().slice(0,10);
var html='<div class="vhead"><div><h2>Terminated students</h2><p class="lede">Remove a student who has left the programme (terminated or withdrawn) from every count, metric, plan and chart. The change is recorded straight away and shows in the numbers at the next data update.</p></div></div>'+
'<div class="card xl"><h3>Add a student</h3><div id="xlNo" class="xl-no" hidden>Adding a student needs the Microsoft sign-in. You are using the shared login, which can only view.</div>'+
'<form id="xlF" class="xl-f" autocomplete="off" action="javascript:void(0)">'+
'<label>Class<select id="xlC">'+classes.map(function(c){return'<option>'+esc(c)+'</option>'}).join('')+'</select></label>'+
'<label>Student<select id="xlS"></select></label>'+
'<label>Status<select id="xlT"><option>Terminated</option><option>Withdrawn</option></select></label>'+
'<label>Effective date<input id="xlD" type="date" value="'+today+'"></label>'+
'<label class="xl-w">Notes (optional)<input id="xlN" type="text" maxlength="200" placeholder="e.g. per Captain Arnarson, 31 Dec"></label>'+
'<div class="xl-b"><button type="button" id="xlGo" class="pbtn on">Review</button><span id="xlMsg" role="status"></span></div></form>'+
'<div id="xlCf" class="xl-cf" hidden><b id="xlCt"></b><div><button type="button" id="xlOk" class="pbtn on">Yes, remove this student</button> <button type="button" id="xlBack" class="pbtn">Cancel</button></div></div></div>'+
'<div class="card xl"><h3>Recorded so far</h3><div id="xlL" class="xl-l">Loading\u2026</div></div>';
var sec=document.createElement('section');sec.className='view';sec.id='v-excl';sec.innerHTML=html;
document.querySelector('main').appendChild(sec);
var st=document.createElement('style');st.textContent='#v-excl .xl{padding:18px 20px;margin:0 0 14px;max-width:880px}#v-excl h3{margin:0 0 12px;font-size:16px}'+
'.xl-f{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px 16px}.xl-f label{display:flex;flex-direction:column;gap:4px;font-size:12.5px;font-weight:700;color:#5f6368}'+
'.xl-f select,.xl-f input{font:inherit;font-weight:400;color:#1d1d1f;padding:8px 10px;border:1px solid #cfccc0;border-radius:8px;background:#fff}.xl-w{grid-column:1/-1}'+
'.xl-b{grid-column:1/-1;display:flex;align-items:center;gap:14px}#xlMsg{font-size:13px}#xlMsg.err{color:#c23030}#xlMsg.ok{color:#1a8a3a}'+
'.xl-cf{margin-top:14px;padding:14px 16px;border:1px solid #e8890c;background:#fff6e8;border-radius:10px;display:flex;flex-direction:column;gap:10px}'+
'.xl-no{padding:10px 12px;background:#f2f2f3;border-radius:8px;margin-bottom:12px;color:#5f6368;font-size:13px}'+
'.xl-l table{width:100%;border-collapse:collapse;font-size:13.5px}.xl-l th{text-align:left;color:#5f6368;font-weight:700;padding:6px 8px;border-bottom:1px solid #dcdcdf}.xl-l td{padding:7px 8px;border-bottom:1px solid #eee}';
document.head.appendChild(st);
var $=function(i){return document.getElementById(i)};
function fill(){var c=$('xlC').value;$('xlS').innerHTML=stu.filter(function(s){return s.c===c}).map(function(s){return'<option>'+esc(s.n)+'</option>'}).join('')}
$('xlC').onchange=fill;fill();
function msg(t,k){var m=$('xlMsg');m.textContent=t||'';m.className=k||''}
var canWrite=!window.__shared&&typeof window.__api==='function';
if(!canWrite){$('xlNo').hidden=false;$('xlGo').disabled=true;$('xlL').textContent='The list of recorded exclusions needs the Microsoft sign-in.'}
function list(){if(!canWrite)return;window.__api('exclude_list').then(function(r){
 if(!r||!r.ok){$('xlL').textContent=(r&&r.error)||'Could not load the list.';return}
 var rows=r.items||[];if(!rows.length){$('xlL').textContent='No students have been removed through this page yet.';return}
 $('xlL').innerHTML='<table><thead><tr><th>Class</th><th>Student</th><th>Status</th><th>Effective</th><th>Notes</th></tr></thead><tbody>'+rows.map(function(x){return'<tr><td>'+esc(x.class)+'</td><td>'+esc(x.student)+'</td><td>'+esc(x.status)+'</td><td>'+esc(x.date)+'</td><td>'+esc(x.notes)+'</td></tr>'}).join('')+'</tbody></table>'}).catch(function(){$('xlL').textContent='Could not load the list.'})}
list();
$('xlGo').onclick=function(){msg('');if(!$('xlS').value){msg('Pick a student.','err');return}if(!$('xlD').value){msg('Pick the effective date.','err');return}
 $('xlCt').textContent='Remove '+$('xlS').value+' ('+$('xlC').value+') as '+$('xlT').value.toLowerCase()+', effective '+$('xlD').value+', from every count and plan?';$('xlCf').hidden=false;$('xlF').hidden=true};
$('xlBack').onclick=function(){$('xlCf').hidden=true;$('xlF').hidden=false};
$('xlOk').onclick=function(){var b=$('xlOk');b.disabled=true;
 window.__api('exclude_add',{class:$('xlC').value,student:$('xlS').value,status:$('xlT').value,date:$('xlD').value,notes:$('xlN').value}).then(function(r){
  b.disabled=false;$('xlCf').hidden=true;$('xlF').hidden=false;
  if(r&&r.ok){msg('Saved. '+$('xlS').value+' will be removed at the next data update.','ok');$('xlN').value='';list()}else msg((r&&r.error)||'Could not save. Try again.','err')
 }).catch(function(){b.disabled=false;$('xlCf').hidden=true;$('xlF').hidden=false;msg('Could not reach the data service.','err')})};
if(window.__infoTips)window.__infoTips();
}catch(e){if(window.console)console.error('excl',e)}
})();
