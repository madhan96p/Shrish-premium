// ===== Shrish Group - LUXURY PREMIUM INTERACTIVE EXPERIENCE =====

// Global Variables for Luxury Experience
let isLoading = true;
let scrollPosition = 0;
let ticking = false;
let luxuryAnimationQueue = [];

// ===== LUXURY PREMIUM LOADER =====
function initLuxuryLoader() {
    // Create luxury loader HTML with premium messaging
    const loaderHTML = `
        <div class="loader-overlay" id="luxuryLoader">
            <div class="loader-content">
                <div class="loader-spinner"></div>
                <div class="loader-text">Loading Shrish Group</div>
                <div class="loader-subtitle">Driven by Trust. Built for Tomorrow.</div>
            </div>
        </div>
    `;

    // Insert loader at the beginning of body
    document.body.insertAdjacentHTML('afterbegin', loaderHTML);

    // Hide loader after page load with luxury timing
    window.addEventListener('load', () => {
        setTimeout(() => {
            const loader = document.getElementById('luxuryLoader');
            if (loader) {
                loader.classList.add('hidden');
                setTimeout(() => {
                    loader.remove();
                    isLoading = false;
                    initLuxuryScrollAnimations();
                    initLuxuryParallax();
                }, 1200);
            }
        }, 2000); // Show loader for premium experience timing
    });
}

// ===== LUXURY NAVIGATION SYSTEM =====
function initLuxuryNavigation() {
    const navbar = document.querySelector('.navbar');
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Premium navbar scroll effect with luxury timing
    function handleLuxuryNavbarScroll() {
        const scrollThreshold = 80;
        if (navbar) {
            if (window.scrollY > scrollThreshold) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        }
    }

    // Luxury mobile menu toggle with premium animations
    function toggleLuxuryMobileMenu() {
        if (hamburger) hamburger.classList.toggle('active');
        if (navMenu) navMenu.classList.toggle('active');

        // Toggle a class on the body for better scroll lock control
        document.body.classList.toggle('no-scroll', navMenu.classList.contains('active'));
    }

    // Close luxury mobile menu
    function closeLuxuryMobileMenu() {
        if (hamburger) hamburger.classList.remove('active');
        if (navMenu) navMenu.classList.remove('active');
        document.body.style.overflow = '';
        document.body.style.backdropFilter = '';
    }

    // Premium smooth scroll to sections
    function luxurySmoothScroll(sectionId) {
        const section = document.getElementById(sectionId);
        if (section) {
            const offsetTop = section.offsetTop - 90; // Account for luxury navbar height

            // Custom luxury easing scroll
            const startPosition = window.pageYOffset;
            const distance = offsetTop - startPosition;
            const duration = 1200; // Luxury scroll duration
            let start = null;

            function luxuryScrollAnimation(timestamp) {
                if (!start) start = timestamp;
                const progress = timestamp - start;
                const percentage = Math.min(progress / duration, 1);

                // Luxury easing function (cubic-bezier equivalent)
                const easeInOutCubic = percentage < 0.5
                    ? 4 * percentage * percentage * percentage
                    : (percentage - 1) * (2 * percentage - 2) * (2 * percentage - 2) + 1;

                window.scrollTo(0, startPosition + distance * easeInOutCubic);

                if (progress < duration) {
                    requestAnimationFrame(luxuryScrollAnimation);
                }
            }

            requestAnimationFrame(luxuryScrollAnimation);
        }
        closeLuxuryMobileMenu();
    }

    // Luxury active link highlighting with premium effects
    function updateLuxuryActiveLink() {
        const sections = document.querySelectorAll('section[id]');
        const scrollPos = window.scrollY + 120;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');
            const correspondingLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);

            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                navLinks.forEach(link => link.classList.remove('active'));
                if (correspondingLink) {
                    correspondingLink.classList.add('active');
                }
            }
        });
    }

    // Premium event listeners with luxury debouncing
    let scrollTimeout;
    window.addEventListener('scroll', () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            handleLuxuryNavbarScroll();
            updateLuxuryActiveLink();
        }, 10);
    });

    if (hamburger) {
        hamburger.addEventListener('click', toggleLuxuryMobileMenu);
    }

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            luxurySmoothScroll(targetId);
        });
    });

    // Make luxury scroll function globally available
    window.scrollToSection = luxurySmoothScroll;
}

// ===== LUXURY HERO ANIMATIONS =====
function initLuxuryHeroAnimations() {
    // Premium statistics counter with luxury easing
    function luxuryAnimateCounter(element, target, duration = 3000) {
        let start = 0;
        const startTime = performance.now();

        function updateLuxuryCounter(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Luxury easing for counter animation
            const easeOutExpo = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
            const currentValue = Math.floor(start + (target - start) * easeOutExpo);

            element.textContent = currentValue.toLocaleString();

            if (progress < 1) {
                requestAnimationFrame(updateLuxuryCounter);
            } else {
                element.textContent = target.toLocaleString();
            }
        }

        requestAnimationFrame(updateLuxuryCounter);
    }

    // Premium intersection observer for luxury timing
    const luxuryObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counters = entry.target.querySelectorAll('.stat-number[data-target]');
                counters.forEach((counter, index) => {
                    const target = parseInt(counter.getAttribute('data-target'));
                    // Stagger luxury counter animations
                    setTimeout(() => {
                        luxuryAnimateCounter(counter, target);
                    }, index * 200);
                });
                luxuryObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.6,
        rootMargin: '0px 0px -100px 0px'
    });

    const heroSection = document.getElementById('home');
    if (heroSection) {
        luxuryObserver.observe(heroSection);
    }
}

// ===== LUXURY SCROLL ANIMATIONS =====
function initLuxuryScrollAnimations() {
    const luxuryAnimatedElements = document.querySelectorAll(
        '.fade-in, .slide-in-left, .slide-in-right, .animate-on-scroll'
    );

    const luxuryObserverOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -80px 0px'
    };

    const luxuryScrollObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Add luxury stagger delay for premium effect
                setTimeout(() => {
                    if (entry.target.classList.contains('fade-in')) {
                        entry.target.classList.add('visible');
                    } else if (entry.target.classList.contains('slide-in-left')) {
                        entry.target.classList.add('visible');
                    } else if (entry.target.classList.contains('slide-in-right')) {
                        entry.target.classList.add('visible');
                    } else if (entry.target.classList.contains('animate-on-scroll')) {
                        entry.target.classList.add('animated');
                    }
                }, index * 100); // Luxury stagger timing

                luxuryScrollObserver.unobserve(entry.target);
            }
        });
    }, luxuryObserverOptions);

    luxuryAnimatedElements.forEach(element => {
        luxuryScrollObserver.observe(element);
    });
}

// ===== LUXURY PARALLAX EFFECTS =====
function initLuxuryParallax() {
    const floatingElements = document.querySelectorAll('.floating-element');
    const heroSection = document.querySelector('.hero-section');

    function updateLuxuryParallax() {
        if (!heroSection) return;

        const scrolled = window.pageYOffset;
        const heroHeight = heroSection.offsetHeight;
        const scrollPercent = scrolled / heroHeight;

        if (scrollPercent <= 1) {
            floatingElements.forEach((element, index) => {
                const speed = 0.3 + (index * 0.1);
                const yPos = scrolled * speed;
                const rotation = scrolled * 0.05;

                element.style.transform = `translateY(${yPos}px) rotate(${rotation}deg)`;
                element.style.opacity = 1 - (scrollPercent * 0.5);
            });
        }
    }

    // Throttled luxury parallax for performance
    let parallaxTicking = false;
    window.addEventListener('scroll', () => {
        if (!parallaxTicking) {
            requestAnimationFrame(() => {
                updateLuxuryParallax();
                parallaxTicking = false;
            });
            parallaxTicking = true;
        }
    });
}

// ===== LUXURY MODAL SYSTEM =====
function initLuxuryModals() {
    // Premium About Modal with luxury animations
    window.openAboutModal = function () {
        const modal = document.getElementById('aboutModal');
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';

            // Add luxury focus management
            const firstFocusable = modal.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
            if (firstFocusable) {
                setTimeout(() => firstFocusable.focus(), 300);
            }
        }
    };

    window.closeAboutModal = function (event) {
        if (event.target === event.currentTarget || event.target.classList.contains('modal-close')) {
            const modal = document.getElementById('aboutModal');
            if (modal) {
                modal.classList.remove('active');
                document.body.style.overflow = '';
            }
        }
    };

    // Luxury Division Navigation
    window.openDivision = function (division) {
        // Add luxury loading state
        showLuxuryNotification('Redirecting to premium division...', 'info');

        setTimeout(() => {
            if (division === 'associates') {
                window.open('/shrish-associates/home.html', '_blank');
            } else if (division === 'travels') {
                window.open('/shrish-travels/home.html', '_blank');
            }
        }, 800);
    };

    // Luxury keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const activeModal = document.querySelector('.modal-overlay.active');
            if (activeModal) {
                activeModal.classList.remove('active');
                document.body.style.overflow = '';
            }
        }
    });
}

// ===== LUXURY FORM HANDLING =====
function initLuxuryFormHandling() {
    const contactForm = document.getElementById('shrishContactForm');

    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const submitBtn = this.querySelector('button[type="submit"]');
            submitBtn.disabled = true;

            const name = this.querySelector('#name').value;
            const userEmail = this.querySelector('#email').value;
            const division = this.querySelector('#division').value;
            const message = this.querySelector('#message').value;

            // Determine the recipient email based on the selected division
            let recipientEmail = 'saravanaperumal0994@gmail.com'; // Default/General
            if (division === 'travels') {
                recipientEmail = 'shrishtravels1@gmail.com';
            }

            // Construct the mailto link
            const subject = `New Inquiry from ${name} for ${division}`;
            const body = `Hello Shrish Group, You have a new inquiry with the following details:\nName: ${name}\nEmail: ${userEmail}\nDivision: ${division}\nMessage: ${message.replace(/\n/g, '%0D%0A')}`;

            window.location.href = `mailto:${recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

            // Optional: Show a notification that the email client is opening
            alert('Your message is ready to be sent. Please complete the action in your email client.');

            // Re-enable the button after a short delay
            setTimeout(() => {
                submitBtn.disabled = false;
                this.reset();
            }, 3000);
        });

        // Add luxury form field animations
        const formFields = contactForm.querySelectorAll('input, select, textarea');
        formFields.forEach(field => {
            field.addEventListener('focus', function () {
                this.parentElement.style.transform = 'translateY(-2px)';
                this.parentElement.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
            });

            field.addEventListener('blur', function () {
                this.parentElement.style.transform = 'translateY(0)';
            });
        });
    }
}

// ===== LUXURY NOTIFICATION SYSTEM =====
function showLuxuryNotification(message, type = 'info') {
    // Create luxury notification element
    const iconMap = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        warning: 'fas fa-exclamation-triangle',
        info: 'fas fa-info-circle'
    };

    const notification = document.createElement('div');
    notification.className = `luxury-notification luxury-notification-${type}`;
    notification.innerHTML = `
        <i class="luxury-notification-icon ${iconMap[type]}"></i>
        <span class="luxury-notification-message">${message}</span>
        <button class="luxury-notification-close">&times;</button>
    `;

    const closeBtn = notification.querySelector('.luxury-notification-close');
    closeBtn.addEventListener('click', () => {
        removeLuxuryNotification(notification);
    });

    document.body.appendChild(notification);

    // Luxury animate in
    setTimeout(() => {
        notification.classList.add('visible');
    }, 100);

    // Auto remove after luxury timing
    setTimeout(() => {
        removeLuxuryNotification(notification);
    }, 6000);

    function removeLuxuryNotification(notif) {
        notif.classList.remove('visible');
        setTimeout(() => {
            if (notif.parentNode) {
                notif.parentNode.removeChild(notif);
            }
        }, 500);
    }
}

// ===== LUXURY ENHANCED INTERACTIONS =====
function initLuxuryInteractions() {
    // Premium ripple effect for luxury buttons
    function createLuxuryRipple(event) {
        const button = event.currentTarget;
        const circle = document.createElement('span');
        const diameter = Math.max(button.clientWidth, button.clientHeight);
        const radius = diameter / 2;

        circle.style.width = circle.style.height = `${diameter}px`;
        circle.style.left = `${event.clientX - button.offsetLeft - radius}px`;
        circle.style.top = `${event.clientY - button.offsetTop - radius}px`;
        circle.classList.add('ripple');

        const ripple = button.getElementsByClassName('ripple')[0];
        if (ripple) {
            ripple.remove();
        }

        button.appendChild(circle);

        // Remove ripple after animation
        setTimeout(() => {
            if (circle.parentNode) {
                circle.parentNode.removeChild(circle);
            }
        }, 800);
    }

    // Apply luxury ripple effect to premium buttons
    document.querySelectorAll('button, .btn, .cta-btn, .service-btn, .btn-legacy').forEach(button => {
        button.style.position = 'relative';
        button.style.overflow = 'hidden';
        button.addEventListener('click', createLuxuryRipple);
    });

    // Luxury hover effects for cards
    const luxuryCards = document.querySelectorAll('.service-card, .leader-card, .visual-card, .contact-item');
    luxuryCards.forEach(card => {
        card.addEventListener('mouseenter', function () {
            this.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
        });
    });

    // Premium magnetic effect for luxury buttons
    const luxuryButtons = document.querySelectorAll('.cta-btn, .service-btn');
    luxuryButtons.forEach(button => {
        button.addEventListener('mousemove', function (e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            this.style.transform = `translate(${x * 0.1}px, ${y * 0.1}px)`;
        });

        button.addEventListener('mouseleave', function () {
            this.style.transform = 'translate(0, 0)';
        });
    });
}

// ===== LUXURY PERFORMANCE OPTIMIZATIONS =====
function initLuxuryPerformanceOptimizations() {
    // Premium throttle function for luxury performance
    function luxuryThrottle(func, limit) {
        let inThrottle;
        return function () {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // Luxury optimized scroll handler
    const luxuryScrollHandler = luxuryThrottle(() => {
        scrollPosition = window.pageYOffset;
        if (!ticking) {
            requestAnimationFrame(() => {
                // Handle luxury scroll-based animations
                ticking = false;
            });
            ticking = true;
        }
    }, 16);

    window.addEventListener('scroll', luxuryScrollHandler);

    // Premium lazy loading for luxury images
    const luxuryImages = document.querySelectorAll('img[data-src]');
    const luxuryImageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                img.classList.add('luxury-loaded');
                luxuryImageObserver.unobserve(img);
            }
        });
    }, {
        rootMargin: '100px 0px'
    });

    luxuryImages.forEach(img => luxuryImageObserver.observe(img));
}

// ===== LUXURY ACCESSIBILITY ENHANCEMENTS =====
function initLuxuryAccessibility() {
    // Premium focus management for luxury modals
    const luxuryModals = document.querySelectorAll('.modal-overlay');
    luxuryModals.forEach(modal => {
        modal.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                const focusableElements = modal.querySelectorAll(
                    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
                );
                const firstElement = focusableElements[0];
                const lastElement = focusableElements[focusableElements.length - 1];

                if (e.shiftKey && document.activeElement === firstElement) {
                    e.preventDefault();
                    lastElement.focus();
                } else if (!e.shiftKey && document.activeElement === lastElement) {
                    e.preventDefault();
                    firstElement.focus();
                }
            }
        });
    });

    // Luxury skip link for premium accessibility
    const luxurySkipLink = document.createElement('a');
    luxurySkipLink.href = '#main';
    luxurySkipLink.textContent = 'Skip to main content';
    luxurySkipLink.className = 'luxury-skip-link';
    luxurySkipLink.style.cssText = `
        position: absolute;
        top: -50px;
        left: 20px;
        background: linear-gradient(135deg, #1e3a8a, #3b82f6);
        color: white;
        padding: 12px 20px;
        text-decoration: none;
        border-radius: 8px;
        z-index: 1000;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        font-weight: 600;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
    `;

    luxurySkipLink.addEventListener('focus', () => {
        luxurySkipLink.style.top = '20px';
    });

    luxurySkipLink.addEventListener('blur', () => {
        luxurySkipLink.style.top = '-50px';
    });

    document.body.insertBefore(luxurySkipLink, document.body.firstChild);
}

// ===== LUXURY SMOOTH SCROLLING ENHANCEMENTS =====
function initLuxurySmoothScrolling() {
    // Premium smooth scrolling for all luxury internal links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);

            if (targetElement) {
                const offsetTop = targetElement.offsetTop - 90;

                // Luxury custom scroll animation
                const startPosition = window.pageYOffset;
                const distance = offsetTop - startPosition;
                const duration = 1200;
                let start = null;

                function luxuryScrollStep(timestamp) {
                    if (!start) start = timestamp;
                    const progress = timestamp - start;
                    const percentage = Math.min(progress / duration, 1);

                    // Premium easing function
                    const easeInOutQuart = percentage < 0.5
                        ? 8 * percentage * percentage * percentage * percentage
                        : 1 - 8 * (--percentage) * percentage * percentage * percentage;

                    window.scrollTo(0, startPosition + distance * easeInOutQuart);

                    if (progress < duration) {
                        requestAnimationFrame(luxuryScrollStep);
                    }
                }

                requestAnimationFrame(luxuryScrollStep);
            }
        });
    });
}

// ===== LUXURY MAIN INITIALIZATION =====
function initLuxuryExperience() {
    // Initialize all luxury components
    initLuxuryLoader();
    initLuxuryNavigation();
    initLuxuryHeroAnimations();
    initLuxuryModals();
    initLuxuryFormHandling();
    initLuxurySmoothScrolling();
    initLuxuryPerformanceOptimizations();
    initLuxuryAccessibility();
    initLuxuryInteractions();

    // Add luxury animation classes to elements with premium timing
    setTimeout(() => {
        // Add luxury fade-in classes to sections
        document.querySelectorAll('section').forEach((section, index) => {
            section.classList.add('animate-on-scroll');
            section.style.animationDelay = `${index * 0.15}s`;
        });

        // Add luxury slide-in classes to cards with stagger
        document.querySelectorAll('.service-card, .leader-card, .contact-item').forEach((card, index) => {
            card.classList.add('fade-in');
            card.style.animationDelay = `${index * 0.2}s`;
        });

        // Add luxury feature animations
        document.querySelectorAll('.feature-item').forEach((item, index) => {
            item.classList.add('slide-in-left');
            item.style.animationDelay = `${index * 0.1}s`;
        });
    }, 200);

    // Premium welcome message for luxury experience
    setTimeout(() => {
        if (!sessionStorage.getItem('luxuryWelcomeShown')) {
            showLuxuryNotification('Welcome to Shrish Group - Business Solutions', 'info');
            sessionStorage.setItem('luxuryWelcomeShown', 'true');
        }
    }, 3000);
}

// ===== LUXURY ERROR HANDLING =====
window.addEventListener('error', (e) => {
    console.error('Shrish Group Luxury Experience - Error:', e.error);
    // Premium error reporting could be added here
});

// ===== LUXURY PERFORMANCE MONITORING =====
window.addEventListener('load', () => {
    // Premium performance metrics
    const luxuryPerformance = performance.getEntriesByType('navigation')[0];
    console.log('Shrish Group Luxury Experience - Load Time:', luxuryPerformance.loadEventEnd - luxuryPerformance.loadEventStart, 'ms');
});

// ===== START LUXURY EXPERIENCE =====
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLuxuryExperience);
} else {
    initLuxuryExperience();
}

// ===== LUXURY EXPORT FOR TESTING =====
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initLuxuryExperience,
        initLuxuryNavigation,
        initLuxuryHeroAnimations,
        initLuxuryScrollAnimations,
        showLuxuryNotification
    };
}
