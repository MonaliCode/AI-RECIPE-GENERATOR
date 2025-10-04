import React from 'react'
import { useSelector } from 'react-redux'
import Spinner from './Loader'

const Output = ({ selectedItem, aiRes, showBtn, setShowBtn }) => {
  const recipes = useSelector(store => store.recipe)
  const myRecipe = recipes[selectedItem - 1]

  return (
    <div className="relative flex-1 bg-white border border-[#FF4C4C] rounded-2xl shadow-md p-6 min-h-[40vh]">
      {/* Title */}
      <h2 className="text-xl font-semibold text-[#FF4C4C] mb-6 text-center uppercase">
        Your Recipe
      </h2>

      {myRecipe && (
          <div className="space-y-6">
            <h1 className="text-3xl font-semibold text-red-600 text-center uppercase">
              {myRecipe?.name}
            </h1>
          

          {/* Ingredients */}
          <div className="mt-6 shadow-xl p-6 border border-gray-200 rounded-2xl">
            <h3 className="text-lg font-semibold text-[#FF4C4C] mb-3">
              🛒 Ingredients
            </h3>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              {myRecipe?.ingredients.map((item, index) => (
                <li key={index}>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Steps */}
          <div className="mt-6 border border-gray-200 shadow-xl p-6 rounded-2xl">
            <h3 className="text-lg font-semibold text-[#FF4C4C] mb-3">
              👩‍🍳 Steps
            </h3>
            <ol className="space-y-3 text-gray-700 leading-relaxed">
              {myRecipe?.process.map((item, index) => (
                <li key={index}>
                  {item}
                </li>
              ))}
            </ol>
          </div>
          </div>
      )}

      {aiRes.id && (
          <div className="space-y-6">
            {/* Recipe Name */}
            <h1 className="text-3xl font-semibold text-red-600 text-center uppercase">
              {aiRes?.name}
            </h1>
          

          {/* Ingredients */}
          <div className="mt-6 shadow-xl p-6 border border-gray-200 rounded-2xl">
            <h3 className="text-lg font-semibold text-[#FF4C4C] mb-3">
              🛒 Ingredients
            </h3>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              {aiRes?.ingredients.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>

          {/* Steps */}
          <div className="mt-6 border border-gray-200 shadow-xl p-6 rounded-2xl">
            <h3 className="text-lg font-semibold text-[#FF4C4C] mb-3">
              👩‍🍳 Steps
            </h3>
            <ol className="space-y-3 text-gray-700 leading-relaxed">
              {aiRes?.process.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ol>
          </div>
          </div>
      )}

      {/* 🔄 Loader Overlay */}
      {!showBtn && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-sm rounded-2xl z-10">
          <Spinner />
        </div>
      )}
    </div>
  )
}

export default Output
