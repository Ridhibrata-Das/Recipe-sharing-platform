# Recipe Datasets for Starter Database

## Recommended Recipe Data Sources

Here are some great sources for recipe datasets you can use to populate your database:

### 1. **RecipeNLG Dataset**
- **Source**: https://www.kaggle.com/datasets/pesapap/recipenlg
- **Description**: Large dataset with 2+ million recipes
- **Format**: JSON/CSV
- **Fields**: Title, ingredients, instructions, NER (named entity recognition)
- **Best for**: Bulk importing recipes

### 2. **Recipe1M+ Dataset**
- **Source**: http://pic2recipe.csail.mit.edu/
- **Description**: 1M+ recipes with images
- **Format**: JSON
- **Fields**: Title, ingredients, instructions, images
- **Best for**: Recipes with images

### 3. **Food.com Recipes**
- **Source**: https://www.kaggle.com/datasets/shuyangli94/food-com-recipes-and-user-interactions
- **Description**: 230K+ recipes with ratings and reviews
- **Format**: CSV
- **Fields**: Recipe details, ingredients, steps, ratings, reviews
- **Best for**: Recipes with user interactions

### 4. **AllRecipes Dataset**
- **Source**: Various web scraping sources (check legality)
- **Description**: Popular recipes from AllRecipes.com
- **Format**: JSON/CSV
- **Fields**: Title, ingredients, instructions, ratings, reviews
- **Best for**: Popular, well-tested recipes

### 5. **BBC Good Food**
- **Source**: Public API or web scraping (check terms)
- **Description**: Curated recipes from BBC
- **Format**: JSON
- **Fields**: Title, ingredients, instructions, images, nutrition
- **Best for**: High-quality, tested recipes

## Quick Start Dataset (Already Created)

I've created a `starter_recipes.sql` file with 10 sample recipes:
1. Classic Chocolate Chip Cookies
2. Spaghetti Carbonara
3. Chicken Tikka Masala
4. Classic Caesar Salad
5. Margherita Pizza
6. Pad Thai
7. Fudgy Chocolate Brownies
8. French Onion Soup
9. Quick Chicken Stir Fry
10. Fluffy Pancakes

## How to Use Starter Recipes

1. **Make sure you have at least one user in your database**
   - Sign up through the app first
   - Or create a user manually in Supabase

2. **Run the starter recipes SQL**:
   - Go to Supabase SQL Editor
   - Copy and paste the contents of `supabase/starter_recipes.sql`
   - Run the SQL script
   - The recipes will be assigned to the first user in your database

## Importing Large Datasets

If you want to import a large dataset:

1. **Convert to SQL format**:
   ```sql
   INSERT INTO recipes (user_id, title, description, ...) VALUES
   (...),
   (...);
   ```

2. **Or use Supabase Import**:
   - Go to Supabase Dashboard
   - Use the Table Editor
   - Import CSV/JSON files

3. **Or create a script**:
   - Use Node.js/Python to read the dataset
   - Insert recipes via Supabase API
   - Handle categories, cuisines, ingredients, and steps

## Sample Recipe Data Structure

When importing recipes, make sure to:
- Assign each recipe to a user (user_id)
- Set status to 'published' for immediate visibility
- Create corresponding ingredients records
- Create corresponding steps records
- Optionally add recipe images

## Categories and Cuisines

The schema already includes sample categories and cuisines:
- **Categories**: Appetizer, Main Course, Dessert, Breakfast, Lunch, Dinner, Snack, Beverage, Salad, Soup
- **Cuisines**: Italian, Mexican, Asian, American, Indian, French, Mediterranean, Thai, Japanese, Chinese

You can add more by inserting into the `categories` and `cuisines` tables.

## Tips

1. **Start small**: Import 10-50 recipes first to test
2. **Verify data**: Check that all relationships are correct
3. **Add images**: Upload recipe images to Supabase Storage
4. **Test search**: Make sure search functionality works with imported data
5. **Check performance**: Monitor database performance with larger datasets
