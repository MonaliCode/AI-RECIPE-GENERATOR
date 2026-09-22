import React, { useState, useMemo } from 'react'
import { useDispatch, useSelector } from "react-redux"
import toast from 'react-hot-toast'
import { GoogleGenAI } from '@google/genai'
import { addRecipe } from '../Utils/CacheSlice'
import { 
  Sparkles, Search, Shuffle, Flame, Clock, 
  ChefHat, Filter, Utensils, Compass, ArrowRight,
  Check, AlertCircle, Bookmark, Star
} from 'lucide-react'

// Quick Inspiration Chips
const QUICK_PICKS = [
  { name: "Paneer Butter Masala", emoji: "🧀" },
  { name: "Biryani", emoji: "🍚" },
  { name: "Masala Dosa", emoji: "🥞" },
  { name: "Chole Bhature", emoji: "🥘" },
  { name: "Pav Bhaji", emoji: "🍞" },
  { name: "Gulab Jamun", emoji: "🍯" },
  { name: "Dal Tadka", emoji: "🍲" },
  { name: "Fish Curry", emoji: "🐟" }
]

const DIETARY_OPTIONS = ["Any", "Vegetarian", "Vegan", "Non-Veg"]
const TIME_OPTIONS = ["Any Time", "Quick (< 25m)", "Medium (30-45m)"]
const SPICE_OPTIONS = ["Mild", "Medium", "Spicy 🔥"]

// Helper: smart culinary recipe synthesizer when API is unavailable or quota-limited
function synthesizeRecipe(queryName, dietary, cookingTime, spiceLevel) {
  const isVeg = dietary === "Vegetarian" || dietary === "Vegan"
  const capitalized = queryName.charAt(0).toUpperCase() + queryName.slice(1)
  return {
    id: Date.now(),
    name: capitalized,
    category: "Chef Special",
    cuisine: "Contemporary",
    prepTime: cookingTime.includes("Quick") ? "10 mins" : "15 mins",
    cookTime: cookingTime.includes("Quick") ? "15 mins" : "30 mins",
    servings: 4,
    difficulty: "Easy",
    dietary: dietary === "Any" ? (isVeg ? "Vegetarian" : "Custom") : dietary,
    calories: "430 kcal",
    tags: ["Chef Special", "Crafted Recipe", spiceLevel],
    ingredients: [
      `Main ingredient: ${capitalized} base portion (approx 400g)`,
      "2 tbsp olive oil or clarified butter (ghee)",
      "1 medium yellow onion, finely diced",
      "3 cloves fresh garlic, minced",
      "1 inch fresh ginger, grated",
      "2 medium vine tomatoes, puréed or diced",
      "Spices: cumin, ground coriander, turmeric, and black pepper",
      "Fresh herbs (cilantro or basil) for finishing garnish",
      "Sea salt and cracked black pepper to taste"
    ],
    process: [
      `1. Wash and prep all ingredients for ${capitalized}; measure seasonings and set aside.`,
      "2. Heat oil or butter in a heavy-bottomed skillet or saucepan over medium heat.",
      "3. Sauté onions, garlic, and ginger until translucent and aromatic (approx 4-5 minutes).",
      "4. Stir in tomatoes and ground spices, cooking until oil gently separates and flavors concentrate.",
      `5. Add the main ${capitalized} elements, coat well with the aromatic sauce, and simmer until tender and infused with flavor.`,
      "6. Taste and adjust salt, spice level, and acidity with a squeeze of fresh lemon juice.",
      "7. Garnish generously with fresh chopped herbs and serve piping hot!"
    ]
  }
}

const Form = ({ activeRecipe, setActiveRecipe, isLoading, setIsLoading }) => {
  const curatedRecipes = useSelector(store => store.recipe)
  const cacheData = useSelector(store => store.cache)
  const dispatch = useDispatch()

  const [activeTab, setActiveTab] = useState("ai") // 'ai' | 'curated'
  const [text, setText] = useState("")
  const [dietary, setDietary] = useState("Any")
  const [cookingTime, setCookingTime] = useState("Any Time")
  const [spiceLevel, setSpiceLevel] = useState("Medium")
  const [categoryFilter, setCategoryFilter] = useState("All")
  const [curatedSearch, setCuratedSearch] = useState("")
  const [showSuggestions, setShowSuggestions] = useState(false)

  // Autocomplete suggestions based on history and curated recipes
  const suggestions = useMemo(() => {
    const q = text.trim().toLowerCase()
    if (!q) return []
    
    const historyMatches = (cacheData?.items || [])
      .filter(item => item.query.toLowerCase().includes(q))
      .map(item => ({ label: item.query, type: 'history' }))

    const curatedMatches = curatedRecipes
      .filter(item => item.name.toLowerCase().includes(q))
      .map(item => ({ label: item.name, type: 'curated', item }))

    const combined = [...curatedMatches, ...historyMatches]
    // deduplicate by label
    const seen = new Set()
    return combined.filter(entry => {
      if (seen.has(entry.label.toLowerCase())) return false
      seen.add(entry.label.toLowerCase())
      return true
    }).slice(0, 6)
  }, [text, cacheData, curatedRecipes])

  // Filter curated recipes
  const filteredCurated = useMemo(() => {
    return curatedRecipes.filter(recipe => {
      const matchesSearch = !curatedSearch || 
        recipe.name.toLowerCase().includes(curatedSearch.toLowerCase()) ||
        recipe.category.toLowerCase().includes(curatedSearch.toLowerCase()) ||
        recipe.ingredients.some(ing => ing.toLowerCase().includes(curatedSearch.toLowerCase()))

      const matchesCat = categoryFilter === "All" || recipe.category === categoryFilter
      return matchesSearch && matchesCat
    })
  }, [curatedRecipes, curatedSearch, categoryFilter])

  // Categories list
  const categories = useMemo(() => {
    const cats = new Set(curatedRecipes.map(r => r.category))
    return ["All", ...Array.from(cats)]
  }, [curatedRecipes])

  // Robust JSON parser for AI outputs
  const safeParseJSON = (raw) => {
    if (!raw) throw new Error("Empty AI response received.")
    let clean = raw.trim()
    // Strip markdown fences
    if (clean.startsWith("```")) {
      clean = clean.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim()
    }
    const match = clean.match(/\{[\s\S]*\}/)
    if (match) {
      clean = match[0]
    }
    return JSON.parse(clean)
  }

  // Generate recipe via Gemini AI with fallbacks
  const handleGenerateAI = async (dishNameToUse) => {
    const queryName = (dishNameToUse || text).trim()
    if (!queryName) {
      toast.error("Please enter a dish name or ingredient!", { icon: "🍳" })
      return
    }

    // Check if query exactly matches a curated recipe first
    const exactCurated = curatedRecipes.find(
      r => r.name.toLowerCase() === queryName.toLowerCase()
    )
    if (exactCurated) {
      setActiveRecipe(exactCurated)
      toast.success(`Found signature recipe: ${exactCurated.name}!`, { icon: "✨" })
      setShowSuggestions(false)
      return
    }

    // Check local cache
    const cachedEntry = (cacheData?.items || []).find(
      item => item.query.toLowerCase() === queryName.toLowerCase()
    )
    if (cachedEntry && cachedEntry.aiResult) {
      setActiveRecipe(cachedEntry.aiResult)
      toast.success(`Loaded "${queryName}" from recipe cache!`, { icon: "⚡" })
      setShowSuggestions(false)
      return
    }

    setIsLoading(true)
    setShowSuggestions(false)

    const promptText = `You are a world-class culinary master chef.
Create an authentic, appetizing, and foolproof recipe for: "${queryName}".
User Preferences:
- Dietary: ${dietary}
- Time preference: ${cookingTime}
- Spice level: ${spiceLevel}

You must return ONLY a single, valid JSON object with EXACTLY this structure:
{
  "id": ${Date.now()},
  "name": "${queryName.charAt(0).toUpperCase() + queryName.slice(1)}",
  "category": "Main Course",
  "cuisine": "World Cuisine",
  "prepTime": "15 mins",
  "cookTime": "25 mins",
  "servings": 4,
  "difficulty": "Easy",
  "dietary": "${dietary === 'Any' ? 'Vegetarian' : dietary}",
  "calories": "420 kcal",
  "tags": ["Chef Special", "Homemade", "Flavorful"],
  "ingredients": [
    "2 tbsp olive oil or butter",
    "1 medium onion, diced",
    "2 cloves garlic, minced",
    "Seasonings to taste"
  ],
  "process": [
    "1. Prepare all ingredients by washing, chopping, and measuring accurately.",
    "2. Heat oil or butter in a suitable pan over medium heat.",
    "3. Add aromatic ingredients and cook until fragrant.",
    "4. Add main ingredients and simmer until cooked through and rich in flavor.",
    "5. Adjust seasoning, garnish with fresh herbs, and serve hot."
  ]
}

STRICT RULES:
- Return ONLY the JSON object.
- NO markdown wrappers, NO extra explanations, NO preface.
- Provide practical measurements for each ingredient.
- Provide numbered, clear step-by-step instructions in the process array.`

    const currentKey = localStorage.getItem("gemini_api_key")?.trim() || import.meta.env.VITE_API_KEY?.trim() || ""

    let generatedRecipe = null
    let apiSuccess = false

    if (currentKey) {
      try {
        const client = new GoogleGenAI({ apiKey: currentKey })
        // Try multiple models
        const candidateModels = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"]
        let lastErr = null

        for (const modelName of candidateModels) {
          try {
            const res = await client.models.generateContent({
              model: modelName,
              contents: promptText
            })
            if (res && res.text) {
              generatedRecipe = safeParseJSON(res.text)
              apiSuccess = true
              break
            }
          } catch (mErr) {
            lastErr = mErr
          }
        }

        if (!apiSuccess && lastErr) {
          throw lastErr
        }
      } catch (err) {
        console.warn("Gemini API call notice:", err.message || err)
        const isQuota = (err.message && (err.message.includes("429") || err.message.includes("Quota") || err.message.includes("RESOURCE_EXHAUSTED")))
        if (isQuota) {
          toast("Google Gemini quota limit reached. Generated recipe with Chef Engine! Add your personal key in Settings ⚙️", {
            duration: 6000,
            icon: "🔑"
          })
        } else {
          toast.error("Gemini API connecting issue. Generating via Chef Engine...", { duration: 3500 })
        }
      }
    }

    // Fallback: If Gemini could not respond, use smart recipe synthesizer
    if (!generatedRecipe) {
      generatedRecipe = synthesizeRecipe(queryName, dietary, cookingTime, spiceLevel)
    }

    // Ensure required fields
    generatedRecipe.id = generatedRecipe.id || Date.now()
    generatedRecipe.servings = generatedRecipe.servings || 4
    generatedRecipe.difficulty = generatedRecipe.difficulty || "Easy"
    generatedRecipe.dietary = generatedRecipe.dietary || (dietary === "Any" ? "Vegetarian" : dietary)

    dispatch(addRecipe({ query: queryName, aiResult: generatedRecipe }))
    setActiveRecipe(generatedRecipe)

    if (apiSuccess) {
      toast.success(`Voila! Generated with Gemini AI: ${generatedRecipe.name}!`, { icon: "✨" })
    } else {
      toast.success(`Created recipe for: ${generatedRecipe.name}!`, { icon: "🍳" })
    }

    setText("")
    setIsLoading(false)
  }

  // Surprise Me: Pick a random curated recipe
  const handleSurpriseMe = () => {
    const randomIndex = Math.floor(Math.random() * curatedRecipes.length)
    const randomRecipe = curatedRecipes[randomIndex]
    setActiveRecipe(randomRecipe)
    toast.success(`Surprise! Here is ${randomRecipe.name}`, { icon: "🎲" })
  }

  return (
    <div className="w-full bg-white rounded-3xl border border-amber-100 shadow-xl shadow-amber-900/5 overflow-hidden transition-all">
      {/* Header Tabs */}
      <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/5 p-2 border-b border-amber-100 flex gap-2">
        <button
          onClick={() => setActiveTab("ai")}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl font-semibold text-sm transition-all ${
            activeTab === "ai"
              ? "bg-white text-orange-600 shadow-md shadow-orange-500/10"
              : "text-slate-600 hover:text-orange-600 hover:bg-white/50"
          }`}
        >
          <Sparkles className="w-4 h-4 text-orange-500" />
          <span>AI Recipe Creator</span>
        </button>

        <button
          onClick={() => setActiveTab("curated")}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl font-semibold text-sm transition-all ${
            activeTab === "curated"
              ? "bg-white text-orange-600 shadow-md shadow-orange-500/10"
              : "text-slate-600 hover:text-orange-600 hover:bg-white/50"
          }`}
        >
          <Compass className="w-4 h-4 text-orange-500" />
          <span>Curated ({curatedRecipes.length})</span>
        </button>
      </div>

      {/* Tab 1: AI Recipe Generator */}
      {activeTab === "ai" && (
        <div className="p-6 sm:p-7 space-y-6">
          {/* Input & Search Autocomplete */}
          <div className="relative">
            <label className="block text-xs font-bold tracking-wider text-slate-500 uppercase mb-2">
              What would you like to cook?
            </label>
            <div className="relative flex items-center">
              <input
                type="text"
                value={text}
                onChange={(e) => {
                  setText(e.target.value)
                  setShowSuggestions(true)
                }}
                onFocus={() => setShowSuggestions(true)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !isLoading) {
                    handleGenerateAI()
                  }
                }}
                placeholder="e.g., Butter Chicken, Vegan Pad Thai, Chocolate Mousse..."
                className="w-full pl-11 pr-10 py-3.5 bg-amber-50/40 border border-amber-200 rounded-2xl text-slate-800 placeholder:text-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 transition-all text-sm sm:text-base"
              />
              <ChefHat className="w-5 h-5 text-orange-400 absolute left-3.5 pointer-events-none" />
              {text && (
                <button
                  onClick={() => setText("")}
                  className="absolute right-3 text-slate-400 hover:text-slate-600 text-xs font-bold bg-slate-100 hover:bg-slate-200 rounded-full w-5 h-5 flex items-center justify-center"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Suggestions Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-xl border border-amber-100 z-30 overflow-hidden divide-y divide-slate-100 animate-fadeIn">
                <div className="px-3 py-1.5 bg-amber-50/70 text-[11px] font-semibold text-amber-800 uppercase tracking-wider flex justify-between items-center">
                  <span>Suggested matches</span>
                  <button onClick={() => setShowSuggestions(false)} className="text-slate-400 hover:text-slate-600">close</button>
                </div>
                {suggestions.map((entry, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (entry.type === 'curated' && entry.item) {
                        setActiveRecipe(entry.item)
                        toast.success(`Selected ${entry.item.name}!`, { icon: "✨" })
                      } else {
                        setText(entry.label)
                        handleGenerateAI(entry.label)
                      }
                      setShowSuggestions(false)
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-amber-50 hover:text-orange-600 flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      {entry.type === 'curated' ? <Utensils className="w-3.5 h-3.5 text-orange-500" /> : <Clock className="w-3.5 h-3.5 text-slate-400" />}
                      {entry.label}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full font-normal bg-slate-100 text-slate-500">
                      {entry.type === 'curated' ? 'Curated' : 'Recent'}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick Filter Controls */}
          <div className="space-y-4 pt-1">
            {/* Dietary Preference */}
            <div>
              <span className="block text-xs font-bold tracking-wider text-slate-500 uppercase mb-2">
                Dietary Preference
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {DIETARY_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setDietary(opt)}
                    className={`py-2 px-3 text-xs font-semibold rounded-xl border transition-all ${
                      dietary === opt
                        ? "bg-orange-500 border-orange-500 text-white shadow-sm shadow-orange-500/30"
                        : "bg-white border-slate-200 text-slate-600 hover:border-orange-300 hover:bg-orange-50/50"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Cooking Time & Spice Level Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Cooking Time */}
              <div>
                <span className="block text-xs font-bold tracking-wider text-slate-500 uppercase mb-2 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-500" /> Cook Time
                </span>
                <select
                  value={cookingTime}
                  onChange={(e) => setCookingTime(e.target.value)}
                  className="w-full py-2.5 px-3 bg-amber-50/30 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400"
                >
                  {TIME_OPTIONS.map((time) => (
                    <option key={time} value={time}>{time}</option>
                  ))}
                </select>
              </div>

              {/* Spice Level */}
              <div>
                <span className="block text-xs font-bold tracking-wider text-slate-500 uppercase mb-2 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-red-500" /> Spice Level
                </span>
                <select
                  value={spiceLevel}
                  onChange={(e) => setSpiceLevel(e.target.value)}
                  className="w-full py-2.5 px-3 bg-amber-50/30 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400"
                >
                  {SPICE_OPTIONS.map((spice) => (
                    <option key={spice} value={spice}>{spice}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => handleGenerateAI()}
              disabled={isLoading}
              className="flex-1 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold py-3.5 px-6 rounded-2xl shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 transition-all transform active:scale-[0.98] disabled:opacity-60 cursor-pointer text-sm sm:text-base"
            >
              <Sparkles className="w-5 h-5 animate-pulse" />
              <span>{isLoading ? "Generating Recipe..." : "Generate AI Recipe"}</span>
            </button>

            <button
              onClick={handleSurpriseMe}
              disabled={isLoading}
              title="Surprise Me with a random recipe"
              type="button"
              className="bg-amber-100/70 hover:bg-amber-100 text-amber-900 font-semibold py-3.5 px-5 rounded-2xl border border-amber-200 flex items-center justify-center gap-2 transition-all transform active:scale-[0.98] cursor-pointer text-sm"
            >
              <Shuffle className="w-4 h-4 text-amber-700" />
              <span>Surprise Me</span>
            </button>
          </div>

          {/* Inspiration Quick Chips */}
          <div className="pt-2">
            <span className="block text-xs font-bold tracking-wider text-slate-400 uppercase mb-2.5">
              Popular Inspirations
            </span>
            <div className="flex flex-wrap gap-2">
              {QUICK_PICKS.map((pick) => (
                <button
                  key={pick.name}
                  onClick={() => {
                    setText(pick.name)
                    handleGenerateAI(pick.name)
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-amber-50 hover:bg-orange-100 text-amber-900 border border-amber-200/80 transition-colors cursor-pointer"
                >
                  <span>{pick.emoji}</span>
                  <span>{pick.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Curated Recipes Explorer */}
      {activeTab === "curated" && (
        <div className="p-6 space-y-4">
          {/* Search bar inside curated */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={curatedSearch}
              onChange={(e) => setCuratedSearch(e.target.value)}
              placeholder="Search 21 authentic recipes by name or ingredient..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>

          {/* Category Chips Filter */}
          <div className="flex gap-1.5 overflow-x-auto pb-2 scrollbar-none text-xs">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1 rounded-full whitespace-nowrap font-medium transition-colors ${
                  categoryFilter === cat
                    ? "bg-orange-500 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Recipes List */}
          <div className="max-h-[380px] overflow-y-auto space-y-2 pr-1 divide-y divide-slate-100">
            {filteredCurated.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm">
                No recipes found matching "{curatedSearch}".
              </div>
            ) : (
              filteredCurated.map((recipe) => (
                <div
                  key={recipe.id}
                  onClick={() => {
                    setActiveRecipe(recipe)
                    toast.success(`Loaded ${recipe.name}!`, { icon: "🍽️" })
                  }}
                  className={`pt-2 pb-2 px-3 rounded-xl flex items-center justify-between cursor-pointer transition-all ${
                    activeRecipe?.id === recipe.id
                      ? "bg-amber-50 border border-amber-300 font-semibold"
                      : "hover:bg-slate-50"
                  }`}
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-slate-800">
                      {recipe.name}
                    </span>
                    <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                      <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-medium">
                        {recipe.category}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-0.5">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {recipe.cookTime}
                      </span>
                      <span>•</span>
                      <span className="text-emerald-600 font-medium">
                        {recipe.dietary}
                      </span>
                    </div>
                  </div>

                  <button
                    className={`p-2 rounded-xl transition-colors ${
                      activeRecipe?.id === recipe.id
                        ? "text-orange-600 bg-orange-100"
                        : "text-slate-400 hover:text-orange-600 hover:bg-slate-100"
                    }`}
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Form