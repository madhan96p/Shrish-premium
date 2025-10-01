/* ===================================================================
   COMMON JAVASCRIPT (v4 - Final Logic) | SHRISH GROUP
   - Handles includes, popups, and intelligent navigation highlighting.
   =================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // --- CORE FUNCTIONS (Loading, Popups, etc.) ---

    async function loadHTML(elementId, filePath) {
        try {
            const response = await fetch(filePath);
            if (!response.ok) throw new Error(`Could not load ${filePath}`);
            const data = await response.text();
            const element = document.getElementById(elementId);
            if (element) element.innerHTML = data;
        } catch (error) {
            console.error('Error loading HTML:', error);
        }
    }
    
    function toggleMobileMenu(show) {
        const menuPanel = document.getElementById('mobile-nav-panel');
        const menuOverlay = document.getElementById('mobile-menu-overlay');
        
        if (menuPanel) menuPanel.classList.toggle('show', show);
        if (menuOverlay) menuOverlay.classList.toggle('show', show);
        document.body.classList.toggle('noscroll', show);
    }
    
    function toggleDivisionsPopup(show) {
        const divisionsPopup = document.getElementById('divisions-popup');
        if (divisionsPopup) {
            divisionsPopup.classList.toggle('show', show);
        }
    }

    // --- NEW & IMPROVED NAVIGATION LOGIC ---

    function setActiveNavByUrl() {
        const currentPage = window.location.pathname.split('/').pop() || 'index.html'; // Default to index.html if path is empty
        const navItems = document.querySelectorAll('.mobile-bottom-nav .nav-item');
        
        navItems.forEach(item => {
            const itemPage = item.getAttribute('href');
            item.classList.toggle('active', itemPage === currentPage);
        });
    }

    function updateActiveNavOnScroll() {
        const mainHeader = document.getElementById('main-header');
        const headerHeight = mainHeader ? mainHeader.offsetHeight : 70;
        const sections = document.querySelectorAll('main section[id]');
        const navItems = document.querySelectorAll('.mobile-bottom-nav .nav-item');
        
        const onScroll = () => {
            let currentSectionId = '';
            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                if (window.scrollY >= sectionTop - headerHeight - 150) {
                    currentSectionId = section.getAttribute('id');
                }
            });

            navItems.forEach(item => {
                const itemHref = item.getAttribute('href');
                item.classList.toggle('active', itemHref === `#${currentSectionId}`);
            });
        };
        
        window.addEventListener('scroll', onScroll);
        onScroll(); // Run once on load
    }
    
    function setupEventListeners() {
        const divisionsPopup = document.getElementById('divisions-popup');
        const exploreBtnDesktop = document.getElementById('explore-divisions-btn');
        const exploreBtnMobile = document.getElementById('mobile-explore-btn');
        const popupCloseBtn = document.querySelector('.divisions-popup-close-btn');

        if (exploreBtnDesktop) exploreBtnDesktop.addEventListener('click', () => toggleDivisionsPopup(true));
        if (exploreBtnMobile) exploreBtnMobile.addEventListener('click', () => toggleDivisionsPopup(true));
        if (popupCloseBtn) popupCloseBtn.addEventListener('click', () => toggleDivisionsPopup(false));
        if (divisionsPopup) divisionsPopup.addEventListener('click', (e) => {
            if (e.target === divisionsPopup) toggleDivisionsPopup(false);
        });

        const menuToggleBtn = document.getElementById('mobile-menu-toggle');
        const menuCloseBtn = document.getElementById('mobile-menu-close');
        const menuPanel = document.getElementById('mobile-nav-panel');
        const menuOverlay = document.getElementById('mobile-menu-overlay');

        if (menuToggleBtn) menuToggleBtn.addEventListener('click', () => toggleMobileMenu(true));
        if (menuCloseBtn) menuCloseBtn.addEventListener('click', () => toggleMobileMenu(false));
        if (menuOverlay) menuOverlay.addEventListener('click', () => toggleMobileMenu(false));
        
        if (menuPanel) menuPanel.addEventListener('click', (e) => {
            if (e.target.closest('a')) toggleMobileMenu(false);
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                toggleDivisionsPopup(false);
                toggleMobileMenu(false);
            }
        });
    }

    async function initializeSite() {
        await Promise.all([
            loadHTML('main-header', '_header.html'),
            loadHTML('main-footer', '_footer.html')
        ]);
        
        if (typeof AOS !== 'undefined') {
            AOS.init({ duration: 800, once: true, offset: 50 });
        }

        const currentYearSpan = document.getElementById('currentYear');
        if (currentYearSpan) {
            currentYearSpan.textContent = new Date().getFullYear();
        }

        const mainHeader = document.getElementById('main-header');
        const heroSection = document.getElementById('home');
        if (mainHeader && heroSection) {
            const headerObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => mainHeader.classList.toggle('scrolled', !entry.isIntersecting));
            }, { rootMargin: '-70px 0px 0px 0px' });
            headerObserver.observe(heroSection);
        }

        // Check if we're on the homepage by looking for the hero section
        if (heroSection) {
            updateActiveNavOnScroll();
        } else {
            setActiveNavByUrl();
        }
        
        setupEventListeners();
    }
    
    initializeSite();
});