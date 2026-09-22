import { createSlice } from "@reduxjs/toolkit"

const recipes = [
  {
    id: 1,
    name: "Chole Bhature",
    category: "Street Food",
    cuisine: "North Indian",
    prepTime: "20 mins",
    cookTime: "35 mins",
    servings: 4,
    difficulty: "Medium",
    dietary: "Vegetarian",
    calories: "580 kcal",
    tags: ["Iconic", "Weekend Special", "Comfort Food"],
    ingredients: [
      "2 cups chickpeas (soaked overnight)",
      "2 onions (chopped)",
      "2 tomatoes (pureed)",
      "1 tbsp ginger-garlic paste",
      "Spices: cumin, turmeric, coriander powder, garam masala",
      "Oil for frying",
      "For Bhature: 2 cups all-purpose flour, 1/2 cup yogurt, 1/2 tsp salt, 1/2 tsp baking soda, 2 tbsp oil"
    ],
    process: [
      "1. Soak chickpeas overnight and pressure cook with salt until soft.",
      "2. Heat oil in a pan, add cumin seeds and let them splutter.",
      "3. Add onions and sauté until golden brown.",
      "4. Stir in ginger-garlic paste and cook until raw smell disappears.",
      "5. Add tomato puree, turmeric, coriander powder, and garam masala. Cook until oil separates.",
      "6. Add boiled chickpeas and simmer for 15–20 minutes.",
      "7. For bhature, knead dough with flour, yogurt, baking soda, salt, and oil. Rest for 1 hour.",
      "8. Roll out dough balls into discs and deep fry until puffed and golden.",
      "9. Serve hot chole with bhature, onions, and pickle."
    ]
  },
  {
    id: 2,
    name: "Paneer Butter Masala",
    category: "Curry",
    cuisine: "North Indian",
    prepTime: "15 mins",
    cookTime: "25 mins",
    servings: 4,
    difficulty: "Easy",
    dietary: "Vegetarian",
    calories: "450 kcal",
    tags: ["Creamy", "Restaurant Style", "Crowd Pleaser"],
    ingredients: [
      "250g paneer (cubed)",
      "2 onions (chopped)",
      "3 tomatoes (pureed)",
      "1 tbsp ginger-garlic paste",
      "2 tbsp butter",
      "1/4 cup cream",
      "Spices: chili powder, garam masala, kasuri methi"
    ],
    process: [
      "1. Heat butter in a pan, add onions and sauté until translucent.",
      "2. Add ginger-garlic paste and cook for 1 minute.",
      "3. Stir in tomato puree and cook until oil begins to separate.",
      "4. Add chili powder, garam masala, and kasuri methi.",
      "5. Pour in cream and mix well to form a rich gravy.",
      "6. Add paneer cubes, cover, and simmer for 5–7 minutes.",
      "7. Garnish with fresh cream and serve hot with naan or rice."
    ]
  },
  {
    id: 3,
    name: "Dal Tadka",
    category: "Curry",
    cuisine: "North Indian",
    prepTime: "10 mins",
    cookTime: "25 mins",
    servings: 4,
    difficulty: "Easy",
    dietary: "Vegetarian",
    calories: "280 kcal",
    tags: ["Healthy", "High Protein", "Everyday Classic"],
    ingredients: [
      "1 cup toor dal (pigeon peas)",
      "2 onions (sliced)",
      "2 tomatoes (chopped)",
      "1 tbsp ginger-garlic paste",
      "Spices: turmeric, cumin seeds, chili powder",
      "2 tbsp ghee",
      "Curry leaves, green chilies, fresh coriander"
    ],
    process: [
      "1. Wash dal and pressure cook with turmeric and salt until soft.",
      "2. Mash the cooked dal lightly and keep aside.",
      "3. Heat ghee in a pan, add cumin seeds, curry leaves, and green chilies.",
      "4. Add onions and sauté until golden brown.",
      "5. Stir in ginger-garlic paste and cook for 1 minute.",
      "6. Add tomatoes, chili powder, and cook until tomatoes soften.",
      "7. Pour this tadka over the cooked dal and mix well.",
      "8. Garnish with coriander leaves and serve with rice."
    ]
  },
  {
    id: 4,
    name: "Masala Dosa",
    category: "South Indian",
    cuisine: "South Indian",
    prepTime: "25 mins",
    cookTime: "20 mins",
    servings: 4,
    difficulty: "Medium",
    dietary: "Vegetarian",
    calories: "320 kcal",
    tags: ["Crispy", "Breakfast", "Fermented"],
    ingredients: [
      "3 cups fermented dosa batter",
      "3 potatoes (boiled & mashed)",
      "1 onion (sliced)",
      "2 green chilies (chopped)",
      "Spices: turmeric, mustard seeds, curry leaves",
      "Oil or ghee for cooking"
    ],
    process: [
      "1. Heat oil in a pan, add mustard seeds and curry leaves.",
      "2. Add onions, chilies, and turmeric, sauté until onions turn soft.",
      "3. Mix in boiled potatoes and salt, cook for 5 minutes.",
      "4. Heat a tawa, spread dosa batter thinly into a circle.",
      "5. Drizzle oil on edges and cook until crispy.",
      "6. Place potato masala in the center, fold dosa, and remove.",
      "7. Serve hot with coconut chutney and sambar."
    ]
  },
  {
    id: 5,
    name: "Palak Paneer",
    category: "Curry",
    cuisine: "North Indian",
    prepTime: "15 mins",
    cookTime: "20 mins",
    servings: 4,
    difficulty: "Easy",
    dietary: "Vegetarian",
    calories: "380 kcal",
    tags: ["Iron Rich", "Greens", "Nutritious"],
    ingredients: [
      "250g paneer (cubed)",
      "2 bunches spinach leaves (blanched & pureed)",
      "1 onion (chopped)",
      "1 tomato (chopped)",
      "1 tbsp ginger-garlic paste",
      "Spices: cumin, chili powder, garam masala",
      "2 tbsp fresh cream"
    ],
    process: [
      "1. Wash spinach thoroughly and blanch in boiling water for 2 minutes.",
      "2. Blend spinach into a smooth puree and keep aside.",
      "3. Heat oil, add cumin seeds and onions, sauté until golden.",
      "4. Stir in ginger-garlic paste and cook for 1 minute.",
      "5. Add chopped tomatoes, chili powder, and garam masala, cook until soft.",
      "6. Stir in spinach puree and simmer for 5 minutes.",
      "7. Add paneer cubes and cook for another 5 minutes.",
      "8. Garnish with cream and serve with roti or naan."
    ]
  },
  {
    id: 6,
    name: "Aloo Paratha",
    category: "Bread",
    cuisine: "North Indian",
    prepTime: "20 mins",
    cookTime: "20 mins",
    servings: 4,
    difficulty: "Medium",
    dietary: "Vegetarian",
    calories: "340 kcal",
    tags: ["Hearty", "Breakfast Favorite", "Stuffed Bread"],
    ingredients: [
      "2 cups whole wheat flour",
      "4 potatoes (boiled & mashed)",
      "2 green chilies (chopped)",
      "Fresh coriander leaves",
      "Spices: ajwain, chili powder, garam masala, amchur",
      "Ghee or butter for roasting"
    ],
    process: [
      "1. Knead wheat flour with water to make a soft dough. Rest for 20 minutes.",
      "2. Peel and mash boiled potatoes.",
      "3. Add chilies, coriander, ajwain, chili powder, garam masala, and mix well.",
      "4. Divide dough into balls, stuff with potato mixture, and seal properly.",
      "5. Roll gently into flat parathas.",
      "6. Cook on hot tawa with ghee until golden brown on both sides.",
      "7. Serve with curd and mango pickle."
    ]
  },
  {
    id: 7,
    name: "Rajma Chawal",
    category: "Curry",
    cuisine: "North Indian",
    prepTime: "15 mins",
    cookTime: "40 mins",
    servings: 4,
    difficulty: "Easy",
    dietary: "Vegetarian",
    calories: "460 kcal",
    tags: ["Comfort Food", "Protein Packed", "Punjabi Classic"],
    ingredients: [
      "1 cup red kidney beans (rajma, soaked overnight)",
      "2 onions (chopped)",
      "2 tomatoes (pureed)",
      "1 tbsp ginger-garlic paste",
      "Spices: cumin, turmeric, chili powder, garam masala",
      "Cooked basmati rice"
    ],
    process: [
      "1. Pressure cook soaked rajma with salt until soft.",
      "2. Heat oil, add cumin seeds and onions, sauté until golden.",
      "3. Add ginger-garlic paste and cook for 1 minute.",
      "4. Stir in tomato puree, turmeric, chili powder, garam masala, and cook until oil separates.",
      "5. Add rajma with stock, simmer for 20 minutes until thick and aromatic.",
      "6. Serve hot with steamed basmati rice."
    ]
  },
  {
    id: 8,
    name: "Samosa",
    category: "Snack",
    cuisine: "North Indian",
    prepTime: "30 mins",
    cookTime: "25 mins",
    servings: 4,
    difficulty: "Medium",
    dietary: "Vegetarian",
    calories: "290 kcal",
    tags: ["Crispy", "Tea-Time Snack", "Party Food"],
    ingredients: [
      "2 cups all-purpose flour",
      "3 boiled potatoes",
      "1/2 cup green peas",
      "2 green chilies",
      "Spices: cumin, coriander powder, garam masala, ajwain",
      "Oil for deep frying"
    ],
    process: [
      "1. Make dough with flour, water, salt, ajwain, and oil. Rest for 30 minutes.",
      "2. Heat oil, add cumin, chilies, and green peas. Cook for 2 minutes.",
      "3. Add mashed potatoes, coriander powder, garam masala, and mix well.",
      "4. Roll dough into circles, cut in halves, and form cones.",
      "5. Stuff with spiced potato filling and seal edges with a drop of water.",
      "6. Deep fry on medium flame until golden brown and crispy.",
      "7. Serve with sweet tamarind and spicy mint chutney."
    ]
  },
  {
    id: 9,
    name: "Biryani",
    category: "Rice & Biryani",
    cuisine: "Mughlai",
    prepTime: "30 mins",
    cookTime: "45 mins",
    servings: 4,
    difficulty: "Hard",
    dietary: "Non-Vegetarian",
    calories: "620 kcal",
    tags: ["Royal", "Aromatic", "Festive Favorite"],
    ingredients: [
      "2 cups aged basmati rice",
      "500g chicken or mixed vegetables",
      "2 onions (sliced & fried golden)",
      "2 tomatoes (chopped)",
      "Spices: biryani masala, saffron, bay leaf, cardamom, cloves",
      "1/2 cup fresh yogurt",
      "Fresh mint & coriander leaves"
    ],
    process: [
      "1. Wash and soak rice for 30 minutes, cook till 70% done with whole spices.",
      "2. Heat oil, fry onions until golden brown, remove half for garnishing.",
      "3. Add tomatoes, yogurt, and biryani spices. Cook until masala thickens.",
      "4. Add chicken/vegetables and cook until tender.",
      "5. In a heavy pot, layer rice and masala alternately.",
      "6. Sprinkle saffron milk, mint, and fried onions on top.",
      "7. Cover tightly and cook on low flame (dum) for 20 minutes.",
      "8. Serve hot with cucumber raita and salan."
    ]
  },
  {
    id: 10,
    name: "Butter Naan",
    category: "Bread",
    cuisine: "North Indian",
    prepTime: "25 mins",
    cookTime: "15 mins",
    servings: 4,
    difficulty: "Easy",
    dietary: "Vegetarian",
    calories: "260 kcal",
    tags: ["Soft & Fluffy", "Tandoori Style", "Essential Side"],
    ingredients: [
      "2 cups all-purpose flour",
      "1/2 cup yogurt",
      "1/2 tsp baking powder",
      "1/4 tsp baking soda",
      "Salt & sugar",
      "Butter for brushing",
      "Nigella seeds or coriander (optional)"
    ],
    process: [
      "1. Mix flour, yogurt, baking powder, soda, and salt to form soft dough.",
      "2. Knead well and rest covered for 2 hours.",
      "3. Divide dough into balls and roll into teardrop/oval shapes.",
      "4. Cook on hot tawa until bubbles appear.",
      "5. Flip and cook on open flame until charred golden spots appear.",
      "6. Brush generously with melted butter and serve hot."
    ]
  },
  {
    id: 11,
    name: "Pav Bhaji",
    category: "Street Food",
    cuisine: "North Indian",
    prepTime: "20 mins",
    cookTime: "30 mins",
    servings: 4,
    difficulty: "Easy",
    dietary: "Vegetarian",
    calories: "480 kcal",
    tags: ["Mumbai Street Food", "Buttery", "Spicy Delight"],
    ingredients: [
      "8 pav buns",
      "3 potatoes (boiled & mashed)",
      "1 cup mixed vegetables (cauliflower, peas, capsicum)",
      "2 onions (finely chopped)",
      "3 tomatoes (finely chopped)",
      "2 tbsp pav bhaji masala",
      "Lots of butter",
      "Lemon wedges and coriander"
    ],
    process: [
      "1. Boil and mash potatoes with vegetables.",
      "2. Heat butter in a wide pan, sauté onions until soft.",
      "3. Add tomatoes, pav bhaji masala, and chili powder; cook until pulpy.",
      "4. Mix in mashed vegetables and simmer with butter and water to desired consistency.",
      "5. Toast pav buns generously with butter and pav bhaji masala on a tawa.",
      "6. Serve bhaji with buttered pav, chopped onions, and lemon wedges."
    ]
  },
  {
    id: 12,
    name: "Idli",
    category: "South Indian",
    cuisine: "South Indian",
    prepTime: "15 mins",
    cookTime: "15 mins",
    servings: 4,
    difficulty: "Easy",
    dietary: "Vegan",
    calories: "160 kcal",
    tags: ["Steamed", "Healthy", "Zero Oil"],
    ingredients: [
      "3 cups fermented idli batter (rice and urad dal)",
      "Oil (for greasing molds)",
      "Water for steamer"
    ],
    process: [
      "1. Grease idli molds lightly with oil.",
      "2. Pour fermented idli batter into molds.",
      "3. Steam in an idli steamer or cooker for 10–12 minutes.",
      "4. Remove and let cool slightly before unmolding.",
      "5. Serve warm with fresh coconut chutney and piping hot sambar."
    ]
  },
  {
    id: 13,
    name: "Dhokla",
    category: "Snack",
    cuisine: "Gujarati",
    prepTime: "15 mins",
    cookTime: "20 mins",
    servings: 4,
    difficulty: "Easy",
    dietary: "Vegan",
    calories: "190 kcal",
    tags: ["Spongy", "Steamed", "Sweet & Tangy"],
    ingredients: [
      "1 cup gram flour (besan)",
      "1 tbsp lemon juice",
      "1 tsp eno fruit salt",
      "1/2 tsp turmeric powder",
      "Tempering: mustard seeds, curry leaves, green chilies, sesame seeds",
      "1 tbsp sugar & water mixture",
      "Oil"
    ],
    process: [
      "1. Mix gram flour with water, salt, turmeric, and lemon juice to make a smooth batter.",
      "2. Add eno fruit salt and mix gently in one direction.",
      "3. Pour batter into a greased steaming tray.",
      "4. Steam for 15 minutes until spongy and a toothpick comes out clean.",
      "5. Heat oil, temper mustard seeds, curry leaves, sesame, and green chilies.",
      "6. Pour sweet sugar-water and tempering over dhokla.",
      "7. Cut into squares and serve with green coriander chutney."
    ]
  },
  {
    id: 14,
    name: "Malai Kofta",
    category: "Curry",
    cuisine: "North Indian",
    prepTime: "30 mins",
    cookTime: "30 mins",
    servings: 4,
    difficulty: "Medium",
    dietary: "Vegetarian",
    calories: "520 kcal",
    tags: ["Rich & Velvety", "Special Occasion", "Melt-In-Mouth"],
    ingredients: [
      "200g paneer & 2 boiled potatoes (for kofta)",
      "2 onions (chopped)",
      "3 tomatoes (chopped)",
      "15 cashews (soaked)",
      "1/4 cup heavy cream",
      "Spices: garam masala, turmeric, chili powder, cardamom",
      "Oil for frying koftas"
    ],
    process: [
      "1. Mash paneer and potatoes together with cornstarch, season, and shape into round balls.",
      "2. Deep fry until golden brown and keep aside.",
      "3. Heat oil, sauté onions until golden.",
      "4. Add tomatoes, soaked cashews, and cook until soft. Blend into a velvet-smooth paste.",
      "5. Cook paste with spices and cream until rich and bubbling.",
      "6. Place warm koftas on serving plate and ladle gravy over them just before serving.",
      "7. Garnish with fresh cream and chopped coriander."
    ]
  },
  {
    id: 15,
    name: "Kadhi Pakora",
    category: "Curry",
    cuisine: "North Indian",
    prepTime: "15 mins",
    cookTime: "35 mins",
    servings: 4,
    difficulty: "Medium",
    dietary: "Vegetarian",
    calories: "340 kcal",
    tags: ["Tangy", "Comfort Food", "Traditional"],
    ingredients: [
      "2 cups sour yogurt (whisked)",
      "1/2 cup gram flour (besan)",
      "Onions & spices for pakora",
      "Tempering: fenugreek seeds, cumin, dried red chilies, hing, curry leaves",
      "Spices: turmeric, chili powder, salt"
    ],
    process: [
      "1. Whisk yogurt, gram flour, turmeric, salt, and water to make smooth kadhi base.",
      "2. Bring to boil and simmer on low flame for 30 minutes, stirring occasionally.",
      "3. Make thick pakora batter with gram flour, onions, green chili, and salt.",
      "4. Deep fry pakoras until golden brown and crispy.",
      "5. Drop crisp pakoras into simmering kadhi and cook for 5 minutes.",
      "6. Prepare ghee tadka with cumin, hing, red chilies, and curry leaves; pour over kadhi.",
      "7. Serve hot with steamed basmati rice."
    ]
  },
  {
    id: 16,
    name: "Bhindi Masala",
    category: "Curry",
    cuisine: "North Indian",
    prepTime: "15 mins",
    cookTime: "20 mins",
    servings: 4,
    difficulty: "Easy",
    dietary: "Vegan",
    calories: "220 kcal",
    tags: ["Dry Curry", "Quick & Simple", "Fiber Rich"],
    ingredients: [
      "300g bhindi (okra, washed, thoroughly dried, cut into pieces)",
      "1 large onion (sliced)",
      "1 tomato (chopped)",
      "Spices: cumin, turmeric, coriander powder, chili powder, amchur (dry mango powder)",
      "2 tbsp mustard or sunflower oil"
    ],
    process: [
      "1. Wash and pat dry bhindi completely. Cut into 1-inch rounds.",
      "2. Heat oil, sauté bhindi on medium heat until non-sticky. Remove and set aside.",
      "3. In the same pan, add cumin and sauté sliced onions until translucent.",
      "4. Add tomatoes, turmeric, coriander powder, chili powder, and cook until mushy.",
      "5. Add sautéed bhindi and amchur powder; stir well.",
      "6. Cook uncovered on low heat for 6-8 minutes until tender and flavorful.",
      "7. Serve hot with soft phulkas or parathas."
    ]
  },
  {
    id: 17,
    name: "Baingan Bharta",
    category: "Curry",
    cuisine: "North Indian",
    prepTime: "15 mins",
    cookTime: "25 mins",
    servings: 4,
    difficulty: "Easy",
    dietary: "Vegan",
    calories: "210 kcal",
    tags: ["Smoky Flavor", "Roasted", "Dhabha Style"],
    ingredients: [
      "2 large round eggplants (brinjals)",
      "2 onions (finely chopped)",
      "3 tomatoes (finely chopped)",
      "4 garlic cloves & 2 green chilies",
      "Spices: cumin, chili powder, coriander powder, garam masala",
      "Mustard oil"
    ],
    process: [
      "1. Slit eggplants, insert garlic cloves, and roast directly over open flame until charred completely.",
      "2. Let cool, peel off blackened skin, and mash the smoky pulp thoroughly.",
      "3. Heat mustard oil, add cumin seeds, chopped onions, and chilies; sauté until golden.",
      "4. Add tomatoes and dry spices; cook until oil releases.",
      "5. Mix in roasted mashed eggplant and cook on medium flame for 10 minutes.",
      "6. Stir in garam masala and chopped coriander leaves.",
      "7. Serve warm with bajra roti or hot wheat rotis."
    ]
  },
  {
    id: 18,
    name: "Chicken Curry",
    category: "Curry",
    cuisine: "North Indian",
    prepTime: "20 mins",
    cookTime: "35 mins",
    servings: 4,
    difficulty: "Medium",
    dietary: "Non-Vegetarian",
    calories: "490 kcal",
    tags: ["High Protein", "Spicy & Savory", "Homestyle"],
    ingredients: [
      "500g chicken pieces (on the bone)",
      "2 onions (sliced)",
      "2 tomatoes (pureed)",
      "1/2 cup whisked yogurt",
      "1.5 tbsp ginger-garlic paste",
      "Whole spices: bay leaf, cinnamon, cloves, cardamom",
      "Spices: turmeric, chili powder, garam masala, coriander powder"
    ],
    process: [
      "1. Marinate chicken with yogurt, turmeric, chili powder, and salt for 30 minutes.",
      "2. Heat oil in a heavy-bottomed pot, add whole spices and sliced onions; cook until golden brown.",
      "3. Add ginger-garlic paste and sauté until fragrant.",
      "4. Pour in tomato puree and spices; cook until oil separates on edges.",
      "5. Add marinated chicken pieces and sear on high heat for 5 minutes.",
      "6. Add 1 cup warm water, cover, and simmer for 20-25 minutes until chicken is tender.",
      "7. Garnish with freshly chopped coriander leaves and serve with basmati rice."
    ]
  },
  {
    id: 19,
    name: "Fish Curry",
    category: "Curry",
    cuisine: "Coastal",
    prepTime: "15 mins",
    cookTime: "20 mins",
    servings: 4,
    difficulty: "Easy",
    dietary: "Non-Vegetarian",
    calories: "390 kcal",
    tags: ["Coconut Milk", "Tangy & Spiced", "Coastal Delicacy"],
    ingredients: [
      "500g firm fish fillets or steaks (kingfish or pomfret)",
      "1 onion (finely chopped)",
      "2 tomatoes (chopped)",
      "1 cup thick coconut milk",
      "1 tbsp tamarind pulp",
      "Spices: turmeric, Kashmiri chili powder, mustard seeds, curry leaves, fenugreek",
      "Coconut oil"
    ],
    process: [
      "1. Marinate fish pieces lightly with turmeric, chili powder, and salt.",
      "2. Heat coconut oil in a pan, crackle mustard seeds, fenugreek, and fresh curry leaves.",
      "3. Add chopped onions and sauté until translucent.",
      "4. Add tomatoes, spices, and tamarind pulp; cook until softened.",
      "5. Pour in coconut milk and bring to a gentle simmer on low heat.",
      "6. Gently slide fish pieces into the gravy and cook for 8–10 minutes without stirring vigorously.",
      "7. Let rest for 10 minutes before serving with hot steamed rice."
    ]
  },
  {
    id: 20,
    name: "Pani Puri",
    category: "Street Food",
    cuisine: "Street Food",
    prepTime: "25 mins",
    cookTime: "10 mins",
    servings: 4,
    difficulty: "Medium",
    dietary: "Vegan",
    calories: "220 kcal",
    tags: ["Crunchy", "Explosive Flavor", "Street Food King"],
    ingredients: [
      "30 crispy hollow puris",
      "2 boiled potatoes (mashed)",
      "1/2 cup boiled black chickpeas (kala chana)",
      "Sweet tamarind-date chutney",
      "Spiced mint-coriander water: fresh mint, coriander, green chilies, ginger, roasted cumin, black salt, pani puri masala, cold water, boondi"
    ],
    process: [
      "1. Prepare stuffing by combining mashed potatoes, boiled chickpeas, black salt, and roasted cumin.",
      "2. Blend mint, coriander, ginger, chilies with cold water; strain and mix in spices, lemon juice, and crispy boondi.",
      "3. Chill the spicy mint water in the refrigerator.",
      "4. Poke a hole in the center of each crispy puri with your thumb.",
      "5. Spoon a small portion of potato-chickpea stuffing inside.",
      "6. Add a dash of sweet tamarind chutney.",
      "7. Dip puri deep into chilled spicy pani and pop the whole puri into your mouth immediately!"
    ]
  },
  {
    id: 21,
    name: "Gulab Jamun",
    category: "Dessert",
    cuisine: "North Indian",
    prepTime: "20 mins",
    cookTime: "25 mins",
    servings: 4,
    difficulty: "Medium",
    dietary: "Vegetarian",
    calories: "380 kcal",
    tags: ["Sweet", "Syrupy", "Festival Classic"],
    ingredients: [
      "1 cup mawa / khoya (grated)",
      "3 tbsp all-purpose flour (maida)",
      "1/4 tsp cardamom powder",
      "Ghee or oil for slow deep frying",
      "For sugar syrup: 1.5 cups sugar, 1.5 cups water, rose water, saffron strands, crushed cardamom"
    ],
    process: [
      "1. Knead grated mawa and maida into a smooth, crack-free soft dough.",
      "2. Shape into small bite-sized smooth balls without any surface cracks.",
      "3. Prepare sugar syrup by boiling sugar and water with cardamom, rose water, and saffron for 5 minutes until sticky.",
      "4. Heat ghee/oil on low flame; gently fry jamuns slowly, rotating oil until evenly deep golden brown.",
      "5. Drain fried jamuns and transfer immediately into warm sugar syrup.",
      "6. Let them soak for at least 1-2 hours until soft, spongy, and doubled in size.",
      "7. Serve warm garnished with pistachio slivers."
    ]
  }
]

const myRecipeSlice = createSlice({
  name: "recipeSlice",
  initialState: recipes,
  reducers: {}
})

export default myRecipeSlice.reducer