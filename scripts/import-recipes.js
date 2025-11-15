// scripts/import-recipes.js
require('dotenv').config();

const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const { createClient } = require('@supabase/supabase-js');

// ---------- Paths ----------
const CSV_FILE = path.join(__dirname, '..', 'Food Ingredients and Recipe Dataset with Image Name Mapping.csv');
const IMAGES_DIR = path.join(__dirname, '..', 'Food Images', 'Food Images');

// ---------- Supabase init ----------
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error("❌ Missing Supabase environment variables. Check .env");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: false }
});

// ---------- Helper functions ----------
function singleQuotedArrayStringToJson(str) {
  if (!str) return [];
  let s = str.trim().replace(/[\u2018\u2019]/g, "'");
  s = s.replace(/'((?:\\'|[^'])*?)'/g, (_m, inner) => `"${inner.replace(/"/g, '\\"')}"`);
  return s;
}

function parseJsonArray(str) {
  if (!str) return [];
  str = String(str).trim();
  try {
    if (str.startsWith("[") && str.endsWith("]")) {
      return JSON.parse(str);
    }
  } catch {}
  try {
    const converted = singleQuotedArrayStringToJson(str);
    return JSON.parse(converted);
  } catch {}
  return str.split(",").map(s => s.trim()).filter(Boolean);
}

function splitInstructions(text) {
  if (!text) return [];
  return text.split("\n").map(s => s.trim()).filter(Boolean);
}

function estimateDifficulty(ingredients, steps) {
  if (ingredients.length < 5) return "easy";
  if (ingredients.length < 10) return "medium";
  return "hard";
}

function estimateCookingTime(steps) {
  if (steps.length < 5) return 20;
  if (steps.length < 10) return 40;
  return 60;
}

function findImageFile(name) {
  if (!name) return null;
  const tries = [
    `${name}.jpg`,
    `-${name}.jpg`,
    `${name}.jpeg`,
    `${name}.png`
  ];
  for (const f of tries) {
    const full = path.join(IMAGES_DIR, f);
    if (fs.existsSync(full)) return full;
  }
  return null;
}

async function uploadImage(imagePath, recipeId) {
  try {
    const buffer = fs.readFileSync(imagePath);
    const fileName = `recipe-${recipeId}-${Date.now()}.jpg`;
    const filePath = `recipes/${fileName}`;

    const { error: uploadErr } = await supabase.storage
      .from('recipe-images')
      .upload(filePath, buffer, { contentType: 'image/jpeg' });

    if (uploadErr) {
      console.error("Image upload error:", uploadErr.message);
      return null;
    }

    const { data: urlData } = supabase.storage
      .from('recipe-images')
      .getPublicUrl(filePath);

    return urlData.publicUrl;
  } catch (err) {
    console.error("Image upload exception:", err.message);
    return null;
  }
}

// ---------- CSV read ----------
async function readCsv(limit) {
  return new Promise((resolve, reject) => {
    const rows = [];
    fs.createReadStream(CSV_FILE)
      .pipe(csv())
      .on("data", row => {
        if (!limit || rows.length < limit) rows.push(row);
      })
      .on("end", () => resolve(rows))
      .on("error", reject);
  });
}

// ---------- Main import ----------
async function runImport(limit) {
  console.log("📦 Loading CSV...");
  const rows = await readCsv(limit);
  console.log("Rows loaded:", rows.length);

  // Get a valid user
  const { data: users } = await supabase.from("users").select("id").limit(1);
  if (!users || !users.length) {
    console.error("❌ No users found in DB.");
    process.exit(1);
  }
  const userId = users[0].id;

  let imported = 0;

  for (const row of rows) {
    try {
      const title = row.Title?.trim();
      if (!title) continue;

      const ingredients = parseJsonArray(row.Cleaned_Ingredients || row.Ingredients);
      const steps = splitInstructions(row.Instructions || "");

      const recipe = {
        user_id: userId,
        title,
        description: `Delicious ${title}`,
        category_id: null,
        cuisine_id: null,
        cooking_time: estimateCookingTime(steps),
        difficulty: estimateDifficulty(ingredients, steps),  // matches ENUM
        servings: 4,
        status: 'pending',   // matches your ENUM
      };

      // Insert recipe
      const { data: created, error: insertErr } = await supabase
        .from("recipes")
        .insert([recipe])
        .select()
        .single();

      if (insertErr) {
        console.error("❌ Insert error:", insertErr.message);
        continue;
      }

      const recipeId = created.id;

      // Insert ingredients
      if (ingredients.length) {
        const ingRows = ingredients.map(i => ({
          recipe_id: recipeId,
          name: i,
        }));
        await supabase.from("ingredients").insert(ingRows);
      }

      // Insert steps
      if (steps.length) {
        const stepRows = steps.map((s, idx) => ({
          recipe_id: recipeId,
          step_number: idx + 1,
          instruction: s,
        }));
        await supabase.from("steps").insert(stepRows);
      }

      // Handle image
      if (row.Image_Name) {
        const img = findImageFile(row.Image_Name);
        if (img) {
          const url = await uploadImage(img, recipeId);
          if (url) {
            await supabase.from("recipe_images").insert({
              recipe_id: recipeId,
              image_url: url,
              is_primary: true
            });
          }
        }
      }

      imported++;
      console.log(`Imported: ${title}`);

    } catch (err) {
      console.error("Unexpected error:", err.message);
    }
  }

  console.log("🎉 Import done!");
  console.log("Imported:", imported);
}

runImport(process.argv.includes("--limit") ? Number(process.argv.pop()) : 1000);
