/* Footing food data, carried over from Steady.
   Numbers are typical values for the listed portion; restaurants change recipes, so treat them as close, not exact. */
window.FOOTING_FOODS = {
  common: [
    {
      "name": "Chicken Breast (4oz)",
      "protein": 35,
      "calories": 185,
      "portion": "Palm size"
    },
    {
      "name": "Chicken Thigh (4oz)",
      "protein": 28,
      "calories": 240,
      "portion": "Palm size"
    },
    {
      "name": "Ground Beef 90% (4oz)",
      "protein": 22,
      "calories": 200,
      "portion": "Palm size"
    },
    {
      "name": "Steak (Sirloin, 4oz)",
      "protein": 26,
      "calories": 250,
      "portion": "Palm size"
    },
    {
      "name": "Salmon (4oz)",
      "protein": 23,
      "calories": 230,
      "portion": "Palm size"
    },
    {
      "name": "Tuna (1 can)",
      "protein": 40,
      "calories": 180,
      "portion": "Standard can"
    },
    {
      "name": "Egg (Large)",
      "protein": 6,
      "calories": 70,
      "portion": "1 egg"
    },
    {
      "name": "Egg Whites (1 cup)",
      "protein": 26,
      "calories": 125,
      "portion": "Fist size"
    },
    {
      "name": "Greek Yogurt (1 cup)",
      "protein": 20,
      "calories": 130,
      "portion": "Fist size"
    },
    {
      "name": "Cottage Cheese (1 cup)",
      "protein": 25,
      "calories": 220,
      "portion": "Fist size"
    },
    {
      "name": "Protein Powder (1 scoop)",
      "protein": 25,
      "calories": 120,
      "portion": "1 scoop"
    },
    {
      "name": "Rice (1 cup cooked)",
      "protein": 4,
      "calories": 200,
      "portion": "Fist size"
    },
    {
      "name": "Oats (1/2 cup dry)",
      "protein": 5,
      "calories": 150,
      "portion": "Cupped hand"
    },
    {
      "name": "Pasta (1 cup cooked)",
      "protein": 7,
      "calories": 220,
      "portion": "Fist size"
    },
    {
      "name": "Potato (Medium)",
      "protein": 4,
      "calories": 160,
      "portion": "Mouse size"
    },
    {
      "name": "Bread (1 slice)",
      "protein": 3,
      "calories": 80,
      "portion": "DVD case size"
    },
    {
      "name": "Apple (Medium)",
      "protein": 0,
      "calories": 95,
      "portion": "Baseball size"
    },
    {
      "name": "Banana (Medium)",
      "protein": 1,
      "calories": 105,
      "portion": "Hand length"
    },
    {
      "name": "Almonds (1/4 cup)",
      "protein": 6,
      "calories": 160,
      "portion": "Small handful"
    },
    {
      "name": "Peanut Butter (1 tbsp)",
      "protein": 4,
      "calories": 95,
      "portion": "Thumb size"
    },
    {
      "name": "Cheese (1 slice)",
      "protein": 7,
      "calories": 110,
      "portion": "1 slice"
    },
    {
      "name": "Milk (1 cup)",
      "protein": 8,
      "calories": 150,
      "portion": "1 glass"
    },
    {
      "name": "Tofu (4oz)",
      "protein": 9,
      "calories": 80,
      "portion": "Palm size"
    },
    {
      "name": "Black Beans (1/2 cup)",
      "protein": 7,
      "calories": 110,
      "portion": "Cupped hand"
    },
    {
      "name": "Shrimp (4oz)",
      "protein": 24,
      "calories": 120,
      "portion": "Palm size"
    }
  ],
  fast: [
    {
      "key": "mcdonalds",
      "name": "McDonald's",
      "items": [
        {
          "name": "McDouble (no bun)",
          "protein": 23,
          "calories": 270,
          "badge": "best",
          "note": "Surprisingly solid macro ratio"
        },
        {
          "name": "Egg McMuffin",
          "protein": 17,
          "calories": 310,
          "badge": "solid",
          "note": "Best breakfast option"
        },
        {
          "name": "Grilled Chicken Sandwich",
          "protein": 28,
          "calories": 380,
          "badge": "solid",
          "note": "Ask for no mayo to save 100 cal"
        },
        {
          "name": "6pc Chicken McNuggets",
          "protein": 15,
          "calories": 250,
          "badge": "solid",
          "note": "Decent protein snack"
        },
        {
          "name": "Big Mac",
          "protein": 25,
          "calories": 590,
          "badge": "aware",
          "note": "Fine, just plan around it"
        },
        {
          "name": "Large Fries",
          "protein": 5,
          "calories": 490,
          "badge": "aware",
          "note": "The real calorie bomb - split or skip"
        }
      ]
    },
    {
      "key": "chickfila",
      "name": "Chick-fil-A",
      "items": [
        {
          "name": "Grilled Nuggets (12pc)",
          "protein": 38,
          "calories": 200,
          "badge": "best",
          "note": "Protein powerhouse, incredible ratio"
        },
        {
          "name": "Grilled Chicken Sandwich",
          "protein": 29,
          "calories": 320,
          "badge": "best",
          "note": "One of the best fast food options anywhere"
        },
        {
          "name": "Egg White Grill",
          "protein": 25,
          "calories": 290,
          "badge": "best",
          "note": "Best fast food breakfast, period"
        },
        {
          "name": "Grilled Cool Wrap",
          "protein": 37,
          "calories": 350,
          "badge": "solid",
          "note": "High protein, keeps you full"
        },
        {
          "name": "Original Chicken Sandwich",
          "protein": 29,
          "calories": 440,
          "badge": "solid",
          "note": "The classic - solid choice"
        },
        {
          "name": "Waffle Fries (Medium)",
          "protein": 4,
          "calories": 420,
          "badge": "aware",
          "note": "Delicious but calorie-dense"
        }
      ]
    },
    {
      "key": "chipotle",
      "name": "Chipotle",
      "items": [
        {
          "name": "Chicken Bowl (no rice)",
          "protein": 50,
          "calories": 500,
          "badge": "best",
          "note": "Double chicken for +$3 = 80g protein"
        },
        {
          "name": "Steak Bowl (no rice)",
          "protein": 46,
          "calories": 520,
          "badge": "best",
          "note": "Great macros, extra protein available"
        },
        {
          "name": "Chicken Tacos (3)",
          "protein": 35,
          "calories": 510,
          "badge": "solid",
          "note": "Built-in portion control"
        },
        {
          "name": "Salad (Chicken)",
          "protein": 45,
          "calories": 480,
          "badge": "solid",
          "note": "Get dressing on the side"
        },
        {
          "name": "Chicken Burrito",
          "protein": 50,
          "calories": 1050,
          "badge": "aware",
          "note": "It's two meals - save half for later"
        },
        {
          "name": "Chips & Guac",
          "protein": 4,
          "calories": 770,
          "badge": "aware",
          "note": "Share or skip - easy to overdo"
        }
      ]
    },
    {
      "key": "wendys",
      "name": "Wendy's",
      "items": [
        {
          "name": "Grilled Chicken Sandwich",
          "protein": 30,
          "calories": 370,
          "badge": "best",
          "note": "Solid protein, reasonable calories"
        },
        {
          "name": "Jr. Hamburger",
          "protein": 15,
          "calories": 250,
          "badge": "solid",
          "note": "Simple and light"
        },
        {
          "name": "Chili (Large)",
          "protein": 23,
          "calories": 270,
          "badge": "best",
          "note": "Hidden gem - great macros"
        },
        {
          "name": "Grilled Chicken Wrap",
          "protein": 20,
          "calories": 270,
          "badge": "solid",
          "note": "Light and satisfying"
        },
        {
          "name": "Dave's Single",
          "protein": 30,
          "calories": 590,
          "badge": "aware",
          "note": "Plan around it - skip fries"
        },
        {
          "name": "Baconator",
          "protein": 57,
          "calories": 950,
          "badge": "aware",
          "note": "High protein but very calorie-dense"
        }
      ]
    },
    {
      "key": "tacobell",
      "name": "Taco Bell",
      "items": [
        {
          "name": "Power Menu Bowl (Chicken)",
          "protein": 26,
          "calories": 470,
          "badge": "best",
          "note": "Best option at TB"
        },
        {
          "name": "Chicken Soft Taco",
          "protein": 12,
          "calories": 170,
          "badge": "solid",
          "note": "Light and stackable - get 2-3"
        },
        {
          "name": "Bean Burrito",
          "protein": 13,
          "calories": 380,
          "badge": "solid",
          "note": "Fiber-rich, keeps you full"
        },
        {
          "name": "Crunchy Taco",
          "protein": 8,
          "calories": 170,
          "badge": "solid",
          "note": "Classic, light option"
        },
        {
          "name": "Crunchwrap Supreme",
          "protein": 16,
          "calories": 540,
          "badge": "aware",
          "note": "Filling but calorie-dense"
        },
        {
          "name": "Nachos BellGrande",
          "protein": 12,
          "calories": 740,
          "badge": "aware",
          "note": "Share it or skip it"
        }
      ]
    },
    {
      "key": "subway",
      "name": "Subway",
      "items": [
        {
          "name": "Turkey Breast 6\" (no cheese)",
          "protein": 18,
          "calories": 280,
          "badge": "best",
          "note": "Classic lean choice"
        },
        {
          "name": "Chicken Breast 6\"",
          "protein": 23,
          "calories": 320,
          "badge": "best",
          "note": "Most protein per calorie"
        },
        {
          "name": "Veggie Delite 6\"",
          "protein": 8,
          "calories": 200,
          "badge": "solid",
          "note": "Lightest option available"
        },
        {
          "name": "Steak & Cheese 6\"",
          "protein": 26,
          "calories": 380,
          "badge": "solid",
          "note": "Good protein, moderate calories"
        },
        {
          "name": "Meatball Marinara 6\"",
          "protein": 22,
          "calories": 480,
          "badge": "aware",
          "note": "Tasty but higher calorie"
        },
        {
          "name": "Footlong BMT",
          "protein": 34,
          "calories": 860,
          "badge": "aware",
          "note": "Save half for later"
        }
      ]
    },
    {
      "key": "burgerking",
      "name": "Burger King",
      "items": [
        {
          "name": "Grilled Chicken Sandwich",
          "protein": 28,
          "calories": 430,
          "badge": "best",
          "note": "Best BK option"
        },
        {
          "name": "Hamburger",
          "protein": 13,
          "calories": 240,
          "badge": "solid",
          "note": "Simple and light"
        },
        {
          "name": "Whopper Jr.",
          "protein": 13,
          "calories": 310,
          "badge": "solid",
          "note": "Smaller portion, reasonable"
        },
        {
          "name": "4pc Chicken Nuggets",
          "protein": 8,
          "calories": 170,
          "badge": "solid",
          "note": "Light snack option"
        },
        {
          "name": "Whopper",
          "protein": 28,
          "calories": 660,
          "badge": "aware",
          "note": "Plan around it - no fries"
        },
        {
          "name": "Double Whopper",
          "protein": 48,
          "calories": 900,
          "badge": "aware",
          "note": "High protein but very calorie-dense"
        }
      ]
    },
    {
      "key": "pandaexpress",
      "name": "Panda Express",
      "items": [
        {
          "name": "Grilled Teriyaki Chicken",
          "protein": 36,
          "calories": 300,
          "badge": "best",
          "note": "Best protein option by far"
        },
        {
          "name": "String Bean Chicken",
          "protein": 14,
          "calories": 190,
          "badge": "best",
          "note": "Light and lean"
        },
        {
          "name": "Broccoli Beef",
          "protein": 13,
          "calories": 150,
          "badge": "solid",
          "note": "Low calorie, decent protein"
        },
        {
          "name": "Mushroom Chicken",
          "protein": 13,
          "calories": 170,
          "badge": "solid",
          "note": "Solid lighter choice"
        },
        {
          "name": "Orange Chicken",
          "protein": 13,
          "calories": 490,
          "badge": "aware",
          "note": "The fried coating adds up"
        },
        {
          "name": "Fried Rice",
          "protein": 9,
          "calories": 530,
          "badge": "aware",
          "note": "Get steamed rice instead (-250 cal)"
        }
      ]
    },
    {
      "key": "starbucks",
      "name": "Starbucks",
      "items": [
        {
          "name": "Egg White & Roasted Red Pepper Bites",
          "protein": 13,
          "calories": 170,
          "badge": "best",
          "note": "Great protein snack"
        },
        {
          "name": "Turkey Bacon & Egg White Sandwich",
          "protein": 17,
          "calories": 230,
          "badge": "best",
          "note": "Best breakfast sandwich"
        },
        {
          "name": "Protein Box (Cheese & Fruit)",
          "protein": 13,
          "calories": 470,
          "badge": "solid",
          "note": "Balanced snack box"
        },
        {
          "name": "Spinach & Feta Wrap",
          "protein": 20,
          "calories": 290,
          "badge": "solid",
          "note": "Filling and reasonable"
        },
        {
          "name": "Bacon & Gouda Sandwich",
          "protein": 18,
          "calories": 360,
          "badge": "solid",
          "note": "Tasty, moderate calories"
        },
        {
          "name": "Vanilla Latte (Grande)",
          "protein": 8,
          "calories": 250,
          "badge": "aware",
          "note": "Get sugar-free syrup to save 80 cal"
        }
      ]
    },
    {
      "key": "fiveguys",
      "name": "Five Guys",
      "items": [
        {
          "name": "Little Hamburger",
          "protein": 27,
          "calories": 480,
          "badge": "best",
          "note": "Best option here - still a real burger"
        },
        {
          "name": "Little Bacon Burger",
          "protein": 33,
          "calories": 560,
          "badge": "solid",
          "note": "Smaller portion, good protein"
        },
        {
          "name": "Hamburger (Lettuce Wrap)",
          "protein": 40,
          "calories": 440,
          "badge": "best",
          "note": "Skip the bun, keep the flavor"
        },
        {
          "name": "Hot Dog",
          "protein": 18,
          "calories": 545,
          "badge": "solid",
          "note": "Surprisingly reasonable"
        },
        {
          "name": "Bacon Cheeseburger",
          "protein": 51,
          "calories": 920,
          "badge": "aware",
          "note": "High protein but calorie bomb"
        },
        {
          "name": "Regular Fries",
          "protein": 10,
          "calories": 953,
          "badge": "aware",
          "note": "Split with 2-3 people or skip"
        }
      ]
    }
  ]
};
