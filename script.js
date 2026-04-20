const birth = new Date('2002-12-26');
function calcUptime() {
    const now = new Date();
    const diff = Math.floor((now - birth) / 1000);
    const y = Math.floor(diff / 31536000);
    const d = Math.floor((diff % 31536000) / 86400);
    const h = Math.floor((diff % 86400) / 3600);
    const m = Math.floor((diff % 3600) / 60);
    document.getElementById('uptime').textContent = `${y}y ${d}d ${h}h ${m}m`;
}
calcUptime();
setInterval(calcUptime, 60000);

let lang = 'en';

function toggleLang() {
    lang = lang === 'en' ? 'pt' : 'en';

    document.getElementById('flag-active').textContent = lang === 'en' ? '🇺🇸' : '🇧🇷';
    document.getElementById('lang-label').textContent  = lang === 'en' ? 'EN'   : 'PT';
    document.getElementById('flag-other').textContent  = lang === 'en' ? '🇧🇷' : '🇺🇸';
    document.getElementById('lang-other').textContent  = lang === 'en' ? 'PT'   : 'EN';

    document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
    applyLang();
}

function applyLang() {
    document.querySelectorAll(`[data-${lang}]`).forEach(el => {
        if (el.classList.contains('exp-bullets')) return;

        const val = el.getAttribute(`data-${lang}`);
        if (val === null) return;
        if (val.includes('<')) {
            el.innerHTML = val;
        } else {
            el.textContent = val;
        }
    });

    document.querySelectorAll('.exp-bullets').forEach(ul => {
        const raw = ul.getAttribute(`data-${lang}-items`);
        if (!raw) return;
        try {
            const items = JSON.parse(raw);
            ul.innerHTML = items.map(i => `<li>${i}</li>`).join('');
        } catch (e) {
            console.warn('Could not parse bullet items:', e);
        }
    });
}

const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            e.target.classList.add('visible');
            observer.unobserve(e.target);
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll('.section').forEach(s => observer.observe(s));

function scrollToId(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

(function () {
    const el = document.getElementById('ascii');
    if (!el) return;
    const text = el.textContent;
    el.textContent = '';
    el.style.opacity = '1';
    let i = 0;
    const interval = setInterval(() => {
        el.textContent += text[i];
        i++;
        if (i >= text.length) clearInterval(interval);
    }, 6);
})();