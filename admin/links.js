/**
 * Shrish Group Links Hub - FULLY FEATURED SCRIPT (REVISED)
 *
 * This script handles all dynamic functionality, including:
 * 1. Deep linking via URL hash (#travels or #associates).
 * 2. Skeleton loading animations for smooth content switching.
 * 3. Dynamic updating of page title, description, and social links.
 * 4. Interactive notification panel.
 * 5. "Copy Link" and "Share" functionality for each link card.
 * 6. The "Explore" modal.
 */
document.addEventListener('DOMContentLoaded', () => {

    // --- 1. Element References ---
    const container = document.querySelector('.profile-container');
    const exploreBtn = document.getElementById('explore-btn');
    const modalOverlay = document.getElementById('explore-modal');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalButtons = document.querySelector('.modal-buttons');
    const profileTitle = document.getElementById('profile-title');
    const profileSubtitle = document.getElementById('profile-subtitle');
    const socialIconsContainer = document.getElementById('social-icons-container');
    const notificationsBtn = document.getElementById('notifications-btn');
    const notificationPanel = document.getElementById('notification-panel');
    const metaDescriptionTag = document.querySelector('meta[name="description"]');
    const actionMenu = document.getElementById('link-actions-menu');


    // --- Data for dynamic content ---
    const socialLinks = {
        travels: `
            <a href="https://wa.me/918883451668?text=Hello%20ShRish%20Travels%20%F0%9F%91%8B%2C%0AI'm%20interested%20in%20your%20travel%20services" aria-label="Chat with Shrish Travels on WhatsApp" target="_blank"><i class="fab fa-whatsapp"></i></a>
            <a href="https://www.youtube.com/@ShRishTravels" target="_blank" rel="noopener noreferrer" aria-label="Shrish Travels on YouTube"><i class="fab fa-youtube"></i></a>
            <a href="https://www.instagram.com/shrish_travels" target="_blank" rel="noopener noreferrer" aria-label="Shrish Travels on Instagram"><i class="fab fa-instagram"></i></a>
            <a href="mailto:shrishtravels1@gmail.com" aria-label="Email Shrish Travels Support"><i class="fas fa-envelope"></i></a>
        `,
        associates: `
            <a href="https://wa.me/919176500207?text=Hi%20shrish%20associates" aria-label="Contact Shrish Associates on WhatsApp" target="_blank"><i class="fab fa-whatsapp"></i></a>
            <a href="mailto:saravanaperumal0994@gmail.com" aria-label="Email Shrish Travels Support"><i class="fas fa-envelope"></i></a>
            <a href="https://www.instagram.com/saravanaperumal0994" target="_blank" rel="noopener noreferrer" aria-label="Saravanaperumal on Instagram"><i class="fab fa-instagram"></i></a>
        `
    };

    // --- 2. Animation & UI Functions ---

    // Fades in elements with a stagger effect
    const animateIn = (selector) => {
        document.querySelectorAll(selector).forEach((el, index) => {
            setTimeout(() => {
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
            }, 10 + (index * 75));
        });
    };

    // Shows skeleton loading cards
    const showSkeleton = (section) => {
        const cardCount = section.querySelectorAll('.link-card:not(.skeleton)').length;
        const groups = section.querySelectorAll('.link-group');
        const groupCount = groups.length;

        if (groupCount === 0) return;

        const cardsPerGroup = Math.ceil(cardCount / groupCount);

        groups.forEach(group => {
            group.innerHTML = `<h2 class="link-group-title skeleton">&nbsp;</h2>` +
                Array(cardsPerGroup).fill('<div class="link-card skeleton"><span class="link-icon-left"></span><span class="link-text"></span><i class="fas fa-ellipsis-vertical link-icon-right"></i></div>').join('');
        });

        section.style.display = 'flex';
        animateIn(`#${section.id} .skeleton`);
    };

    // --- 3. Core Content Switching Logic ---
    const linkGroupCache = {};

    const switchContent = (targetId) => {
        const targetSection = document.getElementById(targetId);
        if (!targetSection) return;

        if (!linkGroupCache[targetId]) {
            linkGroupCache[targetId] = [];
            targetSection.querySelectorAll('.link-group').forEach(group => {
                linkGroupCache[targetId].push(group.innerHTML);
            });
        }

        document.querySelectorAll('.links-section').forEach(section => {
            section.style.display = 'none';
        });

        showSkeleton(targetSection);
        targetSection.style.display = 'flex';

        setTimeout(() => {
            const originalGroups = linkGroupCache[targetId];
            if (originalGroups) {
                targetSection.querySelectorAll('.link-group').forEach((group, index) => {
                    group.innerHTML = originalGroups[index] || '';
                });
            }

            profileTitle.textContent = targetSection.dataset.title;
            profileSubtitle.textContent = targetSection.dataset.subtitle;
            document.title = targetSection.dataset.title + " | Shrish Group";
            metaDescriptionTag.setAttribute('content', targetSection.dataset.description);

            if (targetId === 'travels-links') {
                socialIconsContainer.innerHTML = socialLinks.travels;
            } else if (targetId === 'associates-links') {
                socialIconsContainer.innerHTML = socialLinks.associates;
            }

            window.location.hash = targetId.replace('-links', '');
            animateIn(`#${targetId} .link-card`);
        }, 150);
    };

    // --- 4. Popup & Modal Functionality ---
    const closeModal = () => modalOverlay?.classList.remove('show');
    const closeAllPopups = () => {
        actionMenu?.classList.remove('show');
        notificationPanel?.classList.remove('show');
    };

    // --- 5. Event Listeners & Initial Page Setup ---

    // Initial container animation
    setTimeout(() => {
        container.style.opacity = '1';
        container.style.transform = 'scale(1)';

        // **FIX #1: Make the "Group Tools & Utilities" section visible on load.**
        // animateIn('.link-group-static .link-card');
    }, 10);

    // DEEP LINKING: Check URL hash on page load
    const currentHash = window.location.hash;
    if (currentHash === '#associates') {
        switchContent('associates-links');
    } else {
        switchContent('travels-links');
    }

    // Modal listeners
    exploreBtn?.addEventListener('click', () => {
        closeAllPopups();
        modalOverlay.classList.add('show');
    });
    modalCloseBtn?.addEventListener('click', closeModal);
    modalOverlay?.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });
    modalButtons?.addEventListener('click', (e) => {
        const button = e.target.closest('.modal-btn');
        if (button && button.dataset.target) {
            switchContent(button.dataset.target);
            closeModal();
        }
    });

    // Notification panel listener
    notificationsBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        actionMenu?.classList.remove('show');
        notificationPanel.classList.toggle('show');

        // ADDED: Animate the links inside the panel when it's opened
        if (notificationPanel.classList.contains('show')) {
            animateIn('#notification-panel .link-card');
        }
    });
    // Global click listener to handle all popups and menus
    document.addEventListener('click', (e) => {
        const target = e.target;
        const isEllipsis = target.classList.contains('link-icon-right');
        const isActionMenuClick = actionMenu?.contains(target);

        if (!isEllipsis && !isActionMenuClick) {
            actionMenu?.classList.remove('show');
        }
        if (!target.closest('#notifications-btn') && !target.closest('#notification-panel')) {
            notificationPanel?.classList.remove('show');
        }

        if (isEllipsis) {
            e.preventDefault();
            e.stopPropagation();

            const linkCard = target.closest('.link-card');
            const url = linkCard.href;
            const title = linkCard.querySelector('.link-text').textContent;

            const rect = target.getBoundingClientRect();
            const containerRect = container.getBoundingClientRect();

            // **FIX #2: Correctly calculate menu's top position relative to the container.**
            // The horizontal 'right' position is now handled by CSS.
            actionMenu.style.top = `${rect.top - containerRect.top + rect.height}px`;

            actionMenu.dataset.url = url;
            actionMenu.dataset.title = title;
            actionMenu.classList.toggle('show');
        }
    });

    // **FIX #3: Improved 'Copy Link' button with user feedback.**
    actionMenu?.querySelector('.copy-btn').addEventListener('click', (e) => {
        const url = actionMenu.dataset.url;
        const btn = e.currentTarget;
        if (!url || !btn) return;

        // Check for browser support
        if (!navigator.clipboard) {
            alert("Clipboard feature is not available in your browser.");
            actionMenu.classList.remove('show');
            return;
        }

        const originalText = btn.innerHTML;
        navigator.clipboard.writeText(url).then(() => {
            // Success! Notify user.
            btn.innerHTML = '<i class="fas fa-check"></i> Copied!';
            setTimeout(() => {
                btn.innerHTML = originalText;
                actionMenu.classList.remove('show');
            }, 1500);
        }).catch(err => {
            // Failure! Notify user.
            console.error('Error copying text:', err);
            btn.innerHTML = '<i class="fas fa-times"></i> Failed';
            setTimeout(() => {
                btn.innerHTML = originalText;
                actionMenu.classList.remove('show');
            }, 2000);
        });
    });

    actionMenu?.querySelector('.share-btn').addEventListener('click', () => {
        const url = actionMenu.dataset.url;
        const title = actionMenu.dataset.title;
        if (!url || !title) return;

        if (navigator.share) {
            navigator.share({ title: title, url: url }).catch(console.error);
        } else {
            alert('Share feature not supported on this browser.');
        }
        actionMenu.classList.remove('show');
    });
});

// Create and append the notification panel div if it doesn't exist
if (!document.getElementById('notification-panel')) {
    const panel = document.createElement('div');
    panel.id = 'notification-panel';
    panel.className = 'notification-panel';
    // MODIFIED: The innerHTML now contains the Group Tools
    panel.innerHTML = `
        <div class="link-group" style="gap: 12px;">
            <h2 class="link-group-title" style="margin-bottom: 4px;">Group Tools & Utilities</h2>

            <a href="https://shrishgroup.netlify.app/qr-generator" class="link-card" target="_blank"
                rel="noopener noreferrer" aria-label="Generate a QR Code">
                <i class="fas fa-qrcode link-icon-left"></i>
                <span class="link-text">QR Code Generator</span>
            </a>

        </div>
    `;
    document.querySelector('.top-nav').appendChild(panel);
}

// <a href="https://shrishgroup.netlify.app/Salary_slip" class="link-card" target="_blank"
//     rel="noopener noreferrer" aria-label="Generate a Salary Slip">
//     <i class="fas fa-file-invoice link-icon-left"></i>
//     <span class="link-text">Salary Slip Generator</span>
// </a>
// <a href="https://shrishgroup.netlify.app/duty_slip" class="link-card" target="_blank"
//     rel="noopener noreferrer" aria-label="Generate a Duty Slip">
//     <i class="fas fa-receipt link-icon-left"></i>
//     <span class="link-text">Duty Slip Generator</span>
// </a>