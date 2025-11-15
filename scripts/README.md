# Recipe Import Script

This script imports recipes from the CSV file and matches them with images from the Food Images folder.

## Prerequisites

1. Install dependencies:
```bash
npm install
```

2. Make sure you have a `.env.local` file with:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key  # Optional, for admin access
```

3. Ensure you have:
   - At least one user in your database (the script will use the first user)
   - A Supabase Storage bucket named `recipe-images` created
   - The CSV file: `Food Ingredients and Recipe Dataset with Image Name Mapping.csv`
   - The images folder: `Food Images/Food Images/`

## Usage

### Import all recipes (may take a while):
```bash
npm run import-recipes
```

### Import first 10 recipes (for testing):
```bash
npm run import-recipes -- --limit=10
```

### Import recipes starting from index 100:
```bash
npm run import-recipes -- --start=100
```

### Import 50 recipes starting from index 200:
```bash
npm run import-recipes -- --limit=50 --start=200
```

## What the script does:

1. Reads the CSV file and parses recipe data
2. Extracts ingredients from the `Cleaned_Ingredients` column
3. Splits instructions into step-by-step instructions
4. Matches images from the Food Images folder by filename
5. Uploads images to Supabase Storage (bucket: `recipe-images`)
6. Creates recipes in the database with:
   - Title, description
   - Ingredients (parsed with quantities and units)
   - Steps (from instructions)
   - Recipe images (if image found)
   - Estimated cooking time and difficulty

## Notes:

- The script processes recipes one at a time to avoid overwhelming the API
- Images are uploaded to Supabase Storage with the path: `recipes/recipe-{id}-{timestamp}.jpg`
- Recipes are created with status `published` by default
- Categories and cuisines are set to null initially (you can categorize later)
- If an image is not found, the recipe is still created without an image

## Troubleshooting:

- **No users found**: Create a user by signing up through the app first
- **Storage bucket not found**: Create a bucket named `recipe-images` in Supabase Storage
- **Image not found**: The script will continue even if an image is missing
- **Rate limiting**: The script includes delays to avoid API rate limits
