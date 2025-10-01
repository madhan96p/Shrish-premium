/* ===================================================================
   COMMON JAVASCRIPT (FINAL V3) | SHRISH TRAVELS
   Contains all shared scripts for Header, Footer, FAQ, etc.
   =================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. DOM Element Selection ---
    const header = document.querySelector('.header');
    const desktopNavLinks = document.querySelectorAll('.desktop-nav a:not(.logo)');
    const mobileNavItems = document.querySelectorAll('.mobile-bottom-nav .nav-item');
    const mobileHeaderTitle = document.querySelector('.header-title .main-heading');
    const copyrightYearSpan = document.getElementById('copyright-year');
    const faqItems = document.querySelectorAll('.faq-item');


    // --- 2. Page-Specific Data ---
    // Mapping of page filenames to their desired mobile header titles
    const pageTitles = {
        'index.html': 'Shrish<span class="accent"> Travels</span>',
        'services.html': 'Our Services',
        'routes.html': 'Popular Routes',
        'tariff.html': 'Transparent Tariffs',
        'booking.html': 'Book Your Ride',
        'career.html': 'Join Our Team',
        'contact.html': 'Contact Us',
        'blog.html': 'Travel Blog'
    };


    // --- 3. Core Functions ---

    /**
     * Adds a 'scrolled' class to the header when the user scrolls down.
     */
    function handleHeaderScroll() {
        if (header && window.scrollY > 50) {
            header.classList.add('scrolled');
        } else if (header) {
            header.classList.remove('scrolled');
        }
    }

    /**
     * Updates the active state for both desktop and mobile navigation links.
     */
    function updateActiveNavLinks() {
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';

        desktopNavLinks.forEach(link => {
            const linkPage = link.getAttribute('href').split('/').pop();
            if (linkPage === currentPage) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        mobileNavItems.forEach(item => {
            const itemPage = item.getAttribute('href').split('/').pop();
            if (itemPage === currentPage) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    }

    /**
     * Changes the mobile header title based on the current page.
     */
    function updateMobileHeaderTitle() {
        if (!mobileHeaderTitle) return;
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        const titleHTML = pageTitles[currentPage];

        if (titleHTML) {
            mobileHeaderTitle.innerHTML = titleHTML;
        } else {
            mobileHeaderTitle.innerHTML = 'Shrish<span class="accent"> Travels</span>';
        }
    }

    /**
     * Sets the copyright year in the footer to the current year.
     */
    function setCopyrightYear() {
        if (copyrightYearSpan) {
            copyrightYearSpan.textContent = new Date().getFullYear();
        }
    }

    /**
     * Handles the interactive FAQ accordion functionality.
     */
    function initializeFAQAccordion() {
        faqItems.forEach(item => {
            const question = item.querySelector('.faq-question');
            if (question) {
                question.addEventListener('click', () => {
                    const content = item.querySelector('.faq-content');
                    const isActive = item.classList.contains('active');

                    // Close all other items for a clean, single-open accordion
                    faqItems.forEach(otherItem => {
                        if (otherItem !== item) {
                            otherItem.classList.remove('active');
                            otherItem.querySelector('.faq-content').style.maxHeight = null;
                        }
                    });

                    // Toggle the clicked item
                    if (!isActive) {
                        item.classList.add('active');
                        content.style.maxHeight = content.scrollHeight + 'px';
                    } else {
                        item.classList.remove('active');
                        content.style.maxHeight = null;
                    }
                });
            }
        });
    }


    // --- 4. Event Listeners & Initializations ---
    window.addEventListener('scroll', handleHeaderScroll);

    // Initial function calls when the page loads
    handleHeaderScroll();
    updateActiveNavLinks();
    updateMobileHeaderTitle();
    setCopyrightYear();
    initializeFAQAccordion();

    // --- 5. Global Popup Handler ---
    const bookingPopup = document.getElementById('booking-popup');
    const popupOkBtn = document.getElementById('popup-ok');

    function showPopup() {
        if (bookingPopup) {
            bookingPopup.classList.remove('hidden');
            setTimeout(() => {
                bookingPopup.style.opacity = '1';
                bookingPopup.querySelector('.popup-content').style.transform = 'scale(1)';
            }, 10);
        }
    }

    function hidePopup() {
        if (bookingPopup) {
            bookingPopup.style.opacity = '0';
            bookingPopup.querySelector('.popup-content').style.transform = 'scale(0.9)';
            setTimeout(() => {
                bookingPopup.classList.add('hidden');
            }, 300);
        }
    }

    if (popupOkBtn) {
        popupOkBtn.addEventListener('click', hidePopup);
    }
    if (bookingPopup) {
        bookingPopup.addEventListener('click', (e) => {
            if (e.target === bookingPopup) {
                hidePopup();
            }
        });
    }
});