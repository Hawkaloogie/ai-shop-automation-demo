// Mock recipe database standing in for a live web recipe search API, so the
// demo runs with zero external accounts (same philosophy as the rest of this
// repo). Swap `RECIPES.filter(...)` in routes/pantry.js for a real recipe
// API call (e.g. Spoonacular) to go live.

const RECIPES = [
  {
    id: 'r1', title: 'Classic Veggie Stir-Fry', emoji: '🥦', rating: 4.7, reviewCount: 812,
    cookTimeMinutes: 20, cuisine: 'Asian', dietTags: ['vegetarian', 'vegan', 'dairy-free'],
    ingredients: [
      { name: 'broccoli', quantity: 2, unit: 'cup' },
      { name: 'carrot', quantity: 2, unit: 'each' },
      { name: 'bell pepper', quantity: 1, unit: 'each' },
      { name: 'garlic', quantity: 2, unit: 'clove' },
      { name: 'soy sauce', quantity: 3, unit: 'tbsp' },
      { name: 'rice', quantity: 2, unit: 'cup' },
      { name: 'olive oil', quantity: 2, unit: 'tbsp' },
    ],
  },
  {
    id: 'r2', title: 'Garlic Butter Chicken Breast', emoji: '🍗', rating: 4.8, reviewCount: 1523,
    cookTimeMinutes: 30, cuisine: 'American', dietTags: ['gluten-free', 'keto', 'low-carb', 'paleo'],
    ingredients: [
      { name: 'chicken breast', quantity: 2, unit: 'each' },
      { name: 'butter', quantity: 3, unit: 'tbsp' },
      { name: 'garlic', quantity: 3, unit: 'clove' },
      { name: 'lemon', quantity: 1, unit: 'each' },
      { name: 'salt', quantity: 1, unit: 'tsp' },
      { name: 'pepper', quantity: 1, unit: 'tsp' },
    ],
  },
  {
    id: 'r3', title: 'Black Bean Tacos', emoji: '🌮', rating: 4.5, reviewCount: 640,
    cookTimeMinutes: 25, cuisine: 'Mexican', dietTags: ['vegetarian', 'vegan', 'dairy-free'],
    ingredients: [
      { name: 'black beans', quantity: 1, unit: 'can' },
      { name: 'tortilla', quantity: 6, unit: 'each' },
      { name: 'onion', quantity: 1, unit: 'each' },
      { name: 'avocado', quantity: 1, unit: 'each' },
      { name: 'lime', quantity: 1, unit: 'each' },
      { name: 'garlic', quantity: 2, unit: 'clove' },
    ],
  },
  {
    id: 'r4', title: 'Creamy Tomato Pasta', emoji: '🍝', rating: 4.6, reviewCount: 2011,
    cookTimeMinutes: 25, cuisine: 'Italian', dietTags: ['vegetarian'],
    ingredients: [
      { name: 'pasta', quantity: 12, unit: 'oz' },
      { name: 'canned tomatoes', quantity: 1, unit: 'can' },
      { name: 'garlic', quantity: 2, unit: 'clove' },
      { name: 'onion', quantity: 1, unit: 'each' },
      { name: 'cheese', quantity: 0.5, unit: 'cup' },
      { name: 'olive oil', quantity: 2, unit: 'tbsp' },
    ],
  },
  {
    id: 'r5', title: 'Beef & Broccoli', emoji: '🥩', rating: 4.6, reviewCount: 980,
    cookTimeMinutes: 30, cuisine: 'Asian', dietTags: ['dairy-free'],
    ingredients: [
      { name: 'ground beef', quantity: 1, unit: 'lb' },
      { name: 'broccoli', quantity: 3, unit: 'cup' },
      { name: 'soy sauce', quantity: 4, unit: 'tbsp' },
      { name: 'garlic', quantity: 2, unit: 'clove' },
      { name: 'ginger', quantity: 1, unit: 'tbsp' },
      { name: 'rice', quantity: 2, unit: 'cup' },
    ],
  },
  {
    id: 'r6', title: 'Spinach & Feta Omelette', emoji: '🍳', rating: 4.4, reviewCount: 455,
    cookTimeMinutes: 15, cuisine: 'Mediterranean', dietTags: ['vegetarian', 'gluten-free', 'keto', 'low-carb'],
    ingredients: [
      { name: 'eggs', quantity: 3, unit: 'each' },
      { name: 'spinach', quantity: 1, unit: 'cup' },
      { name: 'cheese', quantity: 0.25, unit: 'cup' },
      { name: 'butter', quantity: 1, unit: 'tbsp' },
      { name: 'salt', quantity: 0.5, unit: 'tsp' },
    ],
  },
  {
    id: 'r7', title: 'Coconut Curry Chickpeas', emoji: '🍛', rating: 4.7, reviewCount: 703,
    cookTimeMinutes: 30, cuisine: 'Indian', dietTags: ['vegetarian', 'vegan', 'gluten-free', 'dairy-free'],
    ingredients: [
      { name: 'chickpeas', quantity: 1, unit: 'can' },
      { name: 'coconut milk', quantity: 1, unit: 'can' },
      { name: 'onion', quantity: 1, unit: 'each' },
      { name: 'garlic', quantity: 2, unit: 'clove' },
      { name: 'ginger', quantity: 1, unit: 'tbsp' },
      { name: 'rice', quantity: 2, unit: 'cup' },
    ],
  },
  {
    id: 'r8', title: 'Classic Beef Chili', emoji: '🌶️', rating: 4.8, reviewCount: 1890,
    cookTimeMinutes: 45, cuisine: 'American', dietTags: ['gluten-free', 'dairy-free'],
    ingredients: [
      { name: 'ground beef', quantity: 1, unit: 'lb' },
      { name: 'black beans', quantity: 1, unit: 'can' },
      { name: 'canned tomatoes', quantity: 1, unit: 'can' },
      { name: 'onion', quantity: 1, unit: 'each' },
      { name: 'garlic', quantity: 2, unit: 'clove' },
    ],
  },
  {
    id: 'r9', title: 'Lemon Garlic Roasted Potatoes', emoji: '🥔', rating: 4.3, reviewCount: 340,
    cookTimeMinutes: 40, cuisine: 'American', dietTags: ['vegetarian', 'vegan', 'gluten-free', 'dairy-free', 'paleo'],
    ingredients: [
      { name: 'potato', quantity: 4, unit: 'each' },
      { name: 'olive oil', quantity: 3, unit: 'tbsp' },
      { name: 'garlic', quantity: 3, unit: 'clove' },
      { name: 'lemon', quantity: 1, unit: 'each' },
      { name: 'salt', quantity: 1, unit: 'tsp' },
    ],
  },
  {
    id: 'r10', title: 'Peanut Butter Banana Oats', emoji: '🥣', rating: 4.5, reviewCount: 512,
    cookTimeMinutes: 10, cuisine: 'American', dietTags: ['vegetarian', 'dairy-free'],
    ingredients: [
      { name: 'oats', quantity: 1, unit: 'cup' },
      { name: 'peanut butter', quantity: 2, unit: 'tbsp' },
      { name: 'honey', quantity: 1, unit: 'tbsp' },
      { name: 'milk', quantity: 1, unit: 'cup' },
    ],
  },
  {
    id: 'r11', title: 'Grilled Cheese & Tomato Soup', emoji: '🧀', rating: 4.6, reviewCount: 1120,
    cookTimeMinutes: 20, cuisine: 'American', dietTags: ['vegetarian'],
    ingredients: [
      { name: 'bread', quantity: 4, unit: 'slice' },
      { name: 'cheese', quantity: 4, unit: 'slice' },
      { name: 'butter', quantity: 2, unit: 'tbsp' },
      { name: 'canned tomatoes', quantity: 1, unit: 'can' },
      { name: 'onion', quantity: 1, unit: 'each' },
    ],
  },
  {
    id: 'r12', title: 'Shrimp & Avocado Salad', emoji: '🥑', rating: 4.5, reviewCount: 388,
    cookTimeMinutes: 15, cuisine: 'American', dietTags: ['gluten-free', 'keto', 'low-carb', 'paleo', 'dairy-free'],
    ingredients: [
      { name: 'shrimp', quantity: 1, unit: 'lb' },
      { name: 'avocado', quantity: 2, unit: 'each' },
      { name: 'lime', quantity: 1, unit: 'each' },
      { name: 'olive oil', quantity: 2, unit: 'tbsp' },
      { name: 'spinach', quantity: 2, unit: 'cup' },
    ],
  },
  {
    id: 'r13', title: 'Vegan Lentil Soup', emoji: '🍲', rating: 4.6, reviewCount: 622,
    cookTimeMinutes: 35, cuisine: 'Mediterranean', dietTags: ['vegetarian', 'vegan', 'gluten-free', 'dairy-free'],
    ingredients: [
      { name: 'lentils', quantity: 1.5, unit: 'cup' },
      { name: 'carrot', quantity: 2, unit: 'each' },
      { name: 'onion', quantity: 1, unit: 'each' },
      { name: 'garlic', quantity: 2, unit: 'clove' },
      { name: 'canned tomatoes', quantity: 1, unit: 'can' },
    ],
  },
  {
    id: 'r14', title: 'Yogurt Parfait', emoji: '🍓', rating: 4.4, reviewCount: 275,
    cookTimeMinutes: 5, cuisine: 'American', dietTags: ['vegetarian', 'gluten-free'],
    ingredients: [
      { name: 'yogurt', quantity: 1, unit: 'cup' },
      { name: 'honey', quantity: 1, unit: 'tbsp' },
      { name: 'oats', quantity: 0.25, unit: 'cup' },
    ],
  },
  {
    id: 'r15', title: 'Keto Cheesy Cauliflower Bake', emoji: '🧈', rating: 4.5, reviewCount: 301,
    cookTimeMinutes: 35, cuisine: 'American', dietTags: ['vegetarian', 'gluten-free', 'keto', 'low-carb'],
    ingredients: [
      { name: 'cauliflower', quantity: 1, unit: 'head' },
      { name: 'cheese', quantity: 1, unit: 'cup' },
      { name: 'butter', quantity: 2, unit: 'tbsp' },
      { name: 'garlic', quantity: 2, unit: 'clove' },
    ],
  },
  {
    id: 'r16', title: 'Pan-Seared Salmon', emoji: '🐟', rating: 4.9, reviewCount: 1440,
    cookTimeMinutes: 20, cuisine: 'American', dietTags: ['gluten-free', 'keto', 'low-carb', 'paleo', 'dairy-free'],
    ingredients: [
      { name: 'salmon', quantity: 2, unit: 'fillet' },
      { name: 'lemon', quantity: 1, unit: 'each' },
      { name: 'olive oil', quantity: 2, unit: 'tbsp' },
      { name: 'garlic', quantity: 2, unit: 'clove' },
      { name: 'salt', quantity: 1, unit: 'tsp' },
    ],
  },
  {
    id: 'r17', title: 'Margherita Flatbread', emoji: '🍕', rating: 4.3, reviewCount: 290,
    cookTimeMinutes: 20, cuisine: 'Italian', dietTags: ['vegetarian'],
    ingredients: [
      { name: 'tortilla', quantity: 2, unit: 'each' },
      { name: 'cheese', quantity: 1, unit: 'cup' },
      { name: 'canned tomatoes', quantity: 0.5, unit: 'can' },
      { name: 'garlic', quantity: 1, unit: 'clove' },
      { name: 'olive oil', quantity: 1, unit: 'tbsp' },
    ],
  },
  {
    id: 'r18', title: 'Egg Fried Rice', emoji: '🍚', rating: 4.5, reviewCount: 860,
    cookTimeMinutes: 15, cuisine: 'Asian', dietTags: ['vegetarian', 'dairy-free'],
    ingredients: [
      { name: 'rice', quantity: 3, unit: 'cup' },
      { name: 'eggs', quantity: 2, unit: 'each' },
      { name: 'carrot', quantity: 1, unit: 'each' },
      { name: 'soy sauce', quantity: 2, unit: 'tbsp' },
      { name: 'onion', quantity: 1, unit: 'each' },
    ],
  },
  {
    id: 'r19', title: 'Paleo Baked Chicken Thighs', emoji: '🍖', rating: 4.6, reviewCount: 505,
    cookTimeMinutes: 40, cuisine: 'American', dietTags: ['gluten-free', 'paleo', 'dairy-free', 'low-carb'],
    ingredients: [
      { name: 'chicken breast', quantity: 4, unit: 'each' },
      { name: 'olive oil', quantity: 2, unit: 'tbsp' },
      { name: 'garlic', quantity: 3, unit: 'clove' },
      { name: 'lemon', quantity: 1, unit: 'each' },
      { name: 'salt', quantity: 1, unit: 'tsp' },
      { name: 'pepper', quantity: 1, unit: 'tsp' },
    ],
  },
  {
    id: 'r20', title: 'Sweet Potato & Black Bean Bowl', emoji: '🍠', rating: 4.7, reviewCount: 733,
    cookTimeMinutes: 35, cuisine: 'Mexican', dietTags: ['vegetarian', 'vegan', 'gluten-free', 'dairy-free'],
    ingredients: [
      { name: 'sweet potato', quantity: 2, unit: 'each' },
      { name: 'black beans', quantity: 1, unit: 'can' },
      { name: 'lime', quantity: 1, unit: 'each' },
      { name: 'avocado', quantity: 1, unit: 'each' },
      { name: 'olive oil', quantity: 1, unit: 'tbsp' },
    ],
  },
  {
    id: 'r21', title: 'Banana Pancakes', emoji: '🥞', rating: 4.4, reviewCount: 611,
    cookTimeMinutes: 20, cuisine: 'American', dietTags: ['vegetarian'],
    ingredients: [
      { name: 'flour', quantity: 1.5, unit: 'cup' },
      { name: 'eggs', quantity: 2, unit: 'each' },
      { name: 'milk', quantity: 1, unit: 'cup' },
      { name: 'butter', quantity: 2, unit: 'tbsp' },
      { name: 'sugar', quantity: 2, unit: 'tbsp' },
    ],
  },
  {
    id: 'r22', title: 'Ginger Soy Tofu Stir-Fry', emoji: '🥡', rating: 4.5, reviewCount: 429,
    cookTimeMinutes: 20, cuisine: 'Asian', dietTags: ['vegetarian', 'vegan', 'dairy-free'],
    ingredients: [
      { name: 'tofu', quantity: 14, unit: 'oz' },
      { name: 'ginger', quantity: 1, unit: 'tbsp' },
      { name: 'soy sauce', quantity: 3, unit: 'tbsp' },
      { name: 'garlic', quantity: 2, unit: 'clove' },
      { name: 'bell pepper', quantity: 1, unit: 'each' },
      { name: 'rice', quantity: 2, unit: 'cup' },
    ],
  },
  {
    id: 'r23', title: 'Classic Caesar Salad', emoji: '🥗', rating: 4.2, reviewCount: 356,
    cookTimeMinutes: 15, cuisine: 'American', dietTags: ['vegetarian', 'gluten-free', 'low-carb'],
    ingredients: [
      { name: 'spinach', quantity: 3, unit: 'cup' },
      { name: 'cheese', quantity: 0.5, unit: 'cup' },
      { name: 'olive oil', quantity: 2, unit: 'tbsp' },
      { name: 'lemon', quantity: 1, unit: 'each' },
      { name: 'garlic', quantity: 1, unit: 'clove' },
    ],
  },
  {
    id: 'r24', title: 'Honey Ginger Glazed Carrots', emoji: '🥕', rating: 4.1, reviewCount: 198,
    cookTimeMinutes: 20, cuisine: 'American', dietTags: ['vegetarian', 'gluten-free', 'dairy-free'],
    ingredients: [
      { name: 'carrot', quantity: 6, unit: 'each' },
      { name: 'honey', quantity: 2, unit: 'tbsp' },
      { name: 'butter', quantity: 1, unit: 'tbsp' },
      { name: 'ginger', quantity: 1, unit: 'tsp' },
    ],
  },
];

const DIETS = [
  { id: 'none', label: 'No preference' },
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'vegan', label: 'Vegan' },
  { id: 'gluten-free', label: 'Gluten-Free' },
  { id: 'dairy-free', label: 'Dairy-Free' },
  { id: 'keto', label: 'Keto' },
  { id: 'low-carb', label: 'Low-Carb' },
  { id: 'paleo', label: 'Paleo' },
];

module.exports = { RECIPES, DIETS };
