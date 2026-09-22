import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import confetti from 'canvas-confetti'
import Spinner from './Loader'
import { toggleFavorite } from '../Utils/CacheSlice'
import { 
  Clock, Users, Flame, Heart, Copy, Printer, Check, 
  ChefHat, Sparkles, Utensils, Award, CheckCircle2, RotateCcw, 
  Share2, Info, ArrowUpRight
} from 'lucide-react'

// Smart ingredient scaler
function formatAmount(val) {
  if (Math.abs(val - Math.round(val)) < 0.05) {
    return Math.round(val).toString()
  }
  const rounded = Math.round(val * 4) / 4
  const whole = Math.floor(rounded)
  const frac = rounded - whole
  if (frac === 0.25) return whole > 0 ? `${whole} 1/4` : '1/4'
  if (frac === 0.5) return whole > 0 ? `${whole} 1/2` : '1/2'
  if (frac === 0.75) return whole > 0 ? `${whole} 3/4` : '3/4'
  return val.toFixed(1).replace(/\.0$/, '')
}

function scaleIngredient(text, targetServings, baseServings = 4) {
  if (!text || targetServings === baseServings) return text
  const ratio = targetServings / baseServings
  return text.replace(/^(\d+\/\d+|\d+(?:\.\d+)?)/, (match) => {
    if (match.includes('/')) {
      const [num, den] = match.split('/').map(Number)
      if (den !== 0) {
        return formatAmount((num / den) * ratio)
      }
    }
    const val = parseFloat(match) * ratio
    return formatAmount(val)
  })
}

const Output = ({ activeRecipe, setActiveRecipe, isLoading }) => {
  const dispatch = useDispatch()
  const favorites = useSelector(store => store.cache?.favorites || [])
  const curatedRecipes = useSelector(store => store.recipe)

  const [servings, setServings] = useState(4)
  const [checkedIngredients, setCheckedIngredients] = useState({})
  const [completedSteps, setCompletedSteps] = useState({})
  const [isCopied, setIsCopied] = useState(false)

  // Determine if active recipe is favorited
  const isFavorited = Boolean(
    activeRecipe && favorites.some(fav => (fav.id || fav.name) === (activeRecipe.id || activeRecipe.name))
  )

  // Toggle favorite
  const handleToggleFavorite = () => {
    if (!activeRecipe) return
    dispatch(toggleFavorite(activeRecipe))
    if (!isFavorited) {
      toast.success(`Saved "${activeRecipe.name}" to favorites!`, { icon: "❤️" })
    } else {
      toast("Removed from favorites", { icon: "💔" })
    }
  }

  // Copy formatted recipe
  const handleCopyRecipe = async () => {
    if (!activeRecipe) return
    const textToCopy = `🍳 ${activeRecipe.name.toUpperCase()}
Category: ${activeRecipe.category || 'General'} | Cuisine: ${activeRecipe.cuisine || 'Classic'}
Prep: ${activeRecipe.prepTime || '15m'} | Cook: ${activeRecipe.cookTime || '25m'} | Servings: ${servings}
${activeRecipe.calories ? `Calories: ${activeRecipe.calories}` : ''}

🛒 INGREDIENTS (${servings} Servings):
${(activeRecipe.ingredients || [])
  .map(ing => `• ${scaleIngredient(ing, servings, activeRecipe.servings || 4)}`)
  .join('\n')}

👩‍🍳 INSTRUCTIONS:
${(activeRecipe.process || []).join('\n')}

Generated with SavorAI Recipe App`

    try {
      await navigator.clipboard.writeText(textToCopy)
      setIsCopied(true)
      toast.success("Recipe copied to clipboard!", { icon: "📋" })
      setTimeout(() => setIsCopied(false), 2500)
    } catch (err) {
      console.error("Failed to copy recipe", err)
      toast.error("Failed to copy recipe")
    }
  }

  // Print recipe
  const handlePrint = () => {
    window.print()
  }

  // Toggle ingredient checkbox
  const toggleIngredient = (idx) => {
    setCheckedIngredients(prev => ({
      ...prev,
      [idx]: !prev[idx]
    }))
  }

  // Toggle step completion with confetti on full finish
  const toggleStep = (idx) => {
    const nextState = {
      ...completedSteps,
      [idx]: !completedSteps[idx]
    }
    setCompletedSteps(nextState)

    const totalSteps = activeRecipe?.process?.length || 0
    const completedCount = Object.values(nextState).filter(Boolean).length

    if (totalSteps > 0 && completedCount === totalSteps) {
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        })
      } catch (confettiErr) {
        console.debug("Confetti effect unavailable", confettiErr)
      }
      toast.success("Bon Appétit! You completed all cooking steps! 🏆", {
        duration: 5000,
        icon: "🎉"
      })
    }
  }

  const resetCookingProgress = () => {
    setCheckedIngredients({})
    setCompletedSteps({})
    toast("Cooking checklist reset", { icon: "🔄" })
  }

  // Progress metrics
  const totalIngredients = activeRecipe?.ingredients?.length || 0
  const checkedIngredientsCount = Object.values(checkedIngredients).filter(Boolean).length
  const totalSteps = activeRecipe?.process?.length || 0
  const completedStepsCount = Object.values(completedSteps).filter(Boolean).length
  const cookingProgressPercent = totalSteps > 0 ? Math.round((completedStepsCount / totalSteps) * 100) : 0

  return (
    <div className="relative w-full bg-white rounded-3xl border border-amber-100 shadow-xl shadow-amber-900/5 min-h-[580px] flex flex-col p-6 sm:p-8 transition-all">
      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 z-40 bg-white/85 backdrop-blur-md rounded-3xl flex items-center justify-center p-6">
          <Spinner message="Crafting your personalized recipe..." />
        </div>
      )}

      {/* When no recipe is active -> Empty State */}
      {!activeRecipe && !isLoading && (
        <div className="my-auto flex flex-col items-center justify-center text-center py-10 px-4">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-amber-500/20 via-orange-500/20 to-red-500/20 flex items-center justify-center mb-6 border border-amber-200 shadow-inner">
            <ChefHat className="w-10 h-10 text-orange-600" />
          </div>

          <h3 className="text-2xl font-bold text-slate-800 tracking-tight mb-2">
            Ready to Cook Something Delicious?
          </h3>
          <p className="text-slate-500 text-sm max-w-md mx-auto mb-8">
            Type any dish into the AI generator on the left, or pick one of the signature chef classics below to get instant recipes, scalable ingredients, and step-by-step guidance!
          </p>

          {/* Quick starter cards */}
          <div className="w-full max-w-lg grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
            {curatedRecipes.slice(0, 4).map((r) => (
              <div
                key={r.id}
                onClick={() => {
                  setActiveRecipe(r)
                  toast.success(`Selected ${r.name}!`, { icon: "👨‍🍳" })
                }}
                className="p-4 rounded-2xl bg-amber-50/50 hover:bg-amber-100/60 border border-amber-200/80 cursor-pointer transition-all hover:shadow-md group flex items-start justify-between"
              >
                <div>
                  <h4 className="font-semibold text-slate-800 text-sm group-hover:text-orange-600 transition-colors">
                    {r.name}
                  </h4>
                  <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-amber-500" />
                      {r.cookTime}
                    </span>
                    <span>•</span>
                    <span className="text-emerald-600 font-medium">
                      {r.dietary}
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-orange-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>
            ))}
          </div>

          {/* Cooking tip trivia */}
          <div className="mt-8 flex items-center gap-2 px-4 py-2 rounded-full bg-slate-50 border border-slate-200 text-xs text-slate-600">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Pro tip: Adjust servings dynamically once a recipe is loaded!</span>
          </div>
        </div>
      )}

      {/* When recipe is active -> Recipe Detail View */}
      {activeRecipe && (
        <div className="recipe-card-print space-y-7">
          {/* Top Bar: Badges & Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 no-print">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-800 flex items-center gap-1">
                <Utensils className="w-3 h-3 text-orange-600" />
                {activeRecipe.category || "Main Dish"}
              </span>

              {activeRecipe.cuisine && (
                <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800">
                  {activeRecipe.cuisine}
                </span>
              )}

              <span className={`px-3 py-1 rounded-full ${
                activeRecipe.dietary === "Vegan" 
                  ? "bg-emerald-100 text-emerald-800" 
                  : activeRecipe.dietary === "Non-Vegetarian"
                  ? "bg-rose-100 text-rose-800"
                  : "bg-green-100 text-green-800"
              }`}>
                {activeRecipe.dietary || "Vegetarian"}
              </span>

              {activeRecipe.difficulty && (
                <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700">
                  {activeRecipe.difficulty}
                </span>
              )}
            </div>

            {/* Action buttons: Favorite, Copy, Print */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleToggleFavorite}
                title={isFavorited ? "Remove from Favorites" : "Save to Favorites"}
                className={`p-2.5 rounded-2xl border transition-all cursor-pointer ${
                  isFavorited
                    ? "bg-red-50 border-red-200 text-red-600 hover:bg-red-100"
                    : "bg-white border-slate-200 text-slate-500 hover:text-red-500 hover:bg-red-50/50"
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavorited ? "fill-red-500 text-red-500" : ""}`} />
              </button>

              <button
                onClick={handleCopyRecipe}
                title="Copy Recipe"
                className="p-2.5 rounded-2xl border border-slate-200 bg-white text-slate-600 hover:text-orange-600 hover:bg-orange-50/50 transition-all cursor-pointer"
              >
                {isCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>

              <button
                onClick={handlePrint}
                title="Print Recipe"
                className="p-2.5 rounded-2xl border border-slate-200 bg-white text-slate-600 hover:text-orange-600 hover:bg-orange-50/50 transition-all cursor-pointer"
              >
                <Printer className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Hero Header */}
          <div className="text-center sm:text-left space-y-3">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
              {activeRecipe.name}
            </h1>

            {activeRecipe.tags && activeRecipe.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 justify-center sm:justify-start">
                {activeRecipe.tags.map((tag, i) => (
                  <span key={i} className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-md">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Quick Metrics & Servings Adjuster */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-amber-50/60 p-4 rounded-2xl border border-amber-100">
            {/* Prep Time */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white shadow-sm flex items-center justify-center text-orange-500">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <span className="block text-[11px] font-semibold text-slate-400 uppercase">Prep Time</span>
                <span className="font-bold text-slate-800 text-sm">{activeRecipe.prepTime || "15 mins"}</span>
              </div>
            </div>

            {/* Cook Time */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white shadow-sm flex items-center justify-center text-red-500">
                <Flame className="w-4 h-4" />
              </div>
              <div>
                <span className="block text-[11px] font-semibold text-slate-400 uppercase">Cook Time</span>
                <span className="font-bold text-slate-800 text-sm">{activeRecipe.cookTime || "25 mins"}</span>
              </div>
            </div>

            {/* Calories */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white shadow-sm flex items-center justify-center text-amber-500">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <span className="block text-[11px] font-semibold text-slate-400 uppercase">Est. Calories</span>
                <span className="font-bold text-slate-800 text-sm">{activeRecipe.calories || "420 kcal"}</span>
              </div>
            </div>

            {/* Servings Scaler */}
            <div className="flex items-center gap-3 no-print">
              <div className="w-9 h-9 rounded-xl bg-white shadow-sm flex items-center justify-center text-orange-500">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <span className="block text-[11px] font-semibold text-slate-400 uppercase">Servings</span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <button
                    type="button"
                    onClick={() => setServings(s => Math.max(1, s - 1))}
                    className="w-5 h-5 rounded-full bg-white border border-slate-300 hover:bg-orange-50 text-slate-700 text-xs font-bold flex items-center justify-center cursor-pointer active:scale-95"
                  >
                    -
                  </button>
                  <span className="font-bold text-slate-900 text-xs w-4 text-center">{servings}</span>
                  <button
                    type="button"
                    onClick={() => setServings(s => Math.min(16, s + 1))}
                    className="w-5 h-5 rounded-full bg-white border border-slate-300 hover:bg-orange-50 text-slate-700 text-xs font-bold flex items-center justify-center cursor-pointer active:scale-95"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Ingredients Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                  🛒 Ingredients
                </h2>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                  {checkedIngredientsCount}/{totalIngredients} ready
                </span>
              </div>

              {checkedIngredientsCount > 0 && (
                <button
                  onClick={() => setCheckedIngredients({})}
                  className="text-xs font-medium text-orange-600 hover:text-orange-700 no-print cursor-pointer"
                >
                  Uncheck all
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeRecipe.ingredients?.map((item, index) => {
                const scaledText = scaleIngredient(item, servings, activeRecipe.servings || 4)
                const isChecked = Boolean(checkedIngredients[index])

                return (
                  <label
                    key={index}
                    onClick={() => toggleIngredient(index)}
                    className={`flex items-start gap-3 p-3 rounded-2xl border transition-all cursor-pointer ${
                      isChecked
                        ? "bg-slate-50/80 border-slate-200 text-slate-400 line-through"
                        : "bg-white border-amber-100/90 text-slate-700 hover:border-orange-300 hover:shadow-sm"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {}} // handled by parent label click
                      className="mt-1 w-4 h-4 rounded text-orange-500 focus:ring-orange-400 border-slate-300 cursor-pointer accent-orange-500"
                    />
                    <span className="text-xs sm:text-sm font-medium leading-relaxed select-none">
                      {scaledText}
                    </span>
                  </label>
                )
              })}
            </div>
          </div>

          {/* Cooking Steps Section */}
          <div className="space-y-4 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                  👩‍🍳 Step-by-Step Instructions
                </h2>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-orange-100 text-orange-800">
                  {completedStepsCount}/{totalSteps} steps
                </span>
              </div>

              {completedStepsCount > 0 && (
                <button
                  onClick={resetCookingProgress}
                  className="flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-orange-600 no-print cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset Progress</span>
                </button>
              )}
            </div>

            {/* Live Progress Bar */}
            <div className="no-print space-y-1">
              <div className="flex justify-between text-xs text-slate-500 font-medium">
                <span>Cooking Progress</span>
                <span>{cookingProgressPercent}%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-orange-500 to-emerald-500 rounded-full transition-all duration-300"
                  style={{ width: `${cookingProgressPercent}%` }}
                />
              </div>
            </div>

            {/* Process Steps */}
            <div className="space-y-3 pt-2">
              {activeRecipe.process?.map((step, index) => {
                const isStepDone = Boolean(completedSteps[index])
                // Clean step text if it already starts with a number like "1. "
                const stepText = step.replace(/^\d+\.\s*/, "")

                return (
                  <div
                    key={index}
                    onClick={() => toggleStep(index)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                      isStepDone
                        ? "bg-emerald-50/40 border-emerald-200"
                        : "bg-white border-amber-100/90 hover:border-orange-300 hover:shadow-sm"
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`w-7 h-7 shrink-0 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                          isStepDone
                            ? "bg-emerald-500 text-white"
                            : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {isStepDone ? <Check className="w-4 h-4" /> : index + 1}
                      </div>

                      <div className="flex-1">
                        <p
                          className={`text-xs sm:text-sm leading-relaxed transition-all ${
                            isStepDone ? "text-slate-400 line-through" : "text-slate-800 font-normal"
                          }`}
                        >
                          {stepText}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Recipe Completion Banner */}
          {completedStepsCount === totalSteps && totalSteps > 0 && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white flex items-center justify-between shadow-lg shadow-emerald-500/20 animate-fadeIn">
              <div className="flex items-center gap-3">
                <Award className="w-7 h-7 text-yellow-300" />
                <div>
                  <h4 className="font-bold text-sm sm:text-base">Bon Appétit! Dish Completed!</h4>
                  <p className="text-xs text-emerald-100">You mastered this recipe. Time to savor every bite!</p>
                </div>
              </div>
              <button
                onClick={() => {
                  try {
                    confetti({ particleCount: 75, spread: 60 })
                  } catch (confettiErr) {
                    console.debug("Confetti effect unavailable", confettiErr)
                  }
                }}
                className="px-3 py-1.5 bg-white text-emerald-800 text-xs font-bold rounded-xl shadow hover:bg-emerald-50 transition cursor-pointer"
              >
                Celebrate 🎉
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default Output

