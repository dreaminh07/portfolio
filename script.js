
const USERNAME = 'dreaminh07';
const API = 'https://api.github.com';

const $ = id => document.getElementById(id);

let repos = [];
let routeVersion = 0;

async function get(url) {
    const response = await fetch(url, {
        headers: {
            Accept: 'application/vnd.github+json'
        }
    });

    if (!response.ok) {
        if (response.status === 403 || response.status === 429) {
            throw new Error('GitHub API 호출 제한에 도달했습니다.');
        }

        throw new Error(`GitHub 요청 실패 (${response.status})`);
    }

    return response.json();
}

function link(label, url) {
    const a = document.createElement('a');

    a.textContent = label;
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';

    return a;
}

function render() {
    const q = $('search').value.toLowerCase();
    const lang = $('language').value;

    const filtered = repos.filter(r =>
        (!lang || r.language === lang) &&
        `${r.name} ${r.description || ''} ${r.owner}`
            .toLowerCase()
            .includes(q)
    );

    $('projects').replaceChildren();

    $('count').textContent = `(${filtered.length})`;

    $('status').textContent = filtered.length
        ? ''
        : '표시할 프로젝트가 없습니다.';

    for (const r of filtered) {
        const a = document.createElement('a');

        a.className = 'project';

        a.href = '#project/' +
            encodeURIComponent(`${r.owner}/${r.name}`);

        const h = document.createElement('h3');
        h.textContent = r.name;

        const p = document.createElement('p');
        p.textContent =
            r.description || '프로젝트 상세 설명 보기';

        const m = document.createElement('span');
        m.className = 'meta';

        const type = r.owner.toLowerCase() === USERNAME.toLowerCase()
            ? '개인 저장소'
            : '팀·외부 프로젝트';

        const language = r.language || '언어 미지정';

        const date = r.updated_at
            ? r.updated_at.slice(0, 10)
            : '';

        m.textContent =
            `${type} · ${language} · ${date} · 상세 보기 →`;

        a.append(h, p, m);

        $('projects').append(a);
    }
}

async function route() {
    const version = ++routeVersion;
    const hash = location.hash;

    const isDetail = hash.startsWith('#project/');

    $('listing').hidden = isDetail;
    $('detail').hidden = !isDetail;

    if (!isDetail) {
        return;
    }

    let name;

    try {
        name = decodeURIComponent(hash.slice(9));
    } catch {
        name = '';
    }

    const r = repos.find(
        x => `${x.owner}/${x.name}` === name
    );

    $('projectTitle').textContent = r ? r.name : name;

    $('links').replaceChildren();

    $('readme').textContent = 'README 불러오는 중…';

    if (!r) {
        $('readme').textContent =
            '프로젝트를 찾을 수 없습니다.';
        return;
    }

    $('links').append(
        link('GitHub 소스 코드 ↗', r.html_url)
    );

    if (r.homepage) {
        try {
            const url = new URL(r.homepage);

            if (['https:', 'http:'].includes(url.protocol)) {
                $('links').append(
                    link('실행 사이트 ↗', url.href)
                );
            }
        } catch {}
    }

    try {
        const owner = encodeURIComponent(r.owner);
        const repo = encodeURIComponent(r.name);

        const data = await get(
            `${API}/repos/${owner}/${repo}/readme`
        );

        if (version !== routeVersion) {
            return;
        }

        if (data.encoding !== 'base64' || !data.content) {
            throw new Error('README 내용을 불러올 수 없습니다.');
        }

        const bytes = Uint8Array.from(
            atob(data.content.replace(/\s/g, '')),
            c => c.charCodeAt(0)
        );

        const md = new TextDecoder().decode(bytes);

        if (!window.marked || !window.DOMPurify) {
            $('readme').textContent = md;
            return;
        }

        const fragment = DOMPurify.sanitize(
            marked.parse(md),
            {
                RETURN_DOM_FRAGMENT: true
            }
        );

        const base = data.download_url;

        for (const img of fragment.querySelectorAll('img[src]')) {
            try {
                const url = new URL(
                    img.getAttribute('src'),
                    base
                );

                if (['https:', 'http:'].includes(url.protocol)) {
                    img.src = url.href;
                } else {
                    img.removeAttribute('src');
                }
            } catch {
                img.removeAttribute('src');
            }
        }

        for (const a of fragment.querySelectorAll('a[href]')) {
            try {
                const url = new URL(
                    a.getAttribute('href'),
                    base || data.html_url
                );

                if (['https:', 'http:'].includes(url.protocol)) {
                    a.href = url.href;
                    a.target = '_blank';
                    a.rel = 'noopener noreferrer';
                } else {
                    a.removeAttribute('href');
                }
            } catch {
                a.removeAttribute('href');
            }
        }

        $('readme').replaceChildren(fragment);

    } catch (error) {
        if (version === routeVersion) {
            $('readme').textContent =
                error.message +
                ' — GitHub에서 원본을 확인하세요.';
        }
    }
}

async function init() {
    $('github').href =
        `https://github.com/${USERNAME}`;

    $('status').textContent =
        '프로젝트 불러오는 중…';

    try {
        const response = await fetch('./projects.json', {
            cache: 'no-store'
        });

        if (!response.ok) {
            throw new Error(
                'projects.json 파일을 불러올 수 없습니다.'
            );
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error('프로젝트 데이터 형식이 올바르지 않습니다.');
        }

        repos = data;

        repos.sort((a, b) =>
            (b.updated_at || '').localeCompare(a.updated_at || '')
        );

        const languages = [...new Set(
            repos.map(r => r.language).filter(Boolean)
        )].sort();

        for (const lang of languages) {
            $('language').add(
                new Option(lang, lang)
            );
        }

        render();
        await route();

    } catch (error) {
        $('status').textContent = error.message;
        $('readme').textContent = error.message;
    }
}

$('search').addEventListener('input', render);

$('language').addEventListener('change', render);

window.addEventListener('hashchange', route);

try {
    document.documentElement.dataset.theme =
        localStorage.getItem('theme') || 'light';
} catch {}

$('theme').addEventListener('click', () => {
    const theme =
        document.documentElement.dataset.theme === 'dark'
            ? 'light'
            : 'dark';

    document.documentElement.dataset.theme = theme;

    try {
        localStorage.setItem('theme', theme);
    } catch {}
});

init();
