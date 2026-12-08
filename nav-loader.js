// nav-loader.js - Always fetches fresh navbar.html without getting stuck in cache
document.addEventListener("DOMContentLoaded", () => {
    const placeholder = document.getElementById("navbar-placeholder");
    if (!placeholder) return;

    // Clear out any old stuck navbar HTML from sessionStorage
    Object.keys(sessionStorage).forEach(key => {
        if (key.startsWith('cached_navbar_html')) {
            sessionStorage.removeItem(key);
        }
    });

    // Fetch fresh navbar.html every time using a timestamp + no-store
    fetch(`navbar.html?t=${new Date().getTime()}`, { cache: "no-store" })
        .then(res => {
            if (!res.ok) throw new Error("Failed to load navbar.html");
            return res.text();
        })
        .then(html => {
            placeholder.innerHTML = html;
            initNavbarLogic();
        })
        .catch(err => console.error("Navbar Loader Error:", err));
});

function initNavbarLogic() {
    const currentPath = window.location.pathname.toLowerCase();

    const dairyKeywords = [
        'dairy', 'bakery', 'chocolate', 'ice-cream', 
        'fruit-fillings', 'retail-powders', 'flavored-powders', 
        'dairy-products', 'dairy-solutions'
    ];
    const pharmaKeywords = [
        'dental', 'bona-aid', 'restorative', 'endodontics', 
        'orthodontics', 'implant', 'prosthetics', 'perio-surgery', 
        'pharma'
    ];

    const isDairyPage = dairyKeywords.some(kw => currentPath.includes(kw));
    const isPharmaPage = pharmaKeywords.some(kw => currentPath.includes(kw));

    // Hide Pharma on Dairy pages, and hide Dairy on Pharma/Dental pages
    if (isDairyPage) {
        document.querySelectorAll('.nav-pharma-item').forEach(el => el.style.display = 'none');
    } else if (isPharmaPage) {
        document.querySelectorAll('.nav-dairy-item').forEach(el => el.style.display = 'none');
    }

    // Mobile Menu Toggle Logic
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const iconBars = document.getElementById('icon-bars');
    const iconClose = document.getElementById('icon-close');

    if (mobileBtn && mobileMenu) {
        mobileBtn.addEventListener('click', () => {
            const isHidden = mobileMenu.classList.toggle('hidden');
            if (iconBars && iconClose) {
                iconBars.classList.toggle('block', isHidden);
                iconBars.classList.toggle('hidden', !isHidden);
                iconClose.classList.toggle('block', !isHidden);
                iconClose.classList.toggle('hidden', isHidden);
            }
        });
    }

    // Mobile Dropdowns Logic
    document.querySelectorAll('.mobile-dropdown-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const content = this.nextElementSibling;
            const icon = this.querySelector('i.fa-caret-down');
            if (content) {
                content.classList.toggle('hidden');
                content.classList.toggle('flex');
                if (icon) {
                    icon.style.transform = content.classList.contains('hidden') ? "rotate(0deg)" : "rotate(180deg)";
                }
            }
        });
    });

    // Dark/Light Theme Toggle Logic
    const htmlEl = document.documentElement;
    document.querySelectorAll('.theme-toggle-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            htmlEl.classList.toggle('dark');
            localStorage.theme = htmlEl.classList.contains('dark') ? 'dark' : 'light';
        });
    });

    // Language Toggle Logic (if translate-widget.js is present)
    document.querySelectorAll('.lang-toggle-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (typeof toggleLanguage === 'function') {
                toggleLanguage();
            }
        });
    });
}