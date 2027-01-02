(function(){
var C=window.CATHAY,$=function(i){return document.getElementById(i)},pca=null;
var qs=new URLSearchParams(location.search),preview=qs.get('preview');
function say(t,btn){$('gmsg').textContent=t;$('gbtn').style.display=btn?'':'none'}
async function msal(){if(pca)return pca;if(!window.msal)return null;pca=new window.msal.PublicClientApplication({auth:{clientId:C.MS.cid,authority:'https://login.microsoftonline.com/'+C.MS.tid,redirectUri:location.origin+location.pathname},cache:{cacheLocation:'sessionStorage'}});if(pca.initialize)await pca.initialize();return pca}
async function token(){var a=await msal();if(!a)return null;await a.handleRedirectPromise().catch(function(){});var ac=a.getAllAccounts()[0];if(!ac)return null;try{return{t:(await a.acquireTokenSilent({scopes:C.MS.scopes,account:ac})).accessToken,ac:ac}}catch(e){return null}}
window.__api=async function(action,extra){var t=await token();if(!t)return{ok:false,error:'Please sign in with Microsoft to do this.'};var x=await fetch(C.FLOW,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(Object.assign({token:t.t,action:action},extra||{}))});return x.json()};
function run(r){
  if(!r||!r.ok||!r.data){say(r&&r.error?r.error:'Your account is not set up for this site yet. Ask Captain Arnarson to add you.',false);return}
  var ov=null,full=r;try{ov=JSON.parse(sessionStorage.getItem('cathayView')||'null')}catch(e){}
  if(r.role==='management'&&ov&&ov.ip&&r.data.ipb&&r.data.ipb.ips){
    var ipx=r.data.ipb.ips.filter(function(i){return i.k===ov.ip})[0];
    if(ipx)r={ok:true,role:'instructor',name:ipx.n,preview:true,data:{ipb:Object.assign({},r.data.ipb,{ips:[ipx]})}};
  }
  document.body.classList.toggle('inst',r.role!=='management');
  var s=document.createElement('script');s.textContent='const D='+JSON.stringify(r.data)+';';document.head.appendChild(s);
  var a=document.createElement('script');var nv='?v='+Math.floor(Date.now()/6e4);a.src=(r.role==='management'?'app.js':'inst.js')+nv;a.onload=function(){
    var fin=function(){if(window.route)route()};if(r.role==='management'){var h=document.createElement('script');h.src='home.js'+nv;h.onload=function(){var e=document.createElement('script');e.src='excl.js'+nv;e.onload=fin;e.onerror=fin;document.head.appendChild(e)};h.onerror=fin;document.head.appendChild(h)}
    $('gate').style.display='none';
    if(r.role!=='management'){location.hash='#ipb'}
    var w=$('whoami');w.style.display='block';
    var canSw=(full.role==='management'&&full.data.ipb&&full.data.ipb.ips&&full.data.ipb.ips.length);
    var sw='';
    if(canSw){sw='<span class="vs">View as <select id="vsel"><option value="">Management</option>'+full.data.ipb.ips.map(function(i){return '<option value="'+i.k+'"'+(r.preview&&r.name===i.n?' selected':'')+'>Instructor: '+i.n+'</option>'}).join('')+'</select></span>'}
    w.innerHTML=(r.preview?'<b>Instructor preview</b> \u00b7 '+(r.name||''):(r.name||'')+' \u00b7 '+(r.role==='management'?'Management':'Instructor'))+sw+'<a id="so">Sign out</a>';
    if(canSw)$('vsel').onchange=function(){try{if(this.value)sessionStorage.setItem('cathayView',JSON.stringify({ip:this.value}));else sessionStorage.removeItem('cathayView')}catch(e){}location.hash='';location.reload()};
    $('so').onclick=async function(){try{sessionStorage.removeItem('cathayView');sessionStorage.removeItem('cathaySess')}catch(e){}if(window.__shared){lsSet(null);location.reload();return}var p=await msal();var ac=p&&p.getAllAccounts()[0];if(p)p.logoutRedirect({account:ac,postLogoutRedirectUri:location.origin+location.pathname})};
  };a.onerror=function(){say('The page could not start. Reload and try again.',false)};document.head.appendChild(a)}
async function go(){
  if(preview){fetch('_preview/'+preview+'.json').then(function(x){return x.json()}).then(run).catch(function(){say('No preview file.',false)});return}
  if(!C.FLOW){say('This site is not connected to its data service yet.',false);return}
  say('Checking your sign-in…',false);
  var t=await token();
  if(!t){say('Sign in with your AeroGuard Microsoft account to continue.',true);return}
  say('Loading your tracker…',false);
  try{var x=await fetch(C.FLOW,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({token:t.t,action:'data'})});var r=await x.json();run(r)}
  catch(e){say('Could not reach the data service. Check your connection and try again.',true)}
}
$('gin').onclick=async function(){var a=await msal();if(a)a.loginRedirect({scopes:C.MS.scopes});else say('Sign-in could not load. Reload the page.',true)};

/* Temporary shared login: the data file is encrypted; username + password unlock it in the browser. Nothing is sent anywhere. */
function b64(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
var LSK='cathayRemember';
function ssGet(){try{return JSON.parse(sessionStorage.getItem('cathaySess')||'null')}catch(e){return null}}
function ssSet(v){try{sessionStorage.setItem('cathaySess',JSON.stringify(v))}catch(e){}}
function lsGet(){try{return JSON.parse(localStorage.getItem(LSK)||'null')}catch(e){return null}}
function lsSet(v){try{if(v)localStorage.setItem(LSK,JSON.stringify(v));else localStorage.removeItem(LSK)}catch(e){}}
async function fetchEnc(){var f=await fetch('data.enc.json',{cache:'no-store'});if(!f.ok)throw new Error('nofile');return f.json()}
async function open_(e,key){
  var enc=new TextEncoder(),buf=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(e.iv),additionalData:enc.encode('cathay-tracker-v1')},key,b64(e.ct));
  var txt=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  return JSON.parse(txt)}
async function unlock(user,pw,e){
  var enc=new TextEncoder(),km=await crypto.subtle.importKey('raw',enc.encode(user.trim().toLowerCase()+':'+pw),'PBKDF2',false,['deriveKey']);
  var key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(e.salt),iterations:e.n,hash:'SHA-256'},km,{name:'AES-GCM',length:256},true,['decrypt']);
  var o=await open_(e,key);o.__raw=btoa(String.fromCharCode.apply(null,new Uint8Array(await crypto.subtle.exportKey('raw',key))));return o}
async function tryRemembered(){
  var m=lsGet(),fromSS=false;if(!m){m=ssGet();fromSS=!!m}if(!m)return false;
  try{
    if(!fromSS&&(!m.until||Date.now()>m.until)){lsSet(null);return false}
    var e=await fetchEnc();if(e.salt!==m.salt){lsSet(null);try{sessionStorage.removeItem('cathaySess')}catch(x){}return false}
    var key=await crypto.subtle.importKey('raw',b64(m.k),'AES-GCM',false,['decrypt']);
    var o=await open_(e,key);
    if(o.exp&&new Date()>new Date(o.exp+'T23:59:59')){lsSet(null);return false}
    window.__shared=1;run({ok:true,role:'management',name:'Shared login',data:o.data});return true
  }catch(x){lsSet(null);return false}
}
var busy=false;
async function doShared(){
  if(busy)return;var er=$('gerr'),u=$('gu').value,p=$('gp').value;er.textContent='';
  if(!u||!p){er.textContent='Enter the username and password.';return}
  busy=true;er.textContent='Checking…';
  try{
    var e=await fetchEnc(),o=await unlock(u,p,e);
    if(o.exp&&new Date()>new Date(o.exp+'T23:59:59')){er.textContent='This temporary login has expired.';return}
    window.__shared=1;$('gp').value='';ssSet({k:o.__raw,salt:e.salt});
    if($('gr')&&$('gr').checked){var lim=Date.now()+30*864e5;if(o.exp)lim=Math.min(lim,new Date(o.exp+'T23:59:59').getTime());lsSet({k:o.__raw,salt:e.salt,until:lim})}else lsSet(null);
    run({ok:true,role:'management',name:'Shared login',data:o.data})
  }catch(x){er.textContent=(x&&x.message==='nofile')?'The shared login is not available right now.':'That username or password is not right.'}
  finally{busy=false}
}
$('gshared').onsubmit=function(ev){ev.preventDefault();doShared();return false};
['gu','gp'].forEach(function(id){$(id).addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.keyCode===13){ev.preventDefault();doShared()}})});
window.addEventListener('load',async function(){if(!preview&&await tryRemembered())return;go()});
})();
