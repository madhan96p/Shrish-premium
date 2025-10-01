import os
import json

# ===============================================================================
# DATA LOADER
# This function loads all route data from the external JSON file.
# ===============================================================================
def load_routes_data():
    """Loads route data from the JSON file."""
    # The JSON path is now relative to the script's location
    script_dir = os.path.dirname(os.path.abspath(__file__))
    # Assuming routes.json is in a sub-directory: assets/data/
    json_path = os.path.join(script_dir, 'assets', 'data', 'routes.json')
    try:
        with open(json_path, 'r', encoding='utf-8') as f:
            print(f"Reading data from {json_path}...")
            return json.load(f)
    except FileNotFoundError:
        print(f"\033[91mError: '{json_path}' not found. Please ensure the file exists.\033[0m")
        return None
    except json.JSONDecodeError:
        print(f"\033[91mError: Could not decode JSON. Please check for syntax errors in '{json_path}'.\033[0m")
        return None

# ===============================================================================
# SCRIPT LOGIC
# This part of the script reads the template and generates the files.
# ===============================================================================
def generate_route_pages(routes_data):
    """
    Reads the route data, processes the template, and generates individual HTML pages.
    """
    # Get the directory of the current script
    script_dir = os.path.dirname(os.path.abspath(__file__))
    # Output directory for the generated files (e.g., ../routes/)
    output_dir = os.path.abspath(os.path.join(script_dir, 'routes'))
    # Path to the template file (e.g., ../route_template.html)
    template_path = os.path.abspath(os.path.join(script_dir, 'route_template.html'))
    
    # Create the 'routes' directory if it doesn't exist
    try:
        os.makedirs(output_dir, exist_ok=True)
        print(f"Directory '{output_dir}' is ready.")
    except OSError as e:
        print(f"Error creating directory {output_dir}: {e}")
        return

    # Read the master HTML template
    try:
        with open(template_path, 'r', encoding='utf-8') as f:
            template_content = f.read()
        print(f"Successfully loaded {template_path}.")
    except FileNotFoundError:
        print(f"\033[91mError: '{template_path}' not found. Please create it first.\033[0m")
        return

    # --- Loop through each route and generate its page ---
    for route in routes_data:
        try:
            # Create a fresh copy of the template content for this route
            page_content = template_content

            # --- 1. HANDLE COMPLEX/STRUCTURED PLACEHOLDERS ---

            # A. Process `image_path` for the slideshow
            image_list = route.get('image_path', [])
            if not isinstance(image_list, list):
                image_list = [image_list]
            page_content = page_content.replace('{image_path_json}', json.dumps(image_list))

            # B. Process `route_highlights` to create an HTML list
            highlights_html = ""
            for highlight in route.get('route_highlights', []):
                highlights_html += f"                        <li>{highlight}</li>\n"
            page_content = page_content.replace('{route_highlights_html}', highlights_html)

            # C. Process `vehicle_suggestions` to create a comma-separated string
            vehicle_str = ", ".join(route.get('vehicle_suggestions', []))
            page_content = page_content.replace('{vehicle_suggestions_str}', vehicle_str)

            # D. Process `faq` to create dynamic FAQ items
            faq_html = ""
            for item in route.get('faq', []):
                question = item.get('question', 'No question provided')
                answer = item.get('answer', 'No answer provided')
                faq_html += f"""                        <div class="faq-item" data-aos="fade-up">
                            <button class="faq-question">
                                <span>{question}</span>
                                <i class="ri-add-line icon-open"></i><i class="ri-subtract-line icon-close"></i>
                            </button>
                            <div class="faq-content">
                                <p>{answer}</p>
                            </div>
                        </div>\n"""
            page_content = page_content.replace('{route_specific_faq_html}', faq_html)
            
            # --- 2. HANDLE SIMPLE STRING PLACEHOLDERS ---

            # Replace all other placeholders with the route's specific data
            processed_keys = {'image_path', 'route_highlights', 'vehicle_suggestions', 'faq'}
            for key, value in route.items():
                if key not in processed_keys:
                    page_content = page_content.replace(f"{{{key}}}", str(value))
            
            # --- 3. HANDLE DERIVED PLACEHOLDERS ---

            # Create and replace lowercase, hyphenated versions for URLs and filenames
            origin_lower = route['origin'].lower().replace(' ', '-')
            destination_lower = route['destination'].lower().replace(' ', '-')
            page_content = page_content.replace('{origin_lower}', origin_lower)
            page_content = page_content.replace('{destination_lower}', destination_lower)
            
            # --- 4. WRITE THE FINAL FILE ---

            # Define the output filename and path
            filename = f"{origin_lower}-to-{destination_lower}.html"
            output_path = os.path.join(output_dir, filename)

            # Write the new HTML file
            with open(output_path, 'w', encoding='utf-8') as f:
                f.write(page_content)
            
            # Print a success message in green
            print(f"\033[92m✅ Successfully generated:\033[0m {output_path}")

        except Exception as e:
            # Print an error message in red
            print(f"\033[91m❌ Error processing '{route.get('origin', 'N/A')} to {route.get('destination', 'N/A')}': {e}\033[0m")

# --- Run the generator ---
if __name__ == "__main__":
    print("--- Starting Shrish Travels Route Page Generator ---")
    routes_data = load_routes_data()
    if routes_data:
        generate_route_pages(routes_data)
        print("\n\033[94m--- All route pages have been generated successfully! ---\033[0m")
    else:
        print("\n\033[91m--- Script finished with errors. No pages were generated. ---\033[0m")