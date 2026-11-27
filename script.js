
const USERNAME = 'dreaminh07';
const $ = id => document.getElementById(id);

let repos = [];
let version = 0;

let config = {
    hidden: [],
    names: {},
    order: [],
    descriptions: {},
    previews: {}
};

function keyOf(r) {
    return `${r.owner}/${r.name}`;
}

function displayName(r) {
    return config.names[keyOf(r)] || r.name;
}

function displayDescription(r) {
    return config.descriptions[keyOf(r)] ||
        r.description ||
        '프로젝트 상세 설명 보기';
}

function element(tag, text, cls) {
    const e = document.createElement(tag);

    if (text) e.textContent = text;
    if (cls) e.className = cls;

    return e;
}

function safeURL(value, base) {
    try {
        const url = new URL(value, base);

        return ['https:', 'http:'].includes(url.protocol)
            ? url.href
            : null;

    } catch {
        return null;
    }
}

function link(text, url) {
    const a = element('a', text, 'button');

    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';

    return a;
}

function type(r) {
    return r.owner.toLowerCase() === USERNAME.toLowerCase()
        ? 'PERSONAL PROJECT'
        : 'TEAM / EXTERNAL PROJECT';
}

function sortProjects(a, b) {
    const ai = config.order.indexOf(keyOf(a));
    const bi = config.order.indexOf(keyOf(b));

    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;

    return (b.updated_at || '')
        .localeCompare(a.updated_at || '');
}

function render() {
    const q = $('search').value.toLowerCase();
    const lang = $('language').value;

    const filtered = repos.filter(r =>
        !config.hidden.includes(keyOf(r)) &&
        (!lang || r.language === lang) &&
        `${displayName(r)} ${r.name} ${displayDescription(r)} ${r.description || ''} ${r.owner}`
            .toLowerCase()
            .includes(q)
    ).sort(sortProjects);

    $('projects').replaceChildren();

    $('count').textContent = `(${filtered.length})`;

    $('status').textContent = filtered.length
        ? ''
        : '표시할 프로젝트가 없습니다.';

    for (const r of filtered) {
        const a = element('a', null, 'project');

        a.href = '#project/' +
            encodeURIComponent(keyOf(r));

        const tag = element('span', type(r), 'tag');

        const title = element('h3', displayName(r));

        const description = element(
            'p',
            displayDescription(r)
        );

        const language = r.language || '언어 미지정';
        const date = (r.updated_at || '').slice(0, 10);

        const meta = element(
            'span',
            `${language} · ${date} · View Project →`,
            'meta'
        );

        a.append(tag, title, description, meta);

        $('projects').append(a);
    }
}

function card(title) {
    const c = element('section', null, 'card');

    if (title) {
        c.append(element('h2', title));
    }

    return c;
}

function markdown(md, base) {
    const out = document.createDocumentFragment();

    if (!window.marked || !window.DOMPurify) {
        const c = card();

        c.append(element('p', md));
        out.append(c);

        return out;
    }

    const fragment = DOMPurify.sanitize(
        marked.parse(md),
        {
            RETURN_DOM_FRAGMENT: true
        }
    );

    for (const e of fragment.querySelectorAll('a[href], img[src]')) {
        const attr = e.tagName === 'A' ? 'href' : 'src';

        const url = safeURL(
            e.getAttribute(attr),
            base
        );

        if (url) {
            e.setAttribute(attr, url);
        } else {
            e.removeAttribute(attr);
        }

        if (attr === 'href') {
            e.target = '_blank';
            e.rel = 'noopener noreferrer';
        }
    }

    let c = card();

    for (const node of [...fragment.childNodes]) {
        if (
            node.nodeType === 1 &&
            /^H[12]$/.test(node.tagName)
        ) {
            if (c.textContent.trim() || c.children.length) {
                out.append(c);
            }

            c = card(node.textContent);

        } else {
            c.append(node);
        }
    }

    if (c.textContent.trim() || c.children.length) {
        out.append(c);
    }

    return out;
}

async function route() {
    const v = ++version;

    const detail = location.hash.startsWith('#project/');

    $('listing').hidden = detail;
    $('detail').hidden = !detail;

    if (!detail) return;

    let key;

    try {
        key = decodeURIComponent(location.hash.slice(9));
    } catch {
        key = '';
    }

    const r = repos.find(
        x => keyOf(x) === key &&
            !config.hidden.includes(keyOf(x))
    );

    $('links').replaceChildren();
    $('preview').replaceChildren();
    $('readme').replaceChildren();

    $('projectTitle').textContent = r
        ? displayName(r)
        : '프로젝트를 찾을 수 없습니다.';

    $('description').textContent = r
        ? displayDescription(r)
        : '';

    $('meta').textContent = r
        ? `${type(r)} · ${r.language || '언어 미지정'}`
        : '';

    if (!r) return;

    window.scrollTo(0, 0);

    const owner = encodeURIComponent(r.owner);
    const name = encodeURIComponent(r.name);

    const github =
        `https://github.com/${owner}/${name}`;

    $('links').append(
        link('GitHub ↗', github)
    );

    const previewURL =
        config.previews[keyOf(r)] || r.homepage;

    const home = previewURL
        ? safeURL(previewURL)
        : null;

    if (home) {
        $('links').append(
            link('실제 서비스 ↗', home)
        );

        const frame = element('iframe');

        frame.title = '실제 서비스 미리보기';
        frame.src = home;
        frame.loading = 'lazy';
        frame.referrerPolicy = 'no-referrer';

        frame.setAttribute(
            'sandbox',
            'allow-scripts allow-forms'
        );

        $('preview').append(
            frame,
            element(
                'p',
                '화면이 표시되지 않으면 실제 서비스 링크를 이용하세요.'
            )
        );

    } else {
        $('preview').append(
            element(
                'p',
                '등록된 실행 사이트가 없습니다.'
            ),
            link('GitHub에서 확인 ↗', github)
        );
    }

    const loading = card();

    loading.textContent =
        '프로젝트 설명 불러오는 중…';

    $('readme').append(loading);

    const personal = new URL(
        `details/${owner}/${name}.md`,
        location.href
    );

    try {
        const response = await fetch(personal, {
            cache: 'no-store'
        });

        if (response.ok) {
            const md = await response.text();

            if (v !== version) return;

            $('readme').replaceChildren(
                markdown(md, personal.href)
            );

            return;
        }

    } catch {}

    try {
        const response = await fetch(
            `https://api.github.com/repos/${owner}/${name}/readme`
        );

        if (!response.ok) {
            throw new Error(
                `README 요청 실패 (${response.status})`
            );
        }

        const data = await response.json();

        const bytes = Uint8Array.from(
            atob(data.content.replace(/\s/g, '')),
            c => c.charCodeAt(0)
        );

        const md = new TextDecoder().decode(bytes);

        if (v !== version) return;

        const note = card('프로젝트 공용 README');

        note.append(
            element(
                'p',
                '개인 기여 기록은 아직 작성되지 않았습니다. 아래는 원본 저장소의 설명입니다.'
            )
        );

        $('readme').replaceChildren(
            note,
            markdown(md, data.download_url)
        );

    } catch (error) {
        if (v === version) {
            const c = card('프로젝트 설명');

            c.append(
                element('p', error.message),
                link('GitHub에서 확인 ↗', github)
            );

            $('readme').replaceChildren(c);
        }
    }
}

async function loadConfig() {
    const response = await fetch(
        './portfolio-config.json',
        { cache: 'no-store' }
    );

    if (!response.ok) {
        throw new Error('포트폴리오 설정 파일을 불러올 수 없습니다.');
    }

    const data = await response.json();

    config = {
        hidden: Array.isArray(data.hidden)
            ? data.hidden : [],

        names: data.names || {},

        order: Array.isArray(data.order)
            ? data.order : [],

        descriptions: data.descriptions || {},

        previews: data.previews || {}
    };
}

async function init() {
    $('status').textContent =
        '프로젝트 불러오는 중…';

    try {
        await loadConfig();

        const response = await fetch('./projects.json', {
            cache: 'no-store'
        });

        if (!response.ok) {
            throw new Error(
                `projects.json 요청 실패 (${response.status})`
            );
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error('프로젝트 데이터 형식 오류');
        }

        repos = data.filter(r =>
            typeof r.owner === 'string' &&
            typeof r.name === 'string'
        );

        repos.sort(sortProjects);

        const languages = [...new Set(
            repos
                .filter(r => !config.hidden.includes(keyOf(r)))
                .map(r => r.language)
                .filter(Boolean)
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
