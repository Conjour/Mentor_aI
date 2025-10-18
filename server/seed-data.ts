import { db } from "./db";
import { trails, recipes, recipeIngredients, recipeInstructions } from "@shared/schema";

const GLOBAL_TRAILS = [
  // United States
  {
    name: "Half Dome",
    location: "Yosemite National Park, California, USA",
    parkCode: "yose",
    difficulty: "hard",
    length: "14-16 miles",
    elevationGain: 4800,
    routeType: "out and back",
    description: "One of Yosemite's most iconic hikes featuring cable ascent to stunning granite dome summit with 360-degree views of the park.",
    latitude: "37.7459",
    longitude: "-119.5332",
    activities: ["hiking", "rock climbing"],
    rating: 5,
    reviewCount: 15234,
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
    trailUrl: "https://www.nps.gov/yose/planyourvisit/halfdome.htm"
  },
  {
    name: "Angels Landing",
    location: "Zion National Park, Utah, USA",
    parkCode: "zion",
    difficulty: "hard",
    length: "5.4 miles",
    elevationGain: 1488,
    routeType: "out and back",
    description: "Thrilling hike with exposed knife-edge ridge and chain sections leading to breathtaking views of Zion Canyon. Permit required.",
    latitude: "37.2690",
    longitude: "-112.9478",
    activities: ["hiking", "rock climbing"],
    rating: 5,
    reviewCount: 22341,
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
    trailUrl: "https://www.nps.gov/zion/planyourvisit/angels-landing-hiking-permits.htm"
  },
  {
    name: "Bright Angel Trail to Plateau Point",
    location: "Grand Canyon National Park, Arizona, USA",
    parkCode: "grca",
    difficulty: "hard",
    length: "12 miles",
    elevationGain: 3060,
    routeType: "out and back",
    description: "Classic Grand Canyon trail descending to spectacular viewpoint above the Colorado River with unparalleled canyon vistas.",
    latitude: "36.0544",
    longitude: "-112.1401",
    activities: ["hiking", "backpacking"],
    rating: 5,
    reviewCount: 18765,
    imageUrl: "https://images.unsplash.com/photo-1474044159687-1ee9f3a51722?w=800",
    trailUrl: "https://www.nps.gov/grca/planyourvisit/bright-angel-trail.htm"
  },
  {
    name: "The Narrows Bottom-Up",
    location: "Zion National Park, Utah, USA",
    parkCode: "zion",
    difficulty: "moderate",
    length: "9.4 miles",
    elevationGain: 335,
    routeType: "out and back",
    description: "Iconic slot canyon hike through the Virgin River with towering 1000-foot walls. Wade through water for unforgettable experience.",
    latitude: "37.2859",
    longitude: "-112.9476",
    activities: ["hiking", "water sports"],
    rating: 5,
    reviewCount: 19876,
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
    trailUrl: "https://www.nps.gov/zion/planyourvisit/thenarrows.htm"
  },
  {
    name: "Delicate Arch",
    location: "Arches National Park, Utah, USA",
    parkCode: "arch",
    difficulty: "moderate",
    length: "3 miles",
    elevationGain: 480,
    routeType: "out and back",
    description: "Utah's most famous natural arch. Moderate hike across slickrock leads to stunning 65-foot freestanding arch at sunset.",
    latitude: "38.7436",
    longitude: "-109.4993",
    activities: ["hiking", "photography"],
    rating: 5,
    reviewCount: 24567,
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
    trailUrl: "https://www.nps.gov/arch/planyourvisit/delicate-arch.htm"
  },

  // International Trails
  {
    name: "Inca Trail to Machu Picchu",
    location: "Cusco Region, Peru",
    difficulty: "hard",
    length: "26 miles",
    elevationGain: 3950,
    routeType: "point to point",
    description: "Ancient Incan pathway through cloud forests and mountain passes, culminating at the iconic Sun Gate overlooking Machu Picchu. Permit required.",
    latitude: "-13.1631",
    longitude: "-72.5450",
    activities: ["hiking", "backpacking", "cultural tours"],
    rating: 5,
    reviewCount: 31245,
    imageUrl: "https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=800",
    trailUrl: "https://www.machupicchu.gob.pe/"
  },
  {
    name: "Tour du Mont Blanc",
    location: "French Alps, France/Italy/Switzerland",
    difficulty: "hard",
    length: "110 miles",
    elevationGain: 10000,
    routeType: "loop",
    description: "Epic alpine trek circumnavigating Mont Blanc massif through three countries. Stunning mountain scenery and charming alpine villages.",
    latitude: "45.8326",
    longitude: "6.8652",
    activities: ["hiking", "backpacking", "trail running"],
    rating: 5,
    reviewCount: 8934,
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
    trailUrl: "https://www.autourdumontblanc.com/"
  },
  {
    name: "Milford Track",
    location: "Fiordland National Park, New Zealand",
    difficulty: "moderate",
    length: "33 miles",
    elevationGain: 1050,
    routeType: "point to point",
    description: "One of the world's finest walks through pristine rainforest, past waterfalls and lakes to dramatic Milford Sound. Hut bookings required.",
    latitude: "-44.7472",
    longitude: "167.9267",
    activities: ["hiking", "backpacking", "photography"],
    rating: 5,
    reviewCount: 12456,
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
    trailUrl: "https://www.doc.govt.nz/milfordtrack"
  },
  {
    name: "Torres del Paine W Trek",
    location: "Torres del Paine National Park, Chile",
    difficulty: "moderate",
    length: "50 miles",
    elevationGain: 2900,
    routeType: "point to point",
    description: "Patagonian paradise featuring granite towers, turquoise lakes, glaciers and diverse wildlife. Best November to March.",
    latitude: "-50.9423",
    longitude: "-73.4068",
    activities: ["hiking", "backpacking", "wildlife viewing"],
    rating: 5,
    reviewCount: 9876,
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
    trailUrl: "https://www.torresdelpaine.com/"
  },
  {
    name: "Mount Kilimanjaro - Machame Route",
    location: "Kilimanjaro National Park, Tanzania",
    difficulty: "hard",
    length: "37 miles",
    elevationGain: 4084,
    routeType: "point to point",
    description: "Climb Africa's highest peak via scenic Whiskey Route through rainforest, moorland and alpine desert to Uhuru Peak at 19,341 feet.",
    latitude: "-3.0674",
    longitude: "37.3556",
    activities: ["mountaineering", "hiking"],
    rating: 5,
    reviewCount: 7654,
    imageUrl: "https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?w=800",
    trailUrl: "https://www.tanzaniaparks.go.tz/national_parks/kilimanjaro"
  },
  {
    name: "Everest Base Camp Trek",
    location: "Khumbu Region, Nepal",
    difficulty: "hard",
    length: "80 miles",
    elevationGain: 2833,
    routeType: "out and back",
    description: "Legendary trek through Sherpa villages and Buddhist monasteries to base camp of world's highest mountain at 17,598 feet.",
    latitude: "28.0026",
    longitude: "86.8528",
    activities: ["hiking", "mountaineering", "cultural tours"],
    rating: 5,
    reviewCount: 18234,
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
    trailUrl: "https://www.welcomenepal.com/promotional/everest-base-camp-trek.html"
  },
  {
    name: "Fitz Roy Trek",
    location: "Los Glaciares National Park, Argentina",
    difficulty: "moderate",
    length: "12 miles",
    elevationGain: 1400,
    routeType: "out and back",
    description: "Stunning day hike to Laguna de Los Tres with iconic views of the Fitz Roy massif. Best December to March.",
    latitude: "-49.2709",
    longitude: "-73.0495",
    activities: ["hiking", "photography"],
    rating: 5,
    reviewCount: 6543,
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
    trailUrl: "https://www.elchalten.com/"
  },
  {
    name: "West Highland Way",
    location: "Scottish Highlands, Scotland",
    difficulty: "moderate",
    length: "96 miles",
    elevationGain: 4900,
    routeType: "point to point",
    description: "Scotland's premier long-distance trail from Glasgow to Fort William through lochs, glens and mountains including Ben Nevis.",
    latitude: "56.4120",
    longitude: "-4.9016",
    activities: ["hiking", "backpacking"],
    rating: 5,
    reviewCount: 5432,
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
    trailUrl: "https://www.westhighlandway.org/"
  },
  {
    name: "Tongariro Alpine Crossing",
    location: "Tongariro National Park, New Zealand",
    difficulty: "moderate",
    length: "12 miles",
    elevationGain: 800,
    routeType: "point to point",
    description: "New Zealand's best day hike through volcanic landscapes featuring emerald lakes, steam vents and panoramic views.",
    latitude: "-39.1167",
    longitude: "175.5833",
    activities: ["hiking", "photography"],
    rating: 5,
    reviewCount: 11234,
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
    trailUrl: "https://www.doc.govt.nz/tongariroalpinecrossing"
  },
  {
    name: "Cinque Terre Coastal Trail",
    location: "Italian Riviera, Italy",
    difficulty: "moderate",
    length: "7.5 miles",
    elevationGain: 500,
    routeType: "point to point",
    description: "Scenic coastal path connecting five colorful fishing villages with stunning Mediterranean views, vineyards and cliffside trails.",
    latitude: "44.1273",
    longitude: "9.7218",
    activities: ["hiking", "cultural tours"],
    rating: 5,
    reviewCount: 14567,
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
    trailUrl: "https://www.parconazionale5terre.it/"
  }
];

const WELLNESS_RECIPES = [
  // Breakfast
  {
    title: "Protein-Packed Overnight Oats",
    description: "High-protein breakfast with Greek yogurt, chia seeds, and berries. Perfect post-workout meal.",
    servings: 1,
    prepTime: 5,
    cookTime: 0,
    difficulty: "easy",
    cuisine: "American",
    dietaryTags: ["vegetarian", "high-protein", "gluten-free"],
    isPublic: true,
    verificationStatus: "verified",
    totalCalories: 385,
    totalProtein: 28,
    totalCarbs: 52,
    totalFat: 9,
    ingredients: [
      { name: "Rolled oats", amount: "0.5", unit: "cup", orderIndex: 1 },
      { name: "Greek yogurt (plain, non-fat)", amount: "0.5", unit: "cup", orderIndex: 2 },
      { name: "Almond milk", amount: "0.5", unit: "cup", orderIndex: 3 },
      { name: "Chia seeds", amount: "1", unit: "tbsp", orderIndex: 4 },
      { name: "Vanilla protein powder", amount: "1", unit: "scoop", orderIndex: 5 },
      { name: "Mixed berries", amount: "0.5", unit: "cup", orderIndex: 6 },
      { name: "Honey", amount: "1", unit: "tsp", orderIndex: 7 }
    ],
    instructions: [
      { stepNumber: 1, instruction: "Combine oats, Greek yogurt, almond milk, chia seeds, and protein powder in a jar or container." },
      { stepNumber: 2, instruction: "Stir well to ensure protein powder is fully incorporated." },
      { stepNumber: 3, instruction: "Top with mixed berries and drizzle with honey." },
      { stepNumber: 4, instruction: "Cover and refrigerate overnight (or at least 4 hours)." },
      { stepNumber: 5, instruction: "Enjoy cold in the morning or add more milk if needed for desired consistency." }
    ]
  },
  {
    title: "Green Power Smoothie Bowl",
    description: "Nutrient-dense breakfast bowl packed with spinach, banana, and superfoods for sustained energy.",
    servings: 1,
    prepTime: 10,
    cookTime: 0,
    difficulty: "easy",
    cuisine: "American",
    dietaryTags: ["vegan", "gluten-free", "dairy-free"],
    isPublic: true,
    verificationStatus: "verified",
    totalCalories: 320,
    totalProtein: 12,
    totalCarbs: 58,
    totalFat: 8,
    ingredients: [
      { name: "Baby spinach", amount: "2", unit: "cups", orderIndex: 1 },
      { name: "Frozen banana", amount: "1", unit: "whole", orderIndex: 2 },
      { name: "Frozen mango chunks", amount: "0.5", unit: "cup", orderIndex: 3 },
      { name: "Vanilla protein powder", amount: "1", unit: "scoop", orderIndex: 4 },
      { name: "Almond milk", amount: "0.5", unit: "cup", orderIndex: 5 },
      { name: "Spirulina powder", amount: "0.5", unit: "tsp", orderIndex: 6 },
      { name: "Granola", amount: "2", unit: "tbsp", orderIndex: 7 },
      { name: "Fresh berries", amount: "0.25", unit: "cup", orderIndex: 8 },
      { name: "Sliced almonds", amount: "1", unit: "tbsp", orderIndex: 9 }
    ],
    instructions: [
      { stepNumber: 1, instruction: "Add spinach, frozen banana, mango, protein powder, almond milk, and spirulina to a blender." },
      { stepNumber: 2, instruction: "Blend on high until completely smooth and creamy. Add more milk if too thick." },
      { stepNumber: 3, instruction: "Pour into a bowl." },
      { stepNumber: 4, instruction: "Top with granola, fresh berries, and sliced almonds." },
      { stepNumber: 5, instruction: "Serve immediately and enjoy with a spoon." }
    ]
  },

  // Lunch
  {
    title: "Mediterranean Quinoa Bowl",
    description: "Complete protein meal with quinoa, chickpeas, vegetables and tahini dressing. Perfect for meal prep.",
    servings: 2,
    prepTime: 15,
    cookTime: 20,
    difficulty: "easy",
    cuisine: "Mediterranean",
    dietaryTags: ["vegan", "gluten-free", "high-protein"],
    isPublic: true,
    verificationStatus: "verified",
    totalCalories: 445,
    totalProtein: 16,
    totalCarbs: 62,
    totalFat: 15,
    ingredients: [
      { name: "Quinoa (uncooked)", amount: "1", unit: "cup", orderIndex: 1 },
      { name: "Chickpeas (cooked)", amount: "1", unit: "cup", orderIndex: 2 },
      { name: "Cherry tomatoes", amount: "1", unit: "cup", orderIndex: 3 },
      { name: "Cucumber", amount: "1", unit: "whole", orderIndex: 4 },
      { name: "Red onion", amount: "0.25", unit: "whole", orderIndex: 5 },
      { name: "Kalamata olives", amount: "0.25", unit: "cup", orderIndex: 6 },
      { name: "Fresh parsley", amount: "0.25", unit: "cup", orderIndex: 7 },
      { name: "Tahini", amount: "3", unit: "tbsp", orderIndex: 8 },
      { name: "Lemon juice", amount: "2", unit: "tbsp", orderIndex: 9 },
      { name: "Garlic clove", amount: "1", unit: "whole", orderIndex: 10 },
      { name: "Olive oil", amount: "1", unit: "tbsp", orderIndex: 11 }
    ],
    instructions: [
      { stepNumber: 1, instruction: "Cook quinoa according to package directions. Let cool." },
      { stepNumber: 2, instruction: "Dice cucumber, halve cherry tomatoes, thinly slice red onion, and chop parsley." },
      { stepNumber: 3, instruction: "In a small bowl, whisk together tahini, lemon juice, minced garlic, olive oil, and 2-3 tbsp water until smooth." },
      { stepNumber: 4, instruction: "In a large bowl, combine quinoa, chickpeas, vegetables, olives, and parsley." },
      { stepNumber: 5, instruction: "Drizzle with tahini dressing, toss well, and serve. Store leftovers in fridge for up to 3 days." }
    ]
  },
  {
    title: "Grilled Chicken & Sweet Potato Power Bowl",
    description: "Balanced macro meal with lean protein, complex carbs, and healthy fats. Ideal for muscle building.",
    servings: 1,
    prepTime: 15,
    cookTime: 25,
    difficulty: "medium",
    cuisine: "American",
    dietaryTags: ["gluten-free", "high-protein", "dairy-free"],
    isPublic: true,
    verificationStatus: "verified",
    totalCalories: 520,
    totalProtein: 42,
    totalCarbs: 48,
    totalFat: 16,
    ingredients: [
      { name: "Chicken breast", amount: "6", unit: "oz", orderIndex: 1 },
      { name: "Sweet potato", amount: "1", unit: "medium", orderIndex: 2 },
      { name: "Broccoli florets", amount: "1.5", unit: "cups", orderIndex: 3 },
      { name: "Avocado", amount: "0.25", unit: "whole", orderIndex: 4 },
      { name: "Olive oil", amount: "1", unit: "tbsp", orderIndex: 5 },
      { name: "Paprika", amount: "1", unit: "tsp", orderIndex: 6 },
      { name: "Garlic powder", amount: "0.5", unit: "tsp", orderIndex: 7 },
      { name: "Salt and pepper", amount: "to taste", unit: "", orderIndex: 8 }
    ],
    instructions: [
      { stepNumber: 1, instruction: "Preheat oven to 400°F. Cube sweet potato and toss with half the olive oil, salt, and pepper. Roast for 25 minutes." },
      { stepNumber: 2, instruction: "Season chicken with paprika, garlic powder, salt, and pepper." },
      { stepNumber: 3, instruction: "Heat remaining oil in a pan and cook chicken 6-7 minutes per side until internal temp reaches 165°F. Let rest 5 minutes, then slice." },
      { stepNumber: 4, instruction: "Steam broccoli for 5-7 minutes until tender-crisp." },
      { stepNumber: 5, instruction: "Assemble bowl with sweet potato, chicken, broccoli, and sliced avocado. Season to taste." }
    ]
  },

  // Dinner
  {
    title: "Baked Salmon with Asparagus",
    description: "Omega-3 rich dinner with heart-healthy salmon and nutrient-dense vegetables. Ready in 20 minutes.",
    servings: 2,
    prepTime: 5,
    cookTime: 15,
    difficulty: "easy",
    cuisine: "American",
    dietaryTags: ["gluten-free", "dairy-free", "high-protein", "keto"],
    isPublic: true,
    verificationStatus: "verified",
    totalCalories: 385,
    totalProtein: 38,
    totalCarbs: 8,
    totalFat: 22,
    ingredients: [
      { name: "Salmon fillet", amount: "12", unit: "oz", orderIndex: 1 },
      { name: "Asparagus spears", amount: "1", unit: "bunch", orderIndex: 2 },
      { name: "Lemon", amount: "1", unit: "whole", orderIndex: 3 },
      { name: "Garlic cloves", amount: "3", unit: "whole", orderIndex: 4 },
      { name: "Olive oil", amount: "2", unit: "tbsp", orderIndex: 5 },
      { name: "Fresh dill", amount: "2", unit: "tbsp", orderIndex: 6 },
      { name: "Salt and pepper", amount: "to taste", unit: "", orderIndex: 7 }
    ],
    instructions: [
      { stepNumber: 1, instruction: "Preheat oven to 400°F. Line a baking sheet with parchment paper." },
      { stepNumber: 2, instruction: "Trim asparagus and arrange on one side of the baking sheet. Drizzle with 1 tbsp olive oil, salt, and pepper." },
      { stepNumber: 3, instruction: "Place salmon on the other side. Drizzle with remaining oil and top with minced garlic, dill, lemon slices, salt, and pepper." },
      { stepNumber: 4, instruction: "Bake for 12-15 minutes until salmon flakes easily with a fork." },
      { stepNumber: 5, instruction: "Serve immediately with lemon wedges." }
    ]
  },
  {
    title: "Lean Turkey & Vegetable Stir-Fry",
    description: "Low-fat, high-protein dinner loaded with colorful vegetables. Perfect for fat loss goals.",
    servings: 2,
    prepTime: 15,
    cookTime: 15,
    difficulty: "medium",
    cuisine: "Asian",
    dietaryTags: ["gluten-free", "dairy-free", "high-protein", "low-carb"],
    isPublic: true,
    verificationStatus: "verified",
    totalCalories: 320,
    totalProtein: 36,
    totalCarbs: 22,
    totalFat: 10,
    ingredients: [
      { name: "Ground turkey (99% lean)", amount: "1", unit: "lb", orderIndex: 1 },
      { name: "Bell peppers (mixed colors)", amount: "2", unit: "whole", orderIndex: 2 },
      { name: "Snap peas", amount: "1", unit: "cup", orderIndex: 3 },
      { name: "Broccoli florets", amount: "1", unit: "cup", orderIndex: 4 },
      { name: "Carrots", amount: "2", unit: "whole", orderIndex: 5 },
      { name: "Ginger (fresh)", amount: "1", unit: "tbsp", orderIndex: 6 },
      { name: "Garlic cloves", amount: "3", unit: "whole", orderIndex: 7 },
      { name: "Coconut aminos", amount: "3", unit: "tbsp", orderIndex: 8 },
      { name: "Sesame oil", amount: "1", unit: "tsp", orderIndex: 9 },
      { name: "Green onions", amount: "2", unit: "whole", orderIndex: 10 }
    ],
    instructions: [
      { stepNumber: 1, instruction: "Slice bell peppers and carrots. Mince ginger and garlic." },
      { stepNumber: 2, instruction: "Heat sesame oil in large wok or skillet over high heat." },
      { stepNumber: 3, instruction: "Add ground turkey and cook, breaking apart, until browned (5-7 minutes)." },
      { stepNumber: 4, instruction: "Add garlic and ginger, cook 1 minute until fragrant." },
      { stepNumber: 5, instruction: "Add all vegetables and stir-fry 5-7 minutes until tender-crisp." },
      { stepNumber: 6, instruction: "Stir in coconut aminos and cook 1 minute. Top with sliced green onions and serve over cauliflower rice if desired." }
    ]
  },

  // Snacks
  {
    title: "Protein Energy Balls",
    description: "No-bake high-protein snack perfect for pre or post-workout fuel. Makes 12 balls.",
    servings: 12,
    prepTime: 15,
    cookTime: 0,
    difficulty: "easy",
    cuisine: "American",
    dietaryTags: ["vegetarian", "gluten-free"],
    isPublic: true,
    verificationStatus: "verified",
    totalCalories: 125,
    totalProtein: 6,
    totalCarbs: 14,
    totalFat: 5,
    ingredients: [
      { name: "Rolled oats", amount: "1", unit: "cup", orderIndex: 1 },
      { name: "Vanilla protein powder", amount: "0.5", unit: "cup", orderIndex: 2 },
      { name: "Natural peanut butter", amount: "0.5", unit: "cup", orderIndex: 3 },
      { name: "Honey", amount: "0.25", unit: "cup", orderIndex: 4 },
      { name: "Dark chocolate chips", amount: "0.25", unit: "cup", orderIndex: 5 },
      { name: "Chia seeds", amount: "2", unit: "tbsp", orderIndex: 6 },
      { name: "Vanilla extract", amount: "1", unit: "tsp", orderIndex: 7 }
    ],
    instructions: [
      { stepNumber: 1, instruction: "Mix all ingredients in a large bowl until well combined." },
      { stepNumber: 2, instruction: "Refrigerate mixture for 30 minutes to make rolling easier." },
      { stepNumber: 3, instruction: "Roll into 12 equal-sized balls using your hands." },
      { stepNumber: 4, instruction: "Store in airtight container in fridge for up to 2 weeks." },
      { stepNumber: 5, instruction: "Enjoy 1-2 balls as a pre-workout snack or post-workout treat." }
    ]
  },
  {
    title: "Greek Yogurt Protein Parfait",
    description: "High-protein snack with probiotics, perfect for gut health and muscle recovery.",
    servings: 1,
    prepTime: 5,
    cookTime: 0,
    difficulty: "easy",
    cuisine: "Greek",
    dietaryTags: ["vegetarian", "gluten-free", "high-protein"],
    isPublic: true,
    verificationStatus: "verified",
    totalCalories: 285,
    totalProtein: 28,
    totalCarbs: 36,
    totalFat: 4,
    ingredients: [
      { name: "Greek yogurt (plain, non-fat)", amount: "1", unit: "cup", orderIndex: 1 },
      { name: "Mixed berries", amount: "0.5", unit: "cup", orderIndex: 2 },
      { name: "Granola", amount: "0.25", unit: "cup", orderIndex: 3 },
      { name: "Honey", amount: "1", unit: "tbsp", orderIndex: 4 },
      { name: "Sliced almonds", amount: "1", unit: "tbsp", orderIndex: 5 }
    ],
    instructions: [
      { stepNumber: 1, instruction: "Layer half the Greek yogurt in a glass or bowl." },
      { stepNumber: 2, instruction: "Add half the berries and half the granola." },
      { stepNumber: 3, instruction: "Repeat layers with remaining yogurt, berries, and granola." },
      { stepNumber: 4, instruction: "Drizzle with honey and top with sliced almonds." },
      { stepNumber: 5, instruction: "Serve immediately or refrigerate for up to 4 hours." }
    ]
  }
];

export async function seedTrails(userId: string) {
  console.log("Seeding global trails...");
  
  const insertedTrails = [];
  for (const trail of GLOBAL_TRAILS) {
    const [inserted] = await db.insert(trails).values(trail).returning();
    insertedTrails.push(inserted);
  }
  
  console.log(`✅ Successfully seeded ${insertedTrails.length} trails`);
  return insertedTrails;
}

export async function seedRecipes(userId: string) {
  console.log("Seeding wellness recipes...");
  
  const insertedRecipes = [];
  for (const recipeData of WELLNESS_RECIPES) {
    const { ingredients, instructions, ...recipeInfo } = recipeData;
    
    // Insert recipe
    const [recipe] = await db.insert(recipes).values({
      ...recipeInfo,
      userId,
    }).returning();
    
    // Insert ingredients
    for (const ingredient of ingredients) {
      await db.insert(recipeIngredients).values({
        recipeId: recipe.id,
        ...ingredient,
      });
    }
    
    // Insert instructions
    for (const instruction of instructions) {
      await db.insert(recipeInstructions).values({
        recipeId: recipe.id,
        ...instruction,
      });
    }
    
    insertedRecipes.push(recipe);
  }
  
  console.log(`✅ Successfully seeded ${insertedRecipes.length} recipes`);
  return insertedRecipes;
}

export async function seedAllData(userId: string) {
  console.log("🌱 Starting data seeding...");
  
  const trails = await seedTrails(userId);
  const recipes = await seedRecipes(userId);
  
  console.log("\n✨ Seeding complete!");
  console.log(`- ${trails.length} trails added`);
  console.log(`- ${recipes.length} recipes added`);
  
  return { trails, recipes };
}
