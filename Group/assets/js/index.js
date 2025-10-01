/* ===================================================================
   INDEX.JS | SHRISH GROUP
   - Handles homepage-specific functionalities.
   - Dynamically renders content for ventures, projects, and news.
   - Powers the infinite milestone scroller.
   =================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. DOM Element Selection ---
    const venturesGrid = document.querySelector('.ventures-grid');
    const projectsGrid = document.querySelector('.projects-grid'); // We'll add this to the HTML later
    const newsList = document.querySelector('.news-list'); // We'll add this to the HTML later
    const milestoneScrollContainer = document.querySelector('.milestone-scroll-container');
    const milestoneGrid = document.querySelector('.milestone-grid');

    // --- 2. Dynamic Content Data (from your existing file) ---
    const venturesData = [
        { title: "Web Development", description: "Building stunning, modern, and high-performance digital experiences for your brand.", icon: "fa-solid fa-code" },
        { title: "Data Analysis", description: "Transforming raw data into actionable insights for strategic business growth and planning.", icon: "ri-bar-chart-2-line" },
        { title: "Freelancing", description: "Offering flexible, expert solutions across diverse professional fields, tailored to your specific needs.", icon: "ri-user-line" }
    ];

    const projectsData = [
        {
            title: "Luxury Residential Complex",
            meta: "Location: Chennai | Service: Construction",
            description: "A multi-unit residential project focused on modern design and state-of-the-art amenities for a premium living experience.",
            imageSrc: "assets/images/projects/project-complex.webp",
            caseStudyLink: "assets/docs/case-studies/project1.pdf"
        },
        {
            title: "Highway Infrastructure Project",
            meta: "Location: Tamil Nadu | Service: Civil Contract",
            description: "A government-contracted project to build a key section of a national highway, ensuring durability and high-quality standards.",
            imageSrc: "assets/images/projects/project-highway.webp",
            caseStudyLink: "assets/docs/case-studies/project2.pdf"
        },
        {
            title: "Corporate Headquarters",
            meta: "Location: Coimbatore | Service: Construction & Design",
            description: "Designed and constructed a state-of-the-art, sustainable office building for a multinational corporation, delivered ahead of schedule.",
            imageSrc: "https://placehold.co/800x600/5A20C2/CFD2D5?text=Corporate+Office",
            caseStudyLink: "assets/docs/case-studies/project3.pdf"
        }
    ];
    
    // --- 3. Render Functions ---

    /**
     * Renders the venture cards into the ventures grid.
     */
    function renderVentures() {
        if (!venturesGrid) return;
        let venturesHTML = '';
        venturesData.forEach(venture => {
            venturesHTML += `
                <div class="venture-card" data-aos="zoom-in">
                    <div class="venture-icon"><i class="${venture.icon}"></i></div>
                    <h4>${venture.title}</h4>
                    <p>${venture.description}</p>
                </div>
            `;
        });
        venturesGrid.innerHTML = venturesHTML;
    }

    /**
     * Renders the project cards into the projects grid.
     * NOTE: We need to add a <section id="our-projects"> with a .projects-grid div to index.html for this to show.
     */
    function renderProjects() {
        if (!projectsGrid) return;
        let projectsHTML = '';
        projectsData.forEach(project => {
            projectsHTML += `
                <div class="project-card" data-aos="fade-up">
                    <div class="project-image-container">
                        <img src="${project.imageSrc}" alt="${project.title}" class="project-image" loading="lazy">
                    </div>
                    <div class="project-info">
                        <h3>${project.title}</h3>
                        <p class="project-meta">${project.meta}</p>
                        <p class="project-description">${project.description}</p>
                        <a href="${project.caseStudyLink}" class="btn secondary" target="_blank">View Case Study <i class="ri-arrow-right-line"></i></a>
                    </div>
                </div>
            `;
        });
        projectsGrid.innerHTML = projectsHTML;
    }


    /**
     * Powers the infinite horizontal scroll for the milestones section.
     *
     */
    function initMilestoneScroller() {
        if (!milestoneScrollContainer || !milestoneGrid) return;

        // Clone the content for a seamless loop
        const clonedContent = milestoneGrid.innerHTML;
        milestoneGrid.innerHTML += clonedContent;

        let isHovering = false;
        const scrollSpeed = 0.5;

        function autoScroll() {
            if (!isHovering) {
                milestoneScrollContainer.scrollLeft += scrollSpeed;
                if (milestoneScrollContainer.scrollLeft >= milestoneGrid.scrollWidth / 2) {
                    milestoneScrollContainer.scrollLeft = 0; // Reset scroll position
                }
            }
            requestAnimationFrame(autoScroll); // Create a smooth animation loop
        }

        milestoneScrollContainer.addEventListener('mouseenter', () => { isHovering = true; });
        milestoneScrollContainer.addEventListener('mouseleave', () => { isHovering = false; });

        autoScroll();
    }


    // --- 4. Initializations ---
    
    // Call all the functions to build the page content
    renderVentures();
    // renderProjects(); // We will uncomment this once the HTML section is added
    initMilestoneScroller();
});