import React, { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Toaster } from 'react-hot-toast'
import toast from 'react-hot-toast'
import Form from './Components/Form'
import Output from './Components/Output'
import { removeFavorite, clearHistory } from './Utils/CacheSlice'
import { 
  ChefHat, Sparkles, Heart, History, Key, 
  Trash2, X, Check, ExternalLink, RefreshCw
} from 'lucide-react'

const App = () => {
  const [activeRecipe, setActiveRecipe] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [showFavoritesModal, setShowFavoritesModal] = useState(false)
  const [showHistoryModal, setShowHistoryModal] = useState(false)
  const [showKeyModal, setShowKeyModal] = useState(false)

  // API Key management
  const [customKey, setCustomKey] = useState(() => localStorage.getItem("gemini_api_key") || "")
  const [isTestingKey, setIsTestingKey] = useState(false)
  const [testResult, setTestResult] = useState(null)

  const favorites = useSelector(store => store.cache?.favorites || [])
  const historyItems = useSelector(store => store.cache?.items || [])
  const curatedRecipes = useSelector(store => store.recipe || [])
  const dispatch = useDispatch()

  // On first load, set a featured signature recipe (e.g. Paneer Butter Masala)
  useEffect(() => {
    if (!activeRecipe && curatedRecipes.length > 0) {
      setActiveRecipe(curatedRecipes[1]) // Paneer Butter Masala
    }
  }, [curatedRecipes, activeRecipe])

  // Test API Key validity directly with Google Gemini endpoint
  const handleTestKey = async () => {
    const keyToTest = customKey.trim() || import.meta.env.VITE_API_KEY?.trim() || ""
    if (!keyToTest) {
      toast.error("No API key to test!")
      return
    }
    setIsTestingKey(true)
    setTestResult(null)

    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${keyToTest}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: "ping" }] }] })
      })
      const data = await res.json()
      if (data.error) {
        if (data.error.code === 429 || data.error.status === "RESOURCE_EXHAUSTED") {
          setTestResult({ status: "quota", message: "Google API Quota limit reached on this key (HTTP 429). The app will automatically use the built-in Chef Generator fallback." })
        } else {
          setTestResult({ status: "error", message: data.error.message || "Invalid API key" })
        }
      } else {
        setTestResult({ status: "success", message: "Key verified! Connected to Google Gemini successfully." })
        toast.success("Gemini API key is active and operational!", { icon: "✨" })
      }
    } catch (err) {
      setTestResult({ status: "error", message: err.message || "Failed to reach Google Gemini" })
    } finally {
      setIsTestingKey(false)
    }
  }

  const handleSaveKey = () => {
    if (customKey.trim()) {
      localStorage.setItem("gemini_api_key", customKey.trim())
      toast.success("API key saved!", { icon: "🔑" })
    } else {
      localStorage.removeItem("gemini_api_key")
      toast("Reset to default project key", { icon: "🔄" })
    }
    setShowKeyModal(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFFDF9] via-[#FAF6EE] to-[#F5EFEB] text-slate-800 flex flex-col font-sans selection:bg-orange-500 selection:text-white">
      {/* Toast Notifications */}
      <Toaster 
        position="top-right" 
        toastOptions={{
          style: {
            borderRadius: '16px',
            background: '#1e293b',
            color: '#fff',
            fontSize: '13px',
            fontWeight: 500
          }
        }}
      />

      {/* Modern Navigation Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-amber-100/80 shadow-xs no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          {/* Logo & Brand Identity */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveRecipe(curatedRecipes[0])}>
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center shadow-md shadow-orange-500/20">
              <ChefHat className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black tracking-tight text-slate-900 bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
                  SavorAI
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-orange-100 text-orange-700">
                  Smart Chef
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium hidden sm:block">
                AI Recipe Generator & Cooking Companion
              </p>
            </div>
          </div>

          {/* Quick Action Navigation Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* API Key / Settings */}
            <button
              onClick={() => {
                setShowKeyModal(true)
                setTestResult(null)
              }}
              title="Gemini API Key Settings"
              className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white border border-slate-200 hover:border-orange-300 hover:bg-orange-50/50 text-slate-700 text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-xs"
            >
              <Key className="w-4 h-4 text-orange-500" />
              <span className="hidden md:inline">API Key</span>
            </button>

            {/* Favorites Pill */}
            <button
              onClick={() => setShowFavoritesModal(true)}
              className="flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-2xl bg-white border border-slate-200 hover:border-red-200 hover:bg-red-50/50 text-slate-700 text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-xs"
            >
              <Heart className={`w-4 h-4 ${favorites.length > 0 ? "fill-red-500 text-red-500" : "text-slate-400"}`} />
              <span className="hidden sm:inline">Favorites</span>
              {favorites.length > 0 && (
                <span className="w-5 h-5 rounded-full bg-red-100 text-red-600 text-[11px] font-bold flex items-center justify-center">
                  {favorites.length}
                </span>
              )}
            </button>

            {/* History Pill */}
            <button
              onClick={() => setShowHistoryModal(true)}
              className="flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-2xl bg-white border border-slate-200 hover:border-amber-200 hover:bg-amber-50/50 text-slate-700 text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-xs"
            >
              <History className="w-4 h-4 text-amber-500" />
              <span className="hidden sm:inline">History</span>
              {historyItems.length > 0 && (
                <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold flex items-center justify-center">
                  {historyItems.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Sub-banner */}
      <section className="bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-transparent py-4 border-b border-amber-100/50 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
            <Sparkles className="w-4 h-4 text-orange-500" />
            <span>Craving anything from home style comfort food to exotic delicacies? Let AI craft it!</span>
          </div>
          <div className="text-xs font-semibold text-slate-500 flex items-center gap-3">
            <span>✨ 21 Signature Curated Dishes</span>
            <span>•</span>
            <span>⚡ Instant Ingredient Scaling</span>
          </div>
        </div>
      </section>

      {/* Main Responsive Grid Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Generator & Presets */}
          <div className="lg:col-span-5 w-full no-print">
            <Form 
              activeRecipe={activeRecipe}
              setActiveRecipe={setActiveRecipe}
              isLoading={isLoading}
              setIsLoading={setIsLoading}
            />
          </div>

          {/* Right Column: Recipe Viewer & Cooking Companion */}
          <div className="lg:col-span-7 w-full">
            <Output 
              activeRecipe={activeRecipe}
              setActiveRecipe={setActiveRecipe}
              isLoading={isLoading}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-amber-100/80 bg-white py-6 text-center text-xs text-slate-400 no-print">
        <p>
          Crafted with 🧡 for passionate food lovers • Powered by Google Gemini
        </p>
      </footer>

      {/* Favorites Modal / Drawer */}
      {showFavoritesModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[85vh] shadow-2xl flex flex-col overflow-hidden border border-slate-100">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-red-500 fill-red-500" />
                <h3 className="font-bold text-slate-900 text-lg">Favorite Recipes</h3>
                <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-bold">
                  {favorites.length}
                </span>
              </div>
              <button
                onClick={() => setShowFavoritesModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 overflow-y-auto space-y-2.5 flex-1 divide-y divide-slate-100">
              {favorites.length === 0 ? (
                <div className="py-12 text-center text-slate-400 space-y-2">
                  <Heart className="w-12 h-12 text-slate-200 mx-auto" />
                  <p className="font-medium text-sm">No favorites saved yet.</p>
                  <p className="text-xs text-slate-400">Click the heart icon on any recipe to save it here!</p>
                </div>
              ) : (
                favorites.map((fav) => (
                  <div
                    key={fav.id || fav.name}
                    className="pt-2.5 pb-2 flex items-center justify-between group"
                  >
                    <div 
                      onClick={() => {
                        setActiveRecipe(fav)
                        setShowFavoritesModal(false)
                      }}
                      className="cursor-pointer flex-1"
                    >
                      <h4 className="font-semibold text-slate-800 text-sm group-hover:text-orange-600 transition-colors">
                        {fav.name}
                      </h4>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500">
                        <span>{fav.category || "Main Course"}</span>
                        <span>•</span>
                        <span>{fav.cookTime || "25 mins"}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setActiveRecipe(fav)
                          setShowFavoritesModal(false)
                        }}
                        className="px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-600 text-xs font-semibold rounded-xl cursor-pointer"
                      >
                        Open
                      </button>
                      <button
                        onClick={() => dispatch(removeFavorite(fav.id || fav.name))}
                        title="Remove from favorites"
                        className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[85vh] shadow-2xl flex flex-col overflow-hidden border border-slate-100">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-slate-900 text-lg">Recently Generated Dishes</h3>
                <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold">
                  {historyItems.length}
                </span>
              </div>
              <button
                onClick={() => setShowHistoryModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 overflow-y-auto space-y-2.5 flex-1 divide-y divide-slate-100">
              {historyItems.length === 0 ? (
                <div className="py-12 text-center text-slate-400 space-y-2">
                  <History className="w-12 h-12 text-slate-200 mx-auto" />
                  <p className="font-medium text-sm">No recipe generation history yet.</p>
                  <p className="text-xs text-slate-400">Recipes you generate will appear here automatically.</p>
                </div>
              ) : (
                <>
                  <div className="flex justify-end pb-1">
                    <button
                      onClick={() => dispatch(clearHistory())}
                      className="text-xs text-slate-400 hover:text-red-500 font-medium cursor-pointer"
                    >
                      Clear all history
                    </button>
                  </div>
                  {historyItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="pt-2.5 pb-2 flex items-center justify-between group"
                    >
                      <div 
                        onClick={() => {
                          if (item.aiResult) {
                            setActiveRecipe(item.aiResult)
                            setShowHistoryModal(false)
                          }
                        }}
                        className="cursor-pointer flex-1"
                      >
                        <h4 className="font-semibold text-slate-800 text-sm group-hover:text-orange-600 transition-colors">
                          {item.query}
                        </h4>
                        <span className="text-[11px] text-slate-400">
                          {item.timestamp ? new Date(item.timestamp).toLocaleDateString() : 'Recent'}
                        </span>
                      </div>

                      <button
                        onClick={() => {
                          if (item.aiResult) {
                            setActiveRecipe(item.aiResult)
                            setShowHistoryModal(false)
                          }
                        }}
                        className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold rounded-xl cursor-pointer"
                      >
                        Load
                      </button>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* API Key Settings Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl flex flex-col overflow-hidden border border-slate-100">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Key className="w-5 h-5 text-orange-500" />
                <h3 className="font-bold text-slate-900 text-lg">Google Gemini API Key</h3>
              </div>
              <button
                onClick={() => setShowKeyModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 space-y-4 text-sm">
              <p className="text-xs text-slate-500 leading-relaxed">
                By default, SavorAI uses the configured API key in <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-700">.env</code>. You can also paste your personal Google AI Studio key below. Keys are stored locally in your browser.
              </p>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                  Gemini API Key
                </label>
                <input
                  type="password"
                  value={customKey}
                  onChange={(e) => setCustomKey(e.target.value)}
                  placeholder="Paste AIzaSy... or leave blank for .env default"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
              </div>

              {/* Status and Test feedback */}
              {testResult && (
                <div className={`p-3 rounded-xl text-xs leading-relaxed ${
                  testResult.status === "success"
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : testResult.status === "quota"
                    ? "bg-amber-50 text-amber-800 border border-amber-200"
                    : "bg-rose-50 text-rose-800 border border-rose-200"
                }`}>
                  <p className="font-semibold">{testResult.message}</p>
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  onClick={handleTestKey}
                  disabled={isTestingKey}
                  className="flex-1 py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isTestingKey ? "animate-spin" : ""}`} />
                  <span>{isTestingKey ? "Testing..." : "Test Connection"}</span>
                </button>

                <button
                  onClick={handleSaveKey}
                  className="flex-1 py-2.5 px-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-sm shadow-orange-500/20"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save Key</span>
                </button>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span>Need a free Gemini key?</span>
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="text-orange-600 hover:text-orange-700 font-medium flex items-center gap-1"
                >
                  <span>Google AI Studio</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App