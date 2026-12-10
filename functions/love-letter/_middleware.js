// HEART BRIDGE V78.13 — presentation only. Existing API requests pass through untouched.
function compactExchangeUI(){
 const mode=new URLSearchParams(location.search).get('view')||'match';
 const main=document.querySelector('main'), workspace=$('workspace');
 if(!main||!workspace)return;
 const five=['ko','en','zh','ja','th'];
 const word={ko:['추천 교류 상대','다른 추천 보기','추천 가능한 회원이 아직 없어요.','추천 회원을 불러오는 중…','새 소식','신청 및 대화','내 교류 목록','이용 안내','내 계정에서 가입·공개 프로필 설정을 확인해 주세요.','기존 시험 회원','교류 신청','회원','추천을 불러오지 못했어요.','계정 연결 및 설정','신규 회원 문자 교류','받은 신청','보낸 신청','교류 중','회원가입 및 가입 상태'],en:['Recommended partners','More suggestions','No eligible members yet.','Loading suggestions…','Notifications','Requests and chats','My exchanges','Information','Check membership and public profile settings in My account.','Existing pilot members','Request exchange','Member','Unable to load suggestions.','Account link and settings','Member text exchange','Received requests','Sent requests','Active exchanges','Membership status'],zh:['推荐交流对象','更多推荐','暂无符合条件的会员。','正在加载…','新消息','申请与对话','我的交流','使用说明','请在我的账户检查会员与公开资料设置。','现有测试会员','申请交流','会员','无法加载推荐。','账户绑定与设置','会员文字交流','收到的申请','发出的申请','交流中','注册及状态'],ja:['おすすめの相手','他のおすすめ','対象の会員がまだいません。','読み込み中…','新着情報','申請と会話','交流一覧','ご案内','マイアカウントで登録・公開設定を確認してください。','既存テスト会員','交流申請','会員','読み込めませんでした。','アカウント連携と設定','会員の文字交流','受信した申請','送信した申請','交流中','登録と登録状況'],th:['คู่สนทนาแนะนำ','ดูคำแนะนำอื่น','ยังไม่มีสมาชิกที่ตรงเงื่อนไข','กำลังโหลด…','การแจ้งเตือน','คำขอและแชต','รายการสนทนา','ข้อมูลการใช้งาน','ตรวจสอบสมาชิกและโปรไฟล์สาธารณะในบัญชีของฉัน','สมาชิกทดลองเดิม','ส่งคำขอ','สมาชิก','โหลดคำแนะนำไม่ได้','เชื่อมบัญชีและตั้งค่า','แชตข้อความสำหรับสมาชิก','คำขอที่ได้รับ','คำขอที่ส่ง','กำลังสนทนา','การสมัครและสถานะ']};
 const w=()=>word[locale]||word.en;
 const make=(tag,txt,cls)=>{const el=document.createElement(tag);if(txt)el.textContent=txt;if(cls)el.className=cls;return el;};
 const hide=e=>{if(e)e.classList.add('hb13-hide');};
 const sec=id=>$(id)?.closest('section');
 const profileSec=sec('nickname'),points=sec('pilotBalance'),quest=sec('questOpen'),deletion=sec('deleteAccount'),inbox=sec('alerts'),member=$('memberArea'),memberMatch=$('memberMatchArea'),enroll=$('memberEnroll'),feed=$('memberFeed');
 document.body.dataset.hb13=mode;const marker=make('div');marker.id='hb7812Frame';marker.hidden=true;main.prepend(marker);
 // Keep stored preferences untouched. A previously saved unsupported language requires explicit reselection.
 function filterOptions(id){const el=$(id);if(!el)return;const old=el.value;for(const opt of [...el.options])if(opt.value&&!five.includes(opt.value))opt.remove();if(old&&!five.includes(old)){const p=make('option','—');p.value='';p.disabled=true;el.prepend(p);el.value='';}}
 const originalFill=fillProfile;fillProfile=function(p){originalFill(p);filterOptions('language');filterOptions('learning');};
 const originalTranslate=translate;translate=function(){originalTranslate();filterOptions('uiLang');filterOptions('filter');};
 ['uiLang','filter','language','learning'].forEach(filterOptions);
 $('save')?.addEventListener('click',e=>{if(!five.includes($('language').value)||!five.includes($('learning').value)){e.stopImmediatePropagation();notice('failed');}},true);
 if(mode==='daily')return;
 hide(main.querySelector('header'));
 const collapse=(title,element,where)=>{const wrap=make('details',null,'card hb13-fold');const summary=make('summary',title);wrap.append(summary);where.insertBefore(wrap,element);wrap.append(element);return wrap;};
 // All account operations retain original DOM elements and API handlers.
 if(mode==='account'){
   [$('flowHome'),points,quest,$('textFallback'),$('matchSection'),inbox,$('letterSection'),$('chat'),memberMatch,feed].forEach(hide);
   if(member){member.open=true;$('memberAreaTitle').textContent=w()[18];}
   if(profileSec)collapse(w()[13],profileSec,workspace);
   if(deletion)collapse(t('deleteTitle'),deletion,workspace);
   return;
 }
 [$('flowHome'),profileSec,points,quest,$('textFallback'),deletion,feed,enroll,$('memberAreaTitle'),$('memberMatchPoints'),$('filter'),$('login')].forEach(hide);
 member.open=true;
 const rec=make('section',null,'card hb13-rec');const row=make('div',null,'row');const heading=make('h2','💕 '+w()[0]);const next=make('button',w()[1]+' ↻');next.type='button';row.append(heading,next);const grid=make('div',null,'hb13-grid');const hint=make('p',w()[3]);hint.setAttribute('role','status');rec.append(row,grid,hint);main.insertBefore(rec,marker.nextSibling);
 const gate=make('p',w()[8],'hb13-gate');rec.after(gate);
 const noticeCard=$('pilotNotice');const noticeFold=collapse(w()[7],noticeCard,main);main.append(noticeFold);
 const alertFold=collapse('🔔 '+w()[4]+' · 0',inbox,workspace);alertFold.id='hb13Alerts';
 const alertSummary=alertFold.querySelector('summary');const syncAlert=()=>{alertSummary.textContent='🔔 '+w()[4]+' · '+$('unread').textContent;};
 new MutationObserver(syncAlert).observe($('unread'),{childList:true,characterData:true,subtree:true});syncAlert();
 // Compact request controls; messages are only opened by the original chat buttons.
 const requestBox=make('details',null,'card hb13-fold');requestBox.id='hb13PilotRequests';requestBox.append(make('summary','💌 '+w()[5]));const requests=make('div');requestBox.append(requests);workspace.insertBefore(requestBox,$('letterSection'));
 const oldConvs=drawConvs;drawConvs=function(){oldConvs();requests.replaceChildren();const entries=[...$('conversations').children].filter(e=>e.classList.contains('entry'));convs.forEach((c,i)=>{if(c.state==='pending'&&entries[i])requests.append(entries[i]);});requestBox.querySelector('summary').textContent='💌 '+w()[5]+' · '+convs.filter(c=>c.state==='pending').length;};
 const legacy=$('matchSection');hide(legacy);
 let page=0,loading=false,memberLoaded=false,lastLegacy='';
 function addLegacy(){if(grid.children.length||!session)return;const eligible=matches.filter(m=>!convs.some(c=>c.partner?.id===m.id||c.partner?.nickname===m.nickname));for(const m of eligible.slice(0,3)){const item=make('article',null,'hb13-person');item.append(make('div','👤','hb13-avatar'),make('strong',m.nickname),make('small',lang(m.language)+' → '+lang(m.learning)));const btn=make('button',w()[10]);btn.type='button';btn.disabled=pilotBalance===null||pilotBalance<1||convs.some(c=>['open','pending'].includes(c.state))||!profile?.nickname||!profile?.visible;btn.onclick=()=>{if(confirm(t('pilotConfirm')))work(async()=>{await api('/api/request',{targetId:m.id});});};item.append(btn);grid.append(item);}heading.textContent='💕 '+w()[0]+' '+grid.children.length;hint.textContent=grid.children.length?w()[9]:w()[2];}
 const oldDraw=drawMatches;drawMatches=function(){oldDraw();const key=JSON.stringify([matches.map(m=>m.id),convs.map(c=>[c.id,c.state]),pilotBalance,profile?.visible]);if(memberState?.status!=='active'&&key!==lastLegacy){lastLegacy=key;grid.replaceChildren();addLegacy();}};
 function person(p){const item=make('article',null,'hb13-person');const photo=typeof p.avatar==='string'&&/^\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(p.avatar);const avatar=make(photo?'img':'div',photo?'':'👤','hb13-avatar');if(photo){avatar.src='data:image/jpeg;base64,'+p.avatar;avatar.alt='';}item.append(avatar,make('strong',p.nickname||w()[11]));const b=make('button','♡ '+w()[10]);b.type='button';b.onclick=async()=>{b.disabled=true;await mmRun('match-request',{postId:p.id,consent:true});await load();};item.append(b);return item;}
 async function load(){if(loading)return;if(memberState?.status!=='active'){grid.replaceChildren();addLegacy();if(!grid.children.length)hint.textContent=w()[2];return;}loading=true;next.disabled=true;hint.textContent=w()[3];try{const list=await feedApi('match-list');const used=new Set((list.matches||[]).map(m=>m.public_id)),seen=new Set(),out=[];for(let i=0;i<5;i++){const data=await feedApi('feed',{grouped:true,compact:true,page,scope:'all'});for(const p of data.posts||[]){if(p.own||p.matchEligible!==true||!p.public_id||used.has(p.public_id)||seen.has(p.public_id))continue;seen.add(p.public_id);out.push(p);if(out.length===3)break;}page=data.hasMore?page+1:0;if(out.length===3||!data.hasMore)break;}grid.replaceChildren(...out.map(person));const active=(list.matches||[]).some(m=>['open','pending'].includes(m.state));if(active||Number(list.points)<1)grid.querySelectorAll('button').forEach(b=>b.disabled=true);heading.textContent='💕 '+w()[0]+' '+out.length;hint.textContent=out.length?'':w()[2];if(!out.length)addLegacy();}catch{grid.replaceChildren();hint.textContent=w()[12];}finally{next.disabled=false;loading=false;}}
 next.onclick=load;
 const originalMmUpdate=mmUpdate;mmUpdate=function(){originalMmUpdate();const active=memberState?.status==='active';gate.hidden=!!session||active;if(active&&!memberLoaded){memberLoaded=true;load();if(session)mmRun('match-list');}if(!active){memberLoaded=false;if(session)addLegacy();else if(memberState)hint.textContent=w()[2];}};
 // Member requests are collapsible; active conversations stay visible. Preserve original buttons.
 const memberRequests=make('details',null,'hb13-fold');memberRequests.append(make('summary','💌 '+w()[5]));const memberReqList=make('div');memberRequests.append(memberReqList);memberMatch.insertBefore(memberRequests,$('memberMatchList'));
 const oldMmDraw=mmDraw;mmDraw=function(data){oldMmDraw(data);memberReqList.replaceChildren();const entries=[...$('memberMatchList').children].filter(e=>e.classList.contains('entry'));(data.matches||[]).forEach((m,i)=>{if(m.state==='pending'&&entries[i])memberReqList.append(entries[i]);});memberRequests.querySelector('summary').textContent='💌 '+w()[5]+' · '+(data.matches||[]).filter(m=>m.state==='pending').length;};
 const syncGate=()=>{gate.hidden=!!session||memberState?.status==='active';};new MutationObserver(syncGate).observe(workspace,{attributes:true,attributeFilter:['hidden']});syncGate();
 // The trial notice stays available but is collapsed; errors remain visible inside it.
 const status=$('status');new MutationObserver(()=>{if(status.textContent.trim()&&status.textContent!==t('loading')&&!session&&memberState?.status!=='active')noticeFold.open=true;}).observe(status,{childList:true,subtree:true,characterData:true});
}
const compactCSS=`
.hb13-hide{display:none!important}
body[data-hb13="match"] #memberArea{padding:0;border:0;background:transparent;margin:0}
body[data-hb13="match"] #memberArea:not(:has(#memberMatchArea:not([hidden]))){display:none!important}
body[data-hb13="match"] #memberMatchArea{border:1px solid #89749d;border-radius:18px;background:#292239;padding:14px;margin:10px 0}
body[data-hb13="match"] #memberMatchArea>p:first-of-type{font-size:12px}
.hb13-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
.hb13-person{min-width:0;border:1px solid #de85b7;border-radius:12px;padding:6px;display:flex;flex-direction:column;gap:6px;background:#3c2850;overflow-wrap:anywhere}
.hb13-avatar{width:100%;aspect-ratio:1;object-fit:cover;display:grid;place-items:center;background:#493661;border-radius:8px;font-size:32px}
.hb13-person strong{font-size:13px}.hb13-person small{font-size:11px}.hb13-person button{margin:auto 0 0;min-width:0;width:100%;font-size:12px;padding:5px 2px;background:#87315f;border-color:#de85b7}
.hb13-rec .row{align-items:center}.hb13-rec h2{font-size:17px;margin:0}.hb13-rec .row button{font-size:12px;margin:0;padding:6px}.hb13-gate{padding:0 8px}
.hb13-fold>summary{cursor:pointer;font-weight:700;color:#ffdb8e;overflow-wrap:anywhere}.hb13-fold>.card{margin:8px 0 0;padding:8px;border:0;background:transparent}.hb13-fold #alerts{max-height:34vh;overflow:auto}.hb13-fold #alerts .entry{padding:5px 0}.hb13-fold #alerts .entry small{font-size:12px}
body[data-hb13="match"] #history,body[data-hb13="match"] #memberChatHistory{max-height:40vh}
`;
export async function onRequest(context){
 const path=new URL(context.request.url).pathname;
 if(context.request.method!=='GET'||!['/love-letter/pilot.js','/love-letter/pilot.css'].includes(path))return context.next();
 const response=await context.next();if(!response.ok)return response;
 let body=await response.text();
 if(path.endsWith('/pilot.js')){
   const end=/\}\)\(\);\s*$/;
   if(!end.test(body)||!body.includes('function drawConvs()')||!body.includes('function mmDraw('))return new Response(body,response);
   body=body.replace(end,()=>`\n;(${compactExchangeUI.toString()})();\n})();\n`);
 }else body+='\n'+compactCSS;
 const headers=new Headers(response.headers);for(const k of ['content-length','content-encoding','etag'])headers.delete(k);headers.set('Cache-Control','no-store');headers.set('X-HB-UI','78.13');return new Response(body,{status:response.status,statusText:response.statusText,headers});
}
