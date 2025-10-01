/* ===================================================================
   ROUTES PAGE JAVASCRIPT (V3 - SEO & UX ENHANCED) | SHRISH TRAVELS
   Fetches route data, dynamically builds the page, and optimizes SEO.
   =================================================================== */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. DOM Element Selection ---
    const searchInput = document.getElementById('route-search');
    const filterButtons = document.querySelectorAll('.filter-button');
    const routesGrid = document.querySelector('.routes-grid');

    // --- 2. Fetch and Render Routes ---

    /**
     * Fetches the route data, builds the HTML, and updates SEO schema.
     */
    async function initializeRoutes() {
        try {
            const response = await fetch('assets/data/routes.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const routesData = await response.json();
            
            // Build the HTML for the route cards
            renderRouteCards(routesData);
            
            // **NEW**: Dynamically update the SEO schema in the <head>
            updateSchema(routesData);
            
            // Set up the search and filter functionality
            setupFiltering(routesData);

        } catch (error) {
            console.error("Could not fetch or process routes data:", error);
            if (routesGrid) {
                routesGrid.innerHTML = '<p>Could not load routes. Please try again later.</p>';
            }
        }
    }
    
    /**
     * Creates the HTML for each route card and adds it to the grid.
     * @param {Array} routesData - The array of route objects from JSON.
     */
    function renderRouteCards(routesData) {
        if (!routesGrid) return;
        routesGrid.innerHTML = '';

        if (routesData.length === 0) {
            routesGrid.innerHTML = '<p>No routes available at the moment.</p>';
            return;
        }

        routesData.forEach(route => {
            const originLower = route.origin.toLowerCase().replace(' ', '-');
            const destLower = route.destination.toLowerCase().replace(' ', '-');
            // Create a comprehensive string for searching
            const dataName = `${route.origin} ${route.destination} ${route.destination_tamil} ${route.category_display} ${route.search_keywords.join(' ')}`;

            const card = document.createElement('div');
            card.className = 'route-card';
            // Use the main category slug for filtering
            card.dataset.category = route.category; 
            card.dataset.name = dataName.toLowerCase();
            card.setAttribute('data-aos', 'fade-up');

            // Use the first image in the array for the thumbnail
            const imageUrl = route.image_path[0] || 'default.webp';

            card.innerHTML = `
                <img src="assets/images/routes/${imageUrl}" alt="Scenic view of ${route.destination}">
                <div class="card-content">
                    <span class="card-tag ${route.category}">${route.category_display}</span>
                    <h3>${route.origin} → ${route.destination}</h3>
                    <p class="route-duration"><i class="ri-time-line"></i> Approx. ${route.duration}</p>
                    <a href="routes/${originLower}-to-${destLower}.html" class="cta-btn primary">View Details</a>
                </div>
            `;
            routesGrid.appendChild(card);
        });
    }

    /**
     * **NEW FUNCTION:** Dynamically populates the Schema.org ItemList.
     * This is crucial for SEO, AEO, and AI Agentic Search.
     * @param {Array} routesData - The array of route objects from JSON.
     */
    function updateSchema(routesData) {
        const schemaScript = document.querySelector('script[type="application/ld+json"]');
        if (!schemaScript) return;

        try {
            const schema = JSON.parse(schemaScript.textContent);
            
            // Check if the schema is a CollectionPage with a mainEntity
            if (schema['@type'] === 'CollectionPage' && schema.mainEntity) {
                const itemListElements = routesData.map((route, index) => {
                    const originLower = route.origin.toLowerCase().replace(' ', '-');
                    const destLower = route.destination.toLowerCase().replace(' ', '-');
                    
                    return {
                        "@type": "ListItem",
                        "position": index + 1,
                        "item": {
                            "@type": "TravelAction",
                            "name": `Trip from ${route.origin} to ${route.destination}`,
                            "url": `https://travels.shrishgroup.com/routes/${originLower}-to-${destLower}.html`,
                            "fromLocation": { "@type": "City", "name": route.origin },
                            "toLocation": { "@type": "City", "name": route.destination }
                        }
                    };
                });
                
                // Update the itemListElement in the schema
                schema.mainEntity.itemListElement = itemListElements;
                
                // Write the updated schema back to the script tag
                schemaScript.textContent = JSON.stringify(schema, null, 2);
            }
        } catch (error) {
            console.error("Failed to update SEO schema:", error);
        }
    }

    /**
     * Sets up event listeners for search and filtering with an interactive dropdown.
     */
    function setupFiltering(routesData) {
        const routeCards = document.querySelectorAll('.route-card');
        const searchResultsDropdown = document.getElementById('search-results-dropdown');
        let activeCategory = 'all';
        let searchTerm = '';
    
        const filterRoutes = () => {
            const matchingRoutes = [];
            const gridMatchingRoutes = [];

            // Get all routes that match the search term first
            if (searchTerm) {
                routesData.forEach(route => {
                    const routeName = (route.datasetName || `${route.origin} ${route.destination} ${route.destination_tamil} ${route.category_display} ${route.search_keywords.join(' ')}`).toLowerCase();
                    if(routeName.includes(searchTerm)){
                        matchingRoutes.push(route);
                    }
                });
            }

            // Filter the main grid based on both category and search
            routeCards.forEach(card => {
                const cardCategory = card.dataset.category || '';
                const cardName = card.dataset.name || '';
                
                const categoryMatch = activeCategory === 'all' || card.dataset.category.split(' ').includes(activeCategory);
                const searchMatch = !searchTerm || cardName.includes(searchTerm);
    
                if (categoryMatch && searchMatch) {
                    card.classList.remove('hidden');
                } else {
                    card.classList.add('hidden');
                }
            });

            // Update the search dropdown with routes matching the search term
            updateDropdown(matchingRoutes);
        };

        const updateDropdown = (matchingRoutes) => {
            if (!searchResultsDropdown) return;
            searchResultsDropdown.innerHTML = '';

            if (searchTerm.length === 0) {
                searchResultsDropdown.classList.add('hidden');
                return;
            }

            if (matchingRoutes.length > 0) {
                matchingRoutes.forEach(route => {
                    const originLower = route.origin.toLowerCase().replace(' ', '-');
                    const destLower = route.destination.toLowerCase().replace(' ', '-');
                    const item = document.createElement('a');
                    item.className = 'search-result-item';
                    item.href = `routes/${originLower}-to-${destLower}.html`;
                    item.innerHTML = `${route.origin} → ${route.destination} <small>(${route.category_display})</small>`;
                    searchResultsDropdown.appendChild(item);
                });
            } else {
                const noResults = document.createElement('div');
                noResults.className = 'no-results-message';
                noResults.textContent = 'No routes found. Request a custom trip below!';
                searchResultsDropdown.appendChild(noResults);
            }
            searchResultsDropdown.classList.remove('hidden');
        };
    
        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                activeCategory = button.dataset.filter;
                filterButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                filterRoutes();
            });
        });
    
        if (searchInput) {
            searchInput.addEventListener('input', () => {
                searchTerm = searchInput.value.toLowerCase().trim();
                filterRoutes();
            });
            document.addEventListener('click', (e) => {
                if (!e.target.closest('.search-bar-container')) {
                    searchResultsDropdown.classList.add('hidden');
                }
            });
        }
    }

    // --- 3. Initial Call ---
    initializeRoutes();

});