// translate-widget.js
function googleTranslateElementInit() {
    new google.translate.TranslateElement(
        { pageLanguage: 'en', includedLanguages: 'en,fr', autoDisplay: false },
        'google_translate_element'
    );
}

function currentLang() {
    var match = document.cookie.match(/googtrans=\/en\/(\w+)/);
    return match ? match[1] : 'en';
}

function setSiteLanguage(lang) {
    var domain = window.location.hostname;
    
    if (lang === 'en') {
        // Nuke cookies across all possible domain and subdomain combinations
        var domainsToClear = [domain, '.' + domain];
        if (domain.startsWith('www.')) {
            var rootDomain = domain.substring(4);
            domainsToClear.push(rootDomain);
            domainsToClear.push('.' + rootDomain);
        }
        
        domainsToClear.forEach(function(d) {
            document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=' + d + ';';
        });
        document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    } else {
        // Set French translation cookies
        document.cookie = 'googtrans=/en/' + lang + '; path=/; max-age=31536000';
        document.cookie = 'googtrans=/en/' + lang + '; domain=.' + domain + '; path=/; max-age=31536000';
    }
    
    location.reload();
}

function updateLangButtons(lang) {
    document.querySelectorAll('.lang-toggle-btn').forEach(function (btn) {
        var target = lang === 'fr' ? 'en' : 'fr';
        btn.textContent = target.toUpperCase();
        btn.dataset.target = target;
        btn.setAttribute('aria-label', 'Switch site language to ' + (target === 'fr' ? 'French' : 'English'));
    });
}

function hideGoogleBanner() {
    var banner = document.querySelector('.goog-te-banner-frame');
    if (banner) banner.style.display = 'none';
    document.body.style.top = '0px';

    var tooltip = document.getElementById('goog-gt-tt');
    if (tooltip) tooltip.style.display = 'none';
    
    document.querySelectorAll('.skiptranslate').forEach(function(el) {
        if(el.nodeName === 'IFRAME') {
             el.style.display = 'none';
        }
    });
}

function protectBrandNames() {
    const brandRegex = /New Generation/g;
    const ignoreClass = 'notranslate';

    function walkDOM(node) {
        if (node.nodeType === 3) { 
            const text = node.nodeValue;
            if (brandRegex.test(text) && node.parentNode && !node.parentNode.classList.contains(ignoreClass)) {
                const span = document.createElement('span');
                span.innerHTML = text.replace(brandRegex, '<span class="notranslate" translate="no">$&</span>');
                node.parentNode.replaceChild(span, node);
            }
        } else if (node.nodeType === 1 && node.nodeName !== 'SCRIPT' && node.nodeName !== 'STYLE' && !node.classList.contains(ignoreClass)) {
            for (let i = 0; i < node.childNodes.length; i++) {
                walkDOM(node.childNodes[i]);
            }
        }
    }
    
    walkDOM(document.body);
}

document.addEventListener('DOMContentLoaded', function () {
    updateLangButtons(currentLang());
    protectBrandNames();

    setInterval(hideGoogleBanner, 100);

    var observer = new MutationObserver(function () {
        if (document.querySelector('.lang-toggle-btn')) {
            updateLangButtons(currentLang());
            protectBrandNames();
            observer.disconnect();
        }
    });
    observer.observe(document.body, { childList: true, subtree: true });

    document.addEventListener('click', function (e) {
        var btn = e.target.closest('.lang-toggle-btn');
        if (!btn) return;
        var target = btn.dataset.target || 'fr';
        setSiteLanguage(target);
    });
});