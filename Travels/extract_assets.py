import os
import re

ROOT_DIR = "."   # current folder (Travels)
OUTPUT_FILE = "assets_used.txt"

patterns = [
    r'["\'(](?:\.\./)?assets/[^"\'\)]*?["\')]',   
    r'https?://[^\s"\']+'                         
]

def extract_assets_from_file(filepath):
    assets = []
    try:
        with open(filepath, "r", encoding="utf-8") as f:
            content = f.read()
            for pat in patterns:
                matches = re.findall(pat, content)
                for m in matches:
                    cleaned = m.strip('"\'()')
                    assets.append(cleaned)
    except Exception as e:
        print(f"Error reading {filepath}: {e}")
    return assets

def normalize_path(ref):
    if ref.startswith("../assets/"):
        return ref.replace("../assets/", "assets/")
    return ref

def main():
    all_assets = {}
    
    for subdir, _, files in os.walk(ROOT_DIR):
        for file in files:
            if file.endswith((".html", ".css", ".js", ".xml", ".toml")):
                filepath = os.path.join(subdir, file)
                refs = extract_assets_from_file(filepath)
                for ref in refs:
                    normalized = normalize_path(ref)
                    all_assets[ref] = normalized
    
    with open(OUTPUT_FILE, "w", encoding="utf-8") as out:
        for ref, norm in sorted(all_assets.items()):
            out.write(f"{ref} - {norm}\n")

    print(f"✅ Extracted {len(all_assets)} assets into {OUTPUT_FILE}")

if __name__ == "__main__":
    main()
