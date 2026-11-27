// 본인의 GitHub 아이디로 변경하세요.
const USERNAME = 'YOUR_GITHUB_USERNAME';
const TOPIC = 'portfolio';
const $ = id => document.getElementById(id);
const api = 'https://api.github.com';
let repos = [], routeVersion = 0;
async function get(url) {
  const res = await fetch(url, {headers:{Accept:'application/vnd.github+json'}});
  if (!res.ok) throw new Error(res.status === 403 || res.status === 429 ? 'GitHub API 호출 제한에 도달했습니다. 잠시 후 다시 시도하세요.' : `GitHub 요청 실패 (${res.status})`);
  return res.json();
}
function link(label,url){const a=document.createElement('a');a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
function render(){
  const q=$('search').value.toLowerCase(), lang=$('language').value;
  const filtered=repos.filter(r=>(!lang||r.language===lang)&&`${r.name} ${r.description||''}`.toLowerCase().includes(q));
  $('projects').replaceChildren(); $('count').textContent=`(${filtered.length})`;
  $('status').textContent=filtered.length?'':'표시할 프로젝트가 없습니다. 공개 저장소에 portfolio 태그를 추가해 주세요.';
  for(const r of filtered){const a=document.createElement('a');a.className='project';a.href='#project/'+encodeURIComponent(r.name);const h=document.createElement('h3');h.textContent=r.name;const p=document.createElement('p');p.textContent=r.description||'프로젝트 상세 설명 보기';const m=document.createElement('span');m.className='meta';m.textContent=`${r.language||'언어 미지정'} · ${r.updated_at.slice(0,10)} · 상세 보기 →`;a.append(h,p,m);$('projects').append(a);}
}
async function route(){
  const version=++routeVersion;const hash=location.hash;
  $('listing').hidden=hash.startsWith('#project/');$('detail').hidden=!$('listing').hidden;
  if(!$('listing').hidden)return;
  let name;try{name=decodeURIComponent(hash.slice(9));}catch{name='';}
  const r=repos.find(x=>x.name===name);$('projectTitle').textContent=name;$('links').replaceChildren();$('readme').textContent='README 불러오는 중…';
  if(!r){$('readme').textContent='프로젝트를 찾을 수 없습니다.';return;}
  $('links').append(link('GitHub 소스 코드 ↗',r.html_url));
  if(r.homepage){try{const u=new URL(r.homepage);if(['https:','http:'].includes(u.protocol))$('links').append(link('실행 사이트 ↗',u.href));}catch{}}
  try{
    const data=await get(`${api}/repos/${encodeURIComponent(r.owner.login)}/${encodeURIComponent(r.name)}/readme`);
    if(version!==routeVersion)return;
    if(data.encoding!=='base64'||!data.content)throw new Error('README 내용을 불러올 수 없습니다.');
    const md=new TextDecoder().decode(Uint8Array.from(atob(data.content.replace(/\s/g,'')),c=>c.charCodeAt(0)));
    if(!window.marked||!window.DOMPurify){$('readme').textContent=md;return;}
    const fragment=DOMPurify.sanitize(marked.parse(md),{RETURN_DOM_FRAGMENT:true});
    const base=data.download_url||`https://raw.githubusercontent.com/${r.owner.login}/${r.name}/${r.default_branch}/${data.path}`;
    for(const img of fragment.querySelectorAll('img[src]')){try{const u=new URL(img.getAttribute('src'),base);if(['https:','http:'].includes(u.protocol))img.src=u.href;else img.removeAttribute('src');}catch{img.removeAttribute('src');}}
    for(const a of fragment.querySelectorAll('a[href]')){try{const u=new URL(a.getAttribute('href'),data.html_url);if(['https:','http:'].includes(u.protocol)){a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';}else a.removeAttribute('href');}catch{a.removeAttribute('href');}}
    $('readme').replaceChildren(fragment);
  }catch(e){if(version===routeVersion)$('readme').textContent=e.message+' — GitHub에서 원본을 확인하세요.';}
}
async function init(){
  $('github').href=`https://github.com/${USERNAME}`;
  if(USERNAME==='YOUR_GITHUB_USERNAME'){$('status').textContent='script.js의 USERNAME을 본인의 GitHub 아이디로 변경하세요.';return;}
  $('status').textContent='프로젝트 불러오는 중…';
  try{for(let page=1;;page++){const batch=await get(`${api}/users/${encodeURIComponent(USERNAME)}/repos?type=owner&per_page=100&sort=updated&page=${page}`);repos.push(...batch.filter(r=>r.topics?.includes(TOPIC)));if(batch.length<100)break;}
  for(const lang of [...new Set(repos.map(r=>r.language).filter(Boolean))].sort())$('language').add(new Option(lang,lang));render();await route();}catch(e){$('status').textContent=e.message;}
}
$('search').addEventListener('input',render);$('language').addEventListener('change',render);window.addEventListener('hashchange',route);
try{document.documentElement.dataset.theme=localStorage.getItem('theme')||'light';}catch{}
$('theme').addEventListener('click',()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('theme',t);}catch{}});init();
