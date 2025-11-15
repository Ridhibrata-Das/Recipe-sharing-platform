#!/usr/bin/env python3
"""
Simple importer:
- Run: python csv_to_sql_with_images.py
- CSV expected: "./Food Ingredients and Recipe Dataset with Image Name Mapping.csv"
- Images expected: "./Food Images/Food Images/"
- Output saved in: "./export_package/"
"""

import csv, os, re, shutil, pathlib, json

CSV_FILE = "Food Ingredients and Recipe Dataset with Image Name Mapping.csv"
IMAGES_DIR = os.path.join("Food Images", "Food Images")
OUT_DIR = "export_package"
DEFAULT_USER_ID = "255c9897-7778-4bd7-8dde-198bd3e7a547"  # ← put your USER ID here

# ------------------------------------------------------
# Helper functions
# ------------------------------------------------------
def esc_sql(s):
    if s is None or s == "":
        return "NULL"
    return "'" + str(s).replace("'", "''") + "'"

def clean_filename(name):
    return re.sub(r'[^a-zA-Z0-9_\-\.]', '_', name)

def find_image(image_name):
    if not image_name:
        return None
    candidates = [
        f"{image_name}.jpg",
        f"-{image_name}.jpg",
        f"{image_name}.jpeg",
        f"-{image_name}.jpeg",
        f"{image_name}.png",
        f"-{image_name}.png"
    ]
    for c in candidates:
        p = os.path.join(IMAGES_DIR, c)
        if os.path.exists(p):
            return p
    return None

def parse_ingredients(raw):
    if not raw:
        return []
    s = str(raw).strip()
    if s.startswith("[") and s.endswith("]"):
        # attempt JSON
        try:
            tmp = re.sub(r"'(.*?)'", r'"\1"', s)
            arr = json.loads(tmp)
            return [str(x).strip() for x in arr]
        except:
            pass
    return [p.strip() for p in s.split(",") if p.strip()]

def split_steps(instr):
    if not instr:
        return []
    lines = [l.strip() for l in instr.splitlines() if l.strip()]
    return lines

# ------------------------------------------------------
# Main logic
# ------------------------------------------------------
def main():
    if not os.path.exists(CSV_FILE):
        print(f"❌ CSV not found: {CSV_FILE}")
        return
    
    if not os.path.exists(IMAGES_DIR):
        print(f"❌ Images folder not found: {IMAGES_DIR}")
        return

    os.makedirs(OUT_DIR, exist_ok=True)
    images_out = os.path.join(OUT_DIR, "images")
    os.makedirs(images_out, exist_ok=True)

    sql_path = os.path.join(OUT_DIR, "import_all.sql")
    map_path = os.path.join(OUT_DIR, "recipe_images_map.csv")

    # load csv
    rows = []
    with open(CSV_FILE, encoding="utf-8") as f:
        reader = csv.DictReader(f)
        rows = list(reader)

    print(f"Loaded {len(rows)} recipes.")

    with open(sql_path, "w", encoding="utf-8") as sql, open(map_path, "w", encoding="utf-8") as mapf:
        mapf.write("recipe_index,title,local_image,placeholder\n")
        sql.write("BEGIN;\n\n")

        for i, row in enumerate(rows, start=1):
            title = (row.get("Title") or f"Recipe_{i}").strip()
            instr = (row.get("Instructions") or "").strip()
            ingredients_raw = row.get("Cleaned_Ingredients") or row.get("Ingredients")
            ingredients = parse_ingredients(ingredients_raw)
            steps = split_steps(instr)

            # find image
            image_name = (row.get("Image_Name") or "").strip()
            src = find_image(image_name)
            placeholder = None

            if src:
                ext = os.path.splitext(src)[1]
                safe_name = clean_filename(f"recipe_{i}{ext}")
                dst = os.path.join(images_out, safe_name)
                shutil.copy(src, dst)
                placeholder = f"__URL__/{safe_name}"
                mapf.write(f"{i},{title},{dst},{placeholder}\n")
            else:
                mapf.write(f"{i},{title},, \n")

            # ---------- SQL ----------
            sql.write(f"-- Recipe {i}: {title}\n")
            sql.write("WITH new_recipe AS (\n")
            sql.write(
                f"  INSERT INTO public.recipes "
                f"(user_id, title, description, category_id, cuisine_id, cooking_time, difficulty, servings, status)\n"
                f"  VALUES ({esc_sql(DEFAULT_USER_ID)}, {esc_sql(title)}, {esc_sql(instr[:500])}, NULL, NULL, NULL, 'easy', 4, 'pending')\n"
                f"  RETURNING id\n"
                f")\n"
            )

            # ingredients
            if ingredients:
                sql.write("INSERT INTO public.ingredients (recipe_id, name)\n")
                sql.write("SELECT id, v.name FROM new_recipe, (VALUES\n")
                sql.write(",\n".join([f"  ({esc_sql(ing)})" for ing in ingredients]))
                sql.write(") AS v(name);\n")

            # steps
            if steps:
                sql.write("INSERT INTO public.steps (recipe_id, step_number, instruction)\n")
                sql.write("SELECT id, v.step, v.txt FROM new_recipe, (VALUES\n")
                sql.write(",\n".join([f"  ({n}, {esc_sql(t)})" for n, t in enumerate(steps, start=1)]))
                sql.write(") AS v(step, txt);\n")

            # image reference
            if placeholder:
                sql.write("INSERT INTO public.recipe_images (recipe_id, image_url, is_primary)\n")
                sql.write(f"SELECT id, {esc_sql(placeholder)}, true FROM new_recipe;\n")

            sql.write("\n")

        sql.write("COMMIT;\n")

    print("✅ DONE")
    print(f"SQL File: {sql_path}")
    print(f"Images copied to: {images_out}")
    print(f"Mapping CSV: {map_path}")
    print("\nNEXT STEPS:")
    print("1. Upload images from export_package/images/ to Supabase Storage.")
    print("2. Get public URLs of each image.")
    print("3. In import_all.sql, replace __URL__/filename with the actual public URL.")
    print("4. Paste final SQL into Supabase SQL Editor and run it.")

if __name__ == "__main__":
    main()
