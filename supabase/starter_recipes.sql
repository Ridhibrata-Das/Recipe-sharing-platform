-- Starter Recipe Data
-- This file contains sample recipes to populate your database
-- Run this after running schema.sql

-- Note: Make sure you have categories and cuisines inserted first (from schema.sql)
-- Also, you'll need to replace USER_ID_PLACEHOLDER with an actual user ID from your users table

-- Get a sample user ID (or use a specific one)
-- For this example, we'll use a placeholder that you need to replace

-- Example: Get the first user ID
-- DO $$ 
-- DECLARE
--   first_user_id UUID;
-- BEGIN
--   SELECT id INTO first_user_id FROM users LIMIT 1;
--   -- Use first_user_id in the inserts below
-- END $$;

-- For now, you'll need to manually replace 'USER_ID_PLACEHOLDER' with an actual user ID

-- Recipe 1: Classic Chocolate Chip Cookies
DO $$
DECLARE
  recipe_id_var UUID;
  user_id_var UUID;
BEGIN
  -- Get first user ID
  SELECT id INTO user_id_var FROM users LIMIT 1;
  
  -- Insert recipe
  INSERT INTO recipes (id, user_id, title, description, category_id, cuisine_id, cooking_time, difficulty, servings, status) VALUES
  (
    gen_random_uuid(),
    user_id_var,
    'Classic Chocolate Chip Cookies',
    'Soft, chewy chocolate chip cookies that are perfect for any occasion. This classic recipe never fails!',
    (SELECT id FROM categories WHERE name = 'Dessert' LIMIT 1),
    (SELECT id FROM cuisines WHERE name = 'American' LIMIT 1),
    30,
    'easy',
    24,
    'published'
  ) RETURNING id INTO recipe_id_var;

  -- Ingredients for Chocolate Chip Cookies
  INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
  (recipe_id_var, 'All-purpose flour', '2.25', 'cups'),
  (recipe_id_var, 'Baking soda', '1', 'teaspoon'),
  (recipe_id_var, 'Salt', '1', 'teaspoon'),
  (recipe_id_var, 'Butter, softened', '1', 'cup'),
  (recipe_id_var, 'Granulated sugar', '0.75', 'cup'),
  (recipe_id_var, 'Brown sugar', '0.75', 'cup'),
  (recipe_id_var, 'Vanilla extract', '1', 'teaspoon'),
  (recipe_id_var, 'Eggs', '2', 'large'),
  (recipe_id_var, 'Chocolate chips', '2', 'cups');

  -- Steps for Chocolate Chip Cookies
  INSERT INTO steps (recipe_id, step_number, instruction) VALUES
  (recipe_id_var, 1, 'Preheat oven to 375°F (190°C).'),
  (recipe_id_var, 2, 'Mix flour, baking soda, and salt in a small bowl.'),
  (recipe_id_var, 3, 'Beat butter, granulated sugar, brown sugar, and vanilla in a large bowl until creamy.'),
  (recipe_id_var, 4, 'Add eggs, one at a time, beating well after each addition.'),
  (recipe_id_var, 5, 'Gradually beat in flour mixture.'),
  (recipe_id_var, 6, 'Stir in chocolate chips.'),
  (recipe_id_var, 7, 'Drop rounded tablespoons of dough onto ungreased baking sheets.'),
  (recipe_id_var, 8, 'Bake for 9 to 11 minutes or until golden brown. Cool on baking sheets for 2 minutes.');
END $$;

-- Recipe 2: Spaghetti Carbonara
INSERT INTO recipes (id, user_id, title, description, category_id, cuisine_id, cooking_time, difficulty, servings, status) VALUES
(
  gen_random_uuid(),
  (SELECT id FROM users LIMIT 1),
  'Spaghetti Carbonara',
  'A classic Italian pasta dish with eggs, cheese, pancetta, and black pepper. Simple yet delicious!',
  (SELECT id FROM categories WHERE name = 'Main Course' LIMIT 1),
  (SELECT id FROM cuisines WHERE name = 'Italian' LIMIT 1),
  20,
  'medium',
  4,
  'published'
);

INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
((SELECT id FROM recipes WHERE title = 'Spaghetti Carbonara' LIMIT 1), 'Spaghetti', '400', 'g'),
((SELECT id FROM recipes WHERE title = 'Spaghetti Carbonara' LIMIT 1), 'Pancetta or bacon', '200', 'g'),
((SELECT id FROM recipes WHERE title = 'Spaghetti Carbonara' LIMIT 1), 'Eggs', '4', 'large'),
((SELECT id FROM recipes WHERE title = 'Spaghetti Carbonara' LIMIT 1), 'Parmesan cheese, grated', '100', 'g'),
((SELECT id FROM recipes WHERE title = 'Spaghetti Carbonara' LIMIT 1), 'Black pepper', '1', 'teaspoon'),
((SELECT id FROM recipes WHERE title = 'Spaghetti Carbonara' LIMIT 1), 'Salt', 'to taste', '');

INSERT INTO steps (recipe_id, step_number, instruction) VALUES
((SELECT id FROM recipes WHERE title = 'Spaghetti Carbonara' LIMIT 1), 1, 'Bring a large pot of salted water to a boil and cook spaghetti according to package directions.'),
((SELECT id FROM recipes WHERE title = 'Spaghetti Carbonara' LIMIT 1), 2, 'While pasta cooks, cut pancetta into small cubes and fry until crispy.'),
((SELECT id FROM recipes WHERE title = 'Spaghetti Carbonara' LIMIT 1), 3, 'Beat eggs in a bowl, then mix in grated Parmesan and black pepper.'),
((SELECT id FROM recipes WHERE title = 'Spaghetti Carbonara' LIMIT 1), 4, 'Drain pasta, reserving a cup of pasta water.'),
((SELECT id FROM recipes WHERE title = 'Spaghetti Carbonara' LIMIT 1), 5, 'Quickly mix hot pasta with pancetta, then add egg mixture off the heat, tossing continuously.'),
((SELECT id FROM recipes WHERE title = 'Spaghetti Carbonara' LIMIT 1), 6, 'Add a splash of pasta water if needed to create a creamy sauce. Serve immediately.');

-- Recipe 3: Chicken Tikka Masala
INSERT INTO recipes (id, user_id, title, description, category_id, cuisine_id, cooking_time, difficulty, servings, status) VALUES
(
  gen_random_uuid(),
  (SELECT id FROM users LIMIT 1),
  'Chicken Tikka Masala',
  'Creamy and flavorful Indian curry with tender chicken pieces in a rich tomato-based sauce.',
  (SELECT id FROM categories WHERE name = 'Main Course' LIMIT 1),
  (SELECT id FROM cuisines WHERE name = 'Indian' LIMIT 1),
  45,
  'medium',
  4,
  'published'
);

INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
((SELECT id FROM recipes WHERE title = 'Chicken Tikka Masala' LIMIT 1), 'Chicken breast, cubed', '500', 'g'),
((SELECT id FROM recipes WHERE title = 'Chicken Tikka Masala' LIMIT 1), 'Yogurt', '200', 'ml'),
((SELECT id FROM recipes WHERE title = 'Chicken Tikka Masala' LIMIT 1), 'Garam masala', '2', 'teaspoons'),
((SELECT id FROM recipes WHERE title = 'Chicken Tikka Masala' LIMIT 1), 'Tomatoes, crushed', '400', 'g'),
((SELECT id FROM recipes WHERE title = 'Chicken Tikka Masala' LIMIT 1), 'Heavy cream', '200', 'ml'),
((SELECT id FROM recipes WHERE title = 'Chicken Tikka Masala' LIMIT 1), 'Onion, chopped', '1', 'large'),
((SELECT id FROM recipes WHERE title = 'Chicken Tikka Masala' LIMIT 1), 'Garlic, minced', '4', 'cloves'),
((SELECT id FROM recipes WHERE title = 'Chicken Tikka Masala' LIMIT 1), 'Ginger, grated', '1', 'tablespoon'),
((SELECT id FROM recipes WHERE title = 'Chicken Tikka Masala' LIMIT 1), 'Turmeric', '1', 'teaspoon'),
((SELECT id FROM recipes WHERE title = 'Chicken Tikka Masala' LIMIT 1), 'Cumin', '1', 'teaspoon'),
((SELECT id FROM recipes WHERE title = 'Chicken Tikka Masala' LIMIT 1), 'Coriander', '1', 'teaspoon');

INSERT INTO steps (recipe_id, step_number, instruction) VALUES
((SELECT id FROM recipes WHERE title = 'Chicken Tikka Masala' LIMIT 1), 1, 'Marinate chicken in yogurt, garam masala, and salt for at least 30 minutes.'),
((SELECT id FROM recipes WHERE title = 'Chicken Tikka Masala' LIMIT 1), 2, 'Heat oil in a large pan and cook chicken until golden. Remove and set aside.'),
((SELECT id FROM recipes WHERE title = 'Chicken Tikka Masala' LIMIT 1), 3, 'In the same pan, sauté onions until soft. Add garlic and ginger, cook for 1 minute.'),
((SELECT id FROM recipes WHERE title = 'Chicken Tikka Masala' LIMIT 1), 4, 'Add spices (turmeric, cumin, coriander) and cook for 30 seconds.'),
((SELECT id FROM recipes WHERE title = 'Chicken Tikka Masala' LIMIT 1), 5, 'Add crushed tomatoes and simmer for 10 minutes.'),
((SELECT id FROM recipes WHERE title = 'Chicken Tikka Masala' LIMIT 1), 6, 'Return chicken to pan, add cream, and simmer for 10 more minutes.'),
((SELECT id FROM recipes WHERE title = 'Chicken Tikka Masala' LIMIT 1), 7, 'Season with salt and serve with rice or naan.');

-- Recipe 4: Caesar Salad
INSERT INTO recipes (id, user_id, title, description, category_id, cuisine_id, cooking_time, difficulty, servings, status) VALUES
(
  gen_random_uuid(),
  (SELECT id FROM users LIMIT 1),
  'Classic Caesar Salad',
  'A fresh and crisp salad with romaine lettuce, croutons, parmesan cheese, and a creamy Caesar dressing.',
  (SELECT id FROM categories WHERE name = 'Salad' LIMIT 1),
  (SELECT id FROM cuisines WHERE name = 'American' LIMIT 1),
  15,
  'easy',
  4,
  'published'
);

INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
((SELECT id FROM recipes WHERE title = 'Classic Caesar Salad' LIMIT 1), 'Romaine lettuce', '2', 'heads'),
((SELECT id FROM recipes WHERE title = 'Classic Caesar Salad' LIMIT 1), 'Parmesan cheese, grated', '50', 'g'),
((SELECT id FROM recipes WHERE title = 'Classic Caesar Salad' LIMIT 1), 'Croutons', '1', 'cup'),
((SELECT id FROM recipes WHERE title = 'Classic Caesar Salad' LIMIT 1), 'Anchovy fillets', '4', 'pieces'),
((SELECT id FROM recipes WHERE title = 'Classic Caesar Salad' LIMIT 1), 'Garlic, minced', '2', 'cloves'),
((SELECT id FROM recipes WHERE title = 'Classic Caesar Salad' LIMIT 1), 'Lemon juice', '2', 'tablespoons'),
((SELECT id FROM recipes WHERE title = 'Classic Caesar Salad' LIMIT 1), 'Olive oil', '0.25', 'cup'),
((SELECT id FROM recipes WHERE title = 'Classic Caesar Salad' LIMIT 1), 'Dijon mustard', '1', 'teaspoon'),
((SELECT id FROM recipes WHERE title = 'Classic Caesar Salad' LIMIT 1), 'Worcestershire sauce', '1', 'teaspoon');

INSERT INTO steps (recipe_id, step_number, instruction) VALUES
((SELECT id FROM recipes WHERE title = 'Classic Caesar Salad' LIMIT 1), 1, 'Wash and chop romaine lettuce into bite-sized pieces.'),
((SELECT id FROM recipes WHERE title = 'Classic Caesar Salad' LIMIT 1), 2, 'Make dressing: mash anchovies with garlic, then whisk with lemon juice, mustard, and Worcestershire sauce.'),
((SELECT id FROM recipes WHERE title = 'Classic Caesar Salad' LIMIT 1), 3, 'Slowly whisk in olive oil until emulsified.'),
((SELECT id FROM recipes WHERE title = 'Classic Caesar Salad' LIMIT 1), 4, 'Toss lettuce with dressing, then add parmesan and croutons.'),
((SELECT id FROM recipes WHERE title = 'Classic Caesar Salad' LIMIT 1), 5, 'Serve immediately.');

-- Recipe 5: Margherita Pizza
INSERT INTO recipes (id, user_id, title, description, category_id, cuisine_id, cooking_time, difficulty, servings, status) VALUES
(
  gen_random_uuid(),
  (SELECT id FROM users LIMIT 1),
  'Margherita Pizza',
  'Simple and classic Italian pizza with fresh tomatoes, mozzarella, and basil.',
  (SELECT id FROM categories WHERE name = 'Main Course' LIMIT 1),
  (SELECT id FROM cuisines WHERE name = 'Italian' LIMIT 1),
  30,
  'medium',
  2,
  'published'
);

INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
((SELECT id FROM recipes WHERE title = 'Margherita Pizza' LIMIT 1), 'Pizza dough', '250', 'g'),
((SELECT id FROM recipes WHERE title = 'Margherita Pizza' LIMIT 1), 'Tomato sauce', '100', 'ml'),
((SELECT id FROM recipes WHERE title = 'Margherita Pizza' LIMIT 1), 'Fresh mozzarella', '200', 'g'),
((SELECT id FROM recipes WHERE title = 'Margherita Pizza' LIMIT 1), 'Fresh basil leaves', '10', 'leaves'),
((SELECT id FROM recipes WHERE title = 'Margherita Pizza' LIMIT 1), 'Olive oil', '2', 'tablespoons'),
((SELECT id FROM recipes WHERE title = 'Margherita Pizza' LIMIT 1), 'Salt', 'to taste', '');

INSERT INTO steps (recipe_id, step_number, instruction) VALUES
((SELECT id FROM recipes WHERE title = 'Margherita Pizza' LIMIT 1), 1, 'Preheat oven to 475°F (245°C) with a pizza stone if available.'),
((SELECT id FROM recipes WHERE title = 'Margherita Pizza' LIMIT 1), 2, 'Roll out pizza dough on a floured surface to desired thickness.'),
((SELECT id FROM recipes WHERE title = 'Margherita Pizza' LIMIT 1), 3, 'Transfer dough to a pizza pan or baking sheet.'),
((SELECT id FROM recipes WHERE title = 'Margherita Pizza' LIMIT 1), 4, 'Spread tomato sauce evenly over dough, leaving a border for the crust.'),
((SELECT id FROM recipes WHERE title = 'Margherita Pizza' LIMIT 1), 5, 'Tear mozzarella into pieces and distribute over sauce.'),
((SELECT id FROM recipes WHERE title = 'Margherita Pizza' LIMIT 1), 6, 'Drizzle with olive oil and sprinkle with salt.'),
((SELECT id FROM recipes WHERE title = 'Margherita Pizza' LIMIT 1), 7, 'Bake for 10-12 minutes until crust is golden and cheese is bubbly.'),
((SELECT id FROM recipes WHERE title = 'Margherita Pizza' LIMIT 1), 8, 'Remove from oven, top with fresh basil leaves, and serve immediately.');

-- Recipe 6: Pad Thai
INSERT INTO recipes (id, user_id, title, description, category_id, cuisine_id, cooking_time, difficulty, servings, status) VALUES
(
  gen_random_uuid(),
  (SELECT id FROM users LIMIT 1),
  'Pad Thai',
  'Authentic Thai stir-fried noodles with a perfect balance of sweet, sour, and savory flavors.',
  (SELECT id FROM categories WHERE name = 'Main Course' LIMIT 1),
  (SELECT id FROM cuisines WHERE name = 'Thai' LIMIT 1),
  25,
  'medium',
  2,
  'published'
);

INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
((SELECT id FROM recipes WHERE title = 'Pad Thai' LIMIT 1), 'Rice noodles', '200', 'g'),
((SELECT id FROM recipes WHERE title = 'Pad Thai' LIMIT 1), 'Shrimp or chicken', '200', 'g'),
((SELECT id FROM recipes WHERE title = 'Pad Thai' LIMIT 1), 'Bean sprouts', '100', 'g'),
((SELECT id FROM recipes WHERE title = 'Pad Thai' LIMIT 1), 'Eggs', '2', 'large'),
((SELECT id FROM recipes WHERE title = 'Pad Thai' LIMIT 1), 'Tamarind paste', '2', 'tablespoons'),
((SELECT id FROM recipes WHERE title = 'Pad Thai' LIMIT 1), 'Fish sauce', '2', 'tablespoons'),
((SELECT id FROM recipes WHERE title = 'Pad Thai' LIMIT 1), 'Palm sugar', '2', 'tablespoons'),
((SELECT id FROM recipes WHERE title = 'Pad Thai' LIMIT 1), 'Garlic, minced', '3', 'cloves'),
((SELECT id FROM recipes WHERE title = 'Pad Thai' LIMIT 1), 'Lime', '1', 'piece'),
((SELECT id FROM recipes WHERE title = 'Pad Thai' LIMIT 1), 'Peanuts, crushed', '50', 'g');

INSERT INTO steps (recipe_id, step_number, instruction) VALUES
((SELECT id FROM recipes WHERE title = 'Pad Thai' LIMIT 1), 1, 'Soak rice noodles in warm water for 30 minutes until soft.'),
((SELECT id FROM recipes WHERE title = 'Pad Thai' LIMIT 1), 2, 'Mix tamarind paste, fish sauce, and palm sugar to make the sauce.'),
((SELECT id FROM recipes WHERE title = 'Pad Thai' LIMIT 1), 3, 'Heat oil in a wok and cook shrimp/chicken until done. Remove and set aside.'),
((SELECT id FROM recipes WHERE title = 'Pad Thai' LIMIT 1), 4, 'Add garlic to the wok, then push to one side and scramble eggs on the other.'),
((SELECT id FROM recipes WHERE title = 'Pad Thai' LIMIT 1), 5, 'Add drained noodles and sauce, stir-fry for 2-3 minutes.'),
((SELECT id FROM recipes WHERE title = 'Pad Thai' LIMIT 1), 6, 'Return shrimp/chicken, add bean sprouts, and toss everything together.'),
((SELECT id FROM recipes WHERE title = 'Pad Thai' LIMIT 1), 7, 'Serve with lime wedges and crushed peanuts on top.');

-- Recipe 7: Chocolate Brownies
INSERT INTO recipes (id, user_id, title, description, category_id, cuisine_id, cooking_time, difficulty, servings, status) VALUES
(
  gen_random_uuid(),
  (SELECT id FROM users LIMIT 1),
  'Fudgy Chocolate Brownies',
  'Rich, fudgy brownies with a crackly top. Perfect for chocolate lovers!',
  (SELECT id FROM categories WHERE name = 'Dessert' LIMIT 1),
  (SELECT id FROM cuisines WHERE name = 'American' LIMIT 1),
  35,
  'easy',
  16,
  'published'
);

INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
((SELECT id FROM recipes WHERE title = 'Fudgy Chocolate Brownies' LIMIT 1), 'Dark chocolate', '200', 'g'),
((SELECT id FROM recipes WHERE title = 'Fudgy Chocolate Brownies' LIMIT 1), 'Butter', '150', 'g'),
((SELECT id FROM recipes WHERE title = 'Fudgy Chocolate Brownies' LIMIT 1), 'Sugar', '200', 'g'),
((SELECT id FROM recipes WHERE title = 'Fudgy Chocolate Brownies' LIMIT 1), 'Eggs', '3', 'large'),
((SELECT id FROM recipes WHERE title = 'Fudgy Chocolate Brownies' LIMIT 1), 'All-purpose flour', '100', 'g'),
((SELECT id FROM recipes WHERE title = 'Fudgy Chocolate Brownies' LIMIT 1), 'Cocoa powder', '30', 'g'),
((SELECT id FROM recipes WHERE title = 'Fudgy Chocolate Brownies' LIMIT 1), 'Salt', '0.5', 'teaspoon'),
((SELECT id FROM recipes WHERE title = 'Fudgy Chocolate Brownies' LIMIT 1), 'Vanilla extract', '1', 'teaspoon');

INSERT INTO steps (recipe_id, step_number, instruction) VALUES
((SELECT id FROM recipes WHERE title = 'Fudgy Chocolate Brownies' LIMIT 1), 1, 'Preheat oven to 350°F (175°C) and line an 8x8 inch pan with parchment paper.'),
((SELECT id FROM recipes WHERE title = 'Fudgy Chocolate Brownies' LIMIT 1), 2, 'Melt chocolate and butter together in a double boiler or microwave.'),
((SELECT id FROM recipes WHERE title = 'Fudgy Chocolate Brownies' LIMIT 1), 3, 'Whisk in sugar until combined, then add eggs one at a time.'),
((SELECT id FROM recipes WHERE title = 'Fudgy Chocolate Brownies' LIMIT 1), 4, 'Add vanilla extract.'),
((SELECT id FROM recipes WHERE title = 'Fudgy Chocolate Brownies' LIMIT 1), 5, 'Sift in flour, cocoa powder, and salt. Fold until just combined.'),
((SELECT id FROM recipes WHERE title = 'Fudgy Chocolate Brownies' LIMIT 1), 6, 'Pour batter into prepared pan and bake for 25-30 minutes.'),
((SELECT id FROM recipes WHERE title = 'Fudgy Chocolate Brownies' LIMIT 1), 7, 'Let cool completely before cutting into squares.');

-- Recipe 8: French Onion Soup
INSERT INTO recipes (id, user_id, title, description, category_id, cuisine_id, cooking_time, difficulty, servings, status) VALUES
(
  gen_random_uuid(),
  (SELECT id FROM users LIMIT 1),
  'French Onion Soup',
  'A rich and comforting soup with caramelized onions, beef broth, and melted cheese.',
  (SELECT id FROM categories WHERE name = 'Soup' LIMIT 1),
  (SELECT id FROM cuisines WHERE name = 'French' LIMIT 1),
  60,
  'medium',
  4,
  'published'
);

INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
((SELECT id FROM recipes WHERE title = 'French Onion Soup' LIMIT 1), 'Yellow onions, sliced', '4', 'large'),
((SELECT id FROM recipes WHERE title = 'French Onion Soup' LIMIT 1), 'Butter', '3', 'tablespoons'),
((SELECT id FROM recipes WHERE title = 'French Onion Soup' LIMIT 1), 'Beef broth', '1', 'liter'),
((SELECT id FROM recipes WHERE title = 'French Onion Soup' LIMIT 1), 'White wine', '125', 'ml'),
((SELECT id FROM recipes WHERE title = 'French Onion Soup' LIMIT 1), 'Thyme', '1', 'teaspoon'),
((SELECT id FROM recipes WHERE title = 'French Onion Soup' LIMIT 1), 'Bay leaf', '1', 'leaf'),
((SELECT id FROM recipes WHERE title = 'French Onion Soup' LIMIT 1), 'Gruyère cheese, grated', '100', 'g'),
((SELECT id FROM recipes WHERE title = 'French Onion Soup' LIMIT 1), 'French bread', '4', 'slices'),
((SELECT id FROM recipes WHERE title = 'French Onion Soup' LIMIT 1), 'Salt and pepper', 'to taste', '');

INSERT INTO steps (recipe_id, step_number, instruction) VALUES
((SELECT id FROM recipes WHERE title = 'French Onion Soup' LIMIT 1), 1, 'Melt butter in a large pot and add sliced onions.'),
((SELECT id FROM recipes WHERE title = 'French Onion Soup' LIMIT 1), 2, 'Cook onions over low heat for 30-40 minutes until caramelized, stirring occasionally.'),
((SELECT id FROM recipes WHERE title = 'French Onion Soup' LIMIT 1), 3, 'Add wine and cook for 2 minutes.'),
((SELECT id FROM recipes WHERE title = 'French Onion Soup' LIMIT 1), 4, 'Add broth, thyme, and bay leaf. Simmer for 20 minutes.'),
((SELECT id FROM recipes WHERE title = 'French Onion Soup' LIMIT 1), 5, 'Season with salt and pepper.'),
((SELECT id FROM recipes WHERE title = 'French Onion Soup' LIMIT 1), 6, 'Toast bread slices and place on top of soup in oven-safe bowls.'),
((SELECT id FROM recipes WHERE title = 'French Onion Soup' LIMIT 1), 7, 'Top with grated cheese and broil until cheese is golden and bubbly.');

-- Recipe 9: Chicken Stir Fry
INSERT INTO recipes (id, user_id, title, description, category_id, cuisine_id, cooking_time, difficulty, servings, status) VALUES
(
  gen_random_uuid(),
  (SELECT id FROM users LIMIT 1),
  'Quick Chicken Stir Fry',
  'A fast and healthy stir fry with tender chicken and fresh vegetables in a savory sauce.',
  (SELECT id FROM categories WHERE name = 'Main Course' LIMIT 1),
  (SELECT id FROM cuisines WHERE name = 'Asian' LIMIT 1),
  20,
  'easy',
  4,
  'published'
);

INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
((SELECT id FROM recipes WHERE title = 'Quick Chicken Stir Fry' LIMIT 1), 'Chicken breast, sliced', '500', 'g'),
((SELECT id FROM recipes WHERE title = 'Quick Chicken Stir Fry' LIMIT 1), 'Broccoli florets', '200', 'g'),
((SELECT id FROM recipes WHERE title = 'Quick Chicken Stir Fry' LIMIT 1), 'Bell peppers, sliced', '2', 'pieces'),
((SELECT id FROM recipes WHERE title = 'Quick Chicken Stir Fry' LIMIT 1), 'Carrots, sliced', '2', 'pieces'),
((SELECT id FROM recipes WHERE title = 'Quick Chicken Stir Fry' LIMIT 1), 'Soy sauce', '3', 'tablespoons'),
((SELECT id FROM recipes WHERE title = 'Quick Chicken Stir Fry' LIMIT 1), 'Garlic, minced', '3', 'cloves'),
((SELECT id FROM recipes WHERE title = 'Quick Chicken Stir Fry' LIMIT 1), 'Ginger, grated', '1', 'tablespoon'),
((SELECT id FROM recipes WHERE title = 'Quick Chicken Stir Fry' LIMIT 1), 'Sesame oil', '1', 'tablespoon'),
((SELECT id FROM recipes WHERE title = 'Quick Chicken Stir Fry' LIMIT 1), 'Cornstarch', '1', 'teaspoon');

INSERT INTO steps (recipe_id, step_number, instruction) VALUES
((SELECT id FROM recipes WHERE title = 'Quick Chicken Stir Fry' LIMIT 1), 1, 'Heat oil in a large wok or pan over high heat.'),
((SELECT id FROM recipes WHERE title = 'Quick Chicken Stir Fry' LIMIT 1), 2, 'Add chicken and cook until golden, about 5 minutes. Remove and set aside.'),
((SELECT id FROM recipes WHERE title = 'Quick Chicken Stir Fry' LIMIT 1), 3, 'Add vegetables and stir-fry for 3-4 minutes until crisp-tender.'),
((SELECT id FROM recipes WHERE title = 'Quick Chicken Stir Fry' LIMIT 1), 4, 'Add garlic and ginger, cook for 30 seconds.'),
((SELECT id FROM recipes WHERE title = 'Quick Chicken Stir Fry' LIMIT 1), 5, 'Return chicken to pan.'),
((SELECT id FROM recipes WHERE title = 'Quick Chicken Stir Fry' LIMIT 1), 6, 'Mix soy sauce with cornstarch and add to pan. Stir until sauce thickens.'),
((SELECT id FROM recipes WHERE title = 'Quick Chicken Stir Fry' LIMIT 1), 7, 'Drizzle with sesame oil and serve over rice.');

-- Recipe 10: Pancakes
INSERT INTO recipes (id, user_id, title, description, category_id, cuisine_id, cooking_time, difficulty, servings, status) VALUES
(
  gen_random_uuid(),
  (SELECT id FROM users LIMIT 1),
  'Fluffy Pancakes',
  'Light and fluffy pancakes perfect for a weekend breakfast. Serve with maple syrup and butter.',
  (SELECT id FROM categories WHERE name = 'Breakfast' LIMIT 1),
  (SELECT id FROM cuisines WHERE name = 'American' LIMIT 1),
  20,
  'easy',
  8,
  'published'
);

INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES
((SELECT id FROM recipes WHERE title = 'Fluffy Pancakes' LIMIT 1), 'All-purpose flour', '1.5', 'cups'),
((SELECT id FROM recipes WHERE title = 'Fluffy Pancakes' LIMIT 1), 'Baking powder', '3.5', 'teaspoons'),
((SELECT id FROM recipes WHERE title = 'Fluffy Pancakes' LIMIT 1), 'Salt', '1', 'teaspoon'),
((SELECT id FROM recipes WHERE title = 'Fluffy Pancakes' LIMIT 1), 'Sugar', '1', 'tablespoon'),
((SELECT id FROM recipes WHERE title = 'Fluffy Pancakes' LIMIT 1), 'Milk', '1.25', 'cups'),
((SELECT id FROM recipes WHERE title = 'Fluffy Pancakes' LIMIT 1), 'Egg', '1', 'large'),
((SELECT id FROM recipes WHERE title = 'Fluffy Pancakes' LIMIT 1), 'Butter, melted', '3', 'tablespoons'),
((SELECT id FROM recipes WHERE title = 'Fluffy Pancakes' LIMIT 1), 'Vanilla extract', '1', 'teaspoon');

INSERT INTO steps (recipe_id, step_number, instruction) VALUES
((SELECT id FROM recipes WHERE title = 'Fluffy Pancakes' LIMIT 1), 1, 'Mix dry ingredients (flour, baking powder, salt, sugar) in a large bowl.'),
((SELECT id FROM recipes WHERE title = 'Fluffy Pancakes' LIMIT 1), 2, 'In another bowl, beat egg, then add milk, melted butter, and vanilla.'),
((SELECT id FROM recipes WHERE title = 'Fluffy Pancakes' LIMIT 1), 3, 'Pour wet ingredients into dry ingredients and stir until just combined (lumps are okay).'),
((SELECT id FROM recipes WHERE title = 'Fluffy Pancakes' LIMIT 1), 4, 'Heat a lightly oiled griddle or pan over medium-high heat.'),
((SELECT id FROM recipes WHERE title = 'Fluffy Pancakes' LIMIT 1), 5, 'Pour batter onto griddle, using approximately 1/4 cup for each pancake.'),
((SELECT id FROM recipes WHERE title = 'Fluffy Pancakes' LIMIT 1), 6, 'Cook until bubbles form on the surface, then flip and cook until golden brown.'),
((SELECT id FROM recipes WHERE title = 'Fluffy Pancakes' LIMIT 1), 7, 'Serve hot with maple syrup and butter.');

-- Note: After running this script, you may want to add some recipe images
-- You can do this by uploading images to Supabase Storage and then inserting records into recipe_images table
