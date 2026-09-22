import React, { useState, useEffect } from "react";
import { Sparkles, UtensilsCrossed, ChefHat, Flame } from "lucide-react";

const cookingPhrases = [
  "Simmering spices & aromatic herbs...",
  "Consulting the AI master chef...",
  "Balancing secret seasonings & textures...",
  "Perfecting cooking temperature and steps...",
  "Garnishing with culinary love...",
  "Plating your dish to perfection..."
];

const Spinner = ({ message = "Crafting your personalized recipe..." }) => {
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % cookingPhrases.length);
    }, 2400);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto">
      {/* Animated Icon Container */}
      <div className="relative mb-6">
        <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-amber-500 via-orange-500 to-rose-500 flex items-center justify-center shadow-lg shadow-orange-500/30 animate-pulse">
          <ChefHat className="w-12 h-12 text-white animate-bounce" />
        </div>
        <div className="absolute -top-2 -right-2 bg-yellow-400 text-amber-900 rounded-full p-1.5 shadow">
          <Sparkles className="w-4 h-4 animate-spin" style={{ animationDuration: '3s' }} />
        </div>
        <div className="absolute -bottom-1 -left-1 bg-red-500 text-white rounded-full p-1.5 shadow">
          <Flame className="w-4 h-4 animate-pulse" />
        </div>
      </div>

      {/* Primary Message */}
      <h3 className="text-xl font-bold text-slate-800 tracking-tight mb-2">
        {message}
      </h3>

      {/* Rotating Subtext */}
      <div className="h-6 flex items-center justify-center">
        <p className="text-sm font-medium text-orange-600 animate-fadeIn">
          {cookingPhrases[phraseIndex]}
        </p>
      </div>

      {/* Progress Bar Indicator */}
      <div className="w-48 h-1.5 bg-orange-100 rounded-full mt-5 overflow-hidden">
        <div className="h-full bg-gradient-to-r from-orange-400 to-red-500 rounded-full animate-indeterminate" 
             style={{
               width: '60%',
               animation: 'shimmer 1.8s infinite ease-in-out'
             }} 
        />
      </div>
    </div>
  );
};

export default Spinner;