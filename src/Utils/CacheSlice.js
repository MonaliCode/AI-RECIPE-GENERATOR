import { createSlice } from "@reduxjs/toolkit"

const loadFavorites = () => {
  try {
    const saved = localStorage.getItem("recipe_favorites")
    return saved ? JSON.parse(saved) : []
  } catch (e) {
    console.error("Failed to load favorites", e)
    return []
  }
}

const loadHistory = () => {
  try {
    const saved = localStorage.getItem("recipe_history")
    return saved ? JSON.parse(saved) : []
  } catch (e) {
    console.error("Failed to load history", e)
    return []
  }
}

const cacheSlice = createSlice({
  name: "cache",
  initialState: {
    items: loadHistory(),
    favorites: loadFavorites(),
  },
  reducers: {
    addRecipe: (state, action) => {
      const { query, aiResult } = action.payload
      const existingIndex = state.items.findIndex(
        (item) => item.query.toLowerCase() === query.toLowerCase()
      )
      const newItem = {
        query: query.trim(),
        aiResult,
        timestamp: Date.now()
      }
      if (existingIndex >= 0) {
        state.items[existingIndex] = newItem
      } else {
        state.items.unshift(newItem)
      }
      try {
        localStorage.setItem("recipe_history", JSON.stringify(state.items.slice(0, 30)))
      } catch (e) {
        console.error("LocalStorage save error", e)
      }
    },
    toggleFavorite: (state, action) => {
      const recipe = action.payload
      const id = recipe.id || recipe.name
      const exists = state.favorites.some((fav) => (fav.id || fav.name) === id)
      if (exists) {
        state.favorites = state.favorites.filter((fav) => (fav.id || fav.name) !== id)
      } else {
        state.favorites.unshift({ ...recipe, savedAt: Date.now() })
      }
      try {
        localStorage.setItem("recipe_favorites", JSON.stringify(state.favorites))
      } catch (e) {
        console.error("LocalStorage save error", e)
      }
    },
    removeFavorite: (state, action) => {
      const id = action.payload
      state.favorites = state.favorites.filter((fav) => (fav.id || fav.name) !== id)
      try {
        localStorage.setItem("recipe_favorites", JSON.stringify(state.favorites))
      } catch (e) {
        console.error("LocalStorage save error", e)
      }
    },
    clearHistory: (state) => {
      state.items = []
      try {
        localStorage.removeItem("recipe_history")
      } catch (err) {
        console.warn("Failed to clear localStorage history", err)
      }
    }
  }
})

export default cacheSlice.reducer
export const { addRecipe, toggleFavorite, removeFavorite, clearHistory } = cacheSlice.actions