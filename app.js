import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged, signInWithCustomToken } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, onSnapshot, collection, query } from 'firebase/firestore';
import { ChefHat, Utensils, Sandwich, Soup, Loader2 } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

// This is the hardcoded data to simulate a large, pre-populated database.
// This data will be used to populate Firestore on the first run.
const allIngredientsData = [
  { name: 'Basmati Rice', type: 'Indian', brands: ['Laxmi', 'Tilda'], stores: ['Walmart', 'Indian Grocery Store'] },
  { name: 'Amul Paneer', type: 'Indian', brands: ['Amul'], stores: ['Indian Grocery Store', 'Walmart'] },
  { name: 'Chicken Breast', type: 'USA', brands: ['Tyson', 'Perdue'], stores: ['Walmart', 'Target', 'Costco'] },
  { name: 'Quinoa', type: 'USA', brands: ['Kirkland Signature', 'Ancient Harvest'], stores: ['Costco', 'Target'] },
  { name: 'Lentils', type: 'Indian', brands: ['Deep'], stores: ['Indian Grocery Store', 'Target'] },
  { name: 'Broccoli', type: 'USA', brands: ['Green Giant'], stores: ['Walmart', 'Target', 'Costco'] },
  { name: 'Yogurt', type: 'USA', brands: ['Chobani', 'Dannon'], stores: ['Walmart', 'Target'] },
  { name: 'Spinach', type: 'USA', brands: ['Dole'], stores: ['Walmart', 'Target', 'Costco'] },
  { name: 'Chickpeas', type: 'Indian', brands: ['Laxmi'], stores: ['Indian Grocery Store'] },
  { name: 'Tofu', type: 'USA', brands: ['House Foods'], stores: ['Walmart', 'Target'] },
  { name: 'Almonds', type: 'USA', brands: ['Blue Diamond'], stores: ['Costco', 'Walmart'] },
  { name: 'Deep frozen paratha', type: 'Indian', brands: ['Deep'], stores: ['Indian Grocery Store'] },
  { name: 'Milk', type: 'USA', brands: ['Horizon', 'Kirkland Signature'], stores: ['Walmart', 'Target', 'Costco'] },
  { name: 'Eggs', type: 'USA', brands: ['Eggland\'s Best'], stores: ['Walmart', 'Target', 'Costco'] },
  { name: 'Naan', type: 'Indian', brands: ['Stonefire'], stores: ['Walmart', 'Target', 'Costco'] },
];

const storeOptions = ['Walmart', 'Target', 'Costco', 'Indian Grocery Store'];
const indianBrandOptions = ['Amul', 'Deep', 'Laxmi', 'Tilda'];
const allCommonIngredients = [
  'Chicken Breast', 'Broccoli', 'Eggs', 'Lentils', 'Basmati Rice', 'Yogurt', 'Spinach', 'Quinoa', 'Tofu'
];

// Helper function to create a unique ID for ingredients
const createId = (ingredient) => `${ingredient.name.toLowerCase().replace(/\s/g, '-')}-${ingredient.brands.join('-').toLowerCase()}-${ingredient.stores.join('-').toLowerCase()}`;

// Loading spinner component
const LoadingSpinner = () => (
  <div className="flex flex-col items-center justify-center p-8">
    <Loader2 className="animate-spin h-12 w-12 text-blue-500" />
    <p className="mt-4 text-gray-600">Generating your personalized meal plan...</p>
  </div>
);

// Meal card component for a single meal
const MealCard = ({ title, meal, icon: Icon, dailyTotals }) => {
  const macros = meal?.estimatedMacros;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white p-4 rounded-xl shadow-lg border border-gray-100 flex flex-col h-full"
    >
      <div className="flex items-center text-blue-600 mb-2">
        <Icon className="h-6 w-6 mr-2" />
        <h3 className="capitalize font-bold text-lg">{title}: {meal?.mealName || 'N/A'}</h3>
      </div>
      <p className="text-sm text-gray-700 italic mb-3 flex-grow">{meal?.quickRecipe || '...'}</p>
      {macros && (
        <div className="text-xs text-gray-500 grid grid-cols-2 gap-2 mt-auto">
          <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-blue-400 mr-2"></div><span className="font-semibold">Calories:</span> {macros.calories} kcal</div>
          <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-green-400 mr-2"></div><span className="font-semibold">Protein:</span> {macros.protein}g</div>
          <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-yellow-400 mr-2"></div><span className="font-semibold">Carbs:</span> {macros.carbohydrates}g</div>
          <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-red-400 mr-2"></div><span className="font-semibold">Fats:</span> {macros.fats}g</div>
        </div>
      )}
      {dailyTotals && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <h4 className="font-bold text-sm text-gray-700">Daily Totals</h4>
          <div className="text-xs text-gray-500 grid grid-cols-2 gap-2 mt-1">
            <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-blue-400 mr-2"></div><span className="font-semibold">Calories:</span> {dailyTotals.calories} kcal</div>
            <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-green-400 mr-2"></div><span className="font-semibold">Protein:</span> {dailyTotals.protein}g</div>
            <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-yellow-400 mr-2"></div><span className="font-semibold">Carbs:</span> {dailyTotals.carbohydrates}g</div>
            <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-red-400 mr-2"></div><span className="font-semibold">Fats:</span> {dailyTotals.fats}g</div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

// Main application component
export default function App() {
  // Global Firebase variables
  const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
  const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;
  const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

  // --- State management ---
  const [loading, setLoading] = useState(false);
  const [firebaseReady, setFirebaseReady] = useState(false);
  const [userId, setUserId] = useState(null);
  const [mealPlan, setMealPlan] = useState(null);
  const [error, setError] = useState(null);

  // Form states
  const [calories, setCalories] = useState(2200);
  const [protein, setProtein] = useState(150);
  const [carbs, setCarbs] = useState(250);
  const [fats, setFats] = useState(60);

  const [lunchIngredients, setLunchIngredients] = useState([]);
  const [dinnerIngredients, setDinnerIngredients] = useState([]);
  const [dessertIngredients, setDessertIngredients] = useState([]);

  const [selectedStores, setSelectedStores] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [mealVariety, setMealVariety] = useState('different');

  // Firestore instance
  const [db, setDb] = useState(null);
  const [auth, setAuth] = useState(null);

  // --- Firebase and "Agentic" Data Setup ---
  useEffect(() => {
    // Initialize Firebase only once
    if (!firebaseReady) {
      try {
        const app = initializeApp(firebaseConfig);
        const authInstance = getAuth(app);
        const firestoreInstance = getFirestore(app);
        setAuth(authInstance);
        setDb(firestoreInstance);

        // Sign in using the provided token or anonymously
        onAuthStateChanged(authInstance, async (user) => {
          if (!user) {
            if (initialAuthToken) {
              await signInWithCustomToken(authInstance, initialAuthToken);
            } else {
              await signInAnonymously(authInstance);
            }
          }
          setUserId(authInstance.currentUser?.uid || crypto.randomUUID());
          setFirebaseReady(true);
        });
      } catch (e) {
        console.error("Firebase initialization failed:", e);
        setError("Failed to connect to Firebase. Please try again later.");
      }
    }
  }, [firebaseReady, firebaseConfig, initialAuthToken]);
  
  // Agentic data simulation logic
  useEffect(() => {
    if (!db || !userId) return;

    const simulateAgentFetch = async () => {
      console.log('Simulating agentic data check...');
      const userIngredientsRef = doc(db, 'artifacts', appId, 'users', userId, 'userData', 'ingredients');
      
      try {
        const docSnap = await getDoc(userIngredientsRef);

        if (!docSnap.exists()) {
          console.log("No existing ingredient data found. Populating from hardcoded list.");
          await setDoc(userIngredientsRef, {
            data: allIngredientsData,
            lastFetched: new Date().toISOString(),
            lastStores: selectedStores,
            lastBrands: selectedBrands,
          });
        } else {
          const data = docSnap.data();
          const lastFetchedDate = new Date(data.lastFetched);
          const thirtyDaysAgo = new Date();
          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
          
          if (lastFetchedDate < thirtyDaysAgo) {
            console.log("Agentic simulation: Data is older than 30 days. Refreshing data now.");
            // In a real app, this would trigger a new fetch
            await setDoc(userIngredientsRef, {
              ...data,
              lastFetched: new Date().toISOString(),
            });
          } else {
            console.log("Agentic simulation: Data is recent. No refresh needed.");
          }
          
          if (
            JSON.stringify(data.lastStores) !== JSON.stringify(selectedStores) ||
            JSON.stringify(data.lastBrands) !== JSON.stringify(selectedBrands)
          ) {
            console.log("Agentic simulation: Stores or brands have changed. Fetching new data for this combination.");
             await setDoc(userIngredientsRef, {
              ...data,
              lastStores: selectedStores,
              lastBrands: selectedBrands,
              lastFetched: new Date().toISOString(),
            });
          }
        }
      } catch (e) {
        console.error("Error with agentic simulation:", e);
      }
    };
    simulateAgentFetch();
  }, [db, userId, selectedStores, selectedBrands, appId]);

  // --- Gemini API call logic ---
  const generateMealPlan = async () => {
    setLoading(true);
    setError(null);
    setMealPlan(null);

    // Combine all user-provided ingredients
    const allUserIngredients = [...new Set([...lunchIngredients, ...dinnerIngredients, ...dessertIngredients])];

    // Construct the prompt for the Gemini API
    const prompt = `
      Generate a personalized 7-day high-protein, macro-balanced meal plan in JSON format.
      The output must be a single JSON object that strictly follows the provided schema.
      
      User Preferences:
      - Daily Calorie Goal: ${calories} kcal
      - Daily Protein Goal: ${protein}g
      - Daily Carb Goal: ${carbs}g
      - Daily Fat Goal: ${fats}g
      - Available Ingredients: ${allUserIngredients.join(', ')}
      - Preferred US Grocery Stores: ${selectedStores.join(', ')}
      - Preferred Indian Brands: ${selectedBrands.join(', ')}
      - Meal Variety: ${mealVariety === 'same' ? 'Use the same meals everyday' : 'Use different meals everyday'}
      
      The meal plan should consist of three meals per day (lunch, dinner, dessert).
      For each meal, provide:
      - 'mealName': A creative name for the dish.
      - 'quickRecipe': A simple, 3-4 sentence recipe.
      - 'estimatedMacros': An object with 'calories', 'protein', 'carbohydrates', and 'fats' (in grams). Ensure these numbers sum up to a reasonable daily total based on user goals.
      
      The entire output must be a single JSON object.
      
      JSON Schema:
      {
        "weeklyPlan": [
          {
            "day": "Monday",
            "meals": {
              "lunch": { "mealName": "", "quickRecipe": "", "estimatedMacros": { "calories": 0, "protein": 0, "carbohydrates": 0, "fats": 0 } },
              "dinner": { "mealName": "", "quickRecipe": "", "estimatedMacros": { "calories": 0, "protein": 0, "carbohydrates": 0, "fats": 0 } },
              "dessert": { "mealName": "", "quickRecipe": "", "estimatedMacros": { "calories": 0, "protein": 0, "carbohydrates": 0, "fats": 0 } }
            },
            "dailyTotals": { "calories": 0, "protein": 0, "carbohydrates": 0, "fats": 0 }
          },
          // ... similar structure for Tuesday to Sunday
        ]
      }
      
      The response must be valid JSON and nothing else.
    `;

    // The Gemini API call is wrapped in a try/catch for robust error handling.
    try {
        const payload = {
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: "application/json",
              responseSchema: {
                  type: "OBJECT",
                  properties: {
                      weeklyPlan: {
                          type: "ARRAY",
                          items: {
                              type: "OBJECT",
                              properties: {
                                  day: { type: "STRING" },
                                  meals: {
                                      type: "OBJECT",
                                      properties: {
                                          lunch: {
                                              type: "OBJECT",
                                              properties: {
                                                  mealName: { type: "STRING" },
                                                  quickRecipe: { type: "STRING" },
                                                  estimatedMacros: {
                                                      type: "OBJECT",
                                                      properties: {
                                                          calories: { type: "NUMBER" },
                                                          protein: { type: "NUMBER" },
                                                          carbohydrates: { type: "NUMBER" },
                                                          fats: { type: "NUMBER" }
                                                      }
                                                  }
                                              }
                                          },
                                          dinner: {
                                              type: "OBJECT",
                                              properties: {
                                                  mealName: { type: "STRING" },
                                                  quickRecipe: { type: "STRING" },
                                                  estimatedMacros: {
                                                      type: "OBJECT",
                                                      properties: {
                                                          calories: { type: "NUMBER" },
                                                          protein: { type: "NUMBER" },
                                                          carbohydrates: { type: "NUMBER" },
                                                          fats: { type: "NUMBER" }
                                                      }
                                                  }
                                              }
                                          },
                                          dessert: {
                                              type: "OBJECT",
                                              properties: {
                                                  mealName: { type: "STRING" },
                                                  quickRecipe: { type: "STRING" },
                                                  estimatedMacros: {
                                                      type: "OBJECT",
                                                      properties: {
                                                          calories: { type: "NUMBER" },
                                                          protein: { type: "NUMBER" },
                                                          carbohydrates: { type: "NUMBER" },
                                                          fats: { type: "NUMBER" }
                                                      }
                                                  }
                                              }
                                          }
                                      }
                                  },
                                  dailyTotals: {
                                      type: "OBJECT",
                                      properties: {
                                          calories: { type: "NUMBER" },
                                          protein: { type: "NUMBER" },
                                          carbohydrates: { type: "NUMBER" },
                                          fats: { type: "NUMBER" }
                                      }
                                  }
                              }
                          }
                      }
                  }
              }
            }
        };

        const apiKey = "";
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          throw new Error(`API call failed with status: ${response.status}`);
        }

        const result = await response.json();
        const jsonString = result.candidates[0].content.parts[0].text;
        const parsedPlan = JSON.parse(jsonString);
        setMealPlan(parsedPlan);
    } catch (e) {
      console.error("Failed to fetch meal plan:", e);
      setError("Failed to generate meal plan. Please check your inputs and try again.");
    } finally {
      setLoading(false);
    }
  };

  // Generic input component for ingredient lists with auto-suggestions
  const IngredientInput = ({ label, ingredients, setIngredients, placeholder }) => {
    const [inputValue, setInputValue] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [isFocused, setIsFocused] = useState(false);

    const filterIngredients = (value) => {
      const filtered = allIngredientsData.filter(
        (item) =>
          item.name.toLowerCase().includes(value.toLowerCase()) &&
          (selectedStores.length === 0 || item.stores.some((store) => selectedStores.includes(store))) &&
          (selectedBrands.length === 0 || item.brands.some((brand) => selectedBrands.includes(brand)))
      );
      setSuggestions(filtered);
    };

    const handleInputChange = (e) => {
      const value = e.target.value;
      setInputValue(value);
      filterIngredients(value);
    };

    const handleAddIngredient = (item) => {
      if (!ingredients.includes(item.name)) {
        setIngredients([...ingredients, item.name]);
      }
      setInputValue('');
      setSuggestions([]);
    };

    const handleRemoveIngredient = (name) => {
      setIngredients(ingredients.filter(ing => ing !== name));
    };

    const handleFocus = () => {
      setIsFocused(true);
      if (inputValue) {
        filterIngredients(inputValue);
      } else {
        setSuggestions(allIngredientsData.filter(
          (item) =>
            (selectedStores.length === 0 || item.stores.some((store) => selectedStores.includes(store))) &&
            (selectedBrands.length === 0 || item.brands.some((brand) => selectedBrands.includes(brand)))
        ));
      }
    };

    return (
      <div className="relative">
        <label className="block text-sm font-medium text-gray-700">{label}</label>
        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          placeholder={placeholder}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 transition duration-150"
        />
        {isFocused && suggestions.length > 0 && (
          <motion.ul
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute z-10 w-full bg-white border border-gray-200 rounded-md shadow-lg max-h-48 overflow-y-auto mt-1"
          >
            {suggestions.map((item, index) => (
              <li
                key={index}
                className="p-2 hover:bg-blue-100 cursor-pointer text-sm"
                onMouseDown={() => handleAddIngredient(item)}
              >
                {item.name} ({item.brands.join(', ')})
              </li>
            ))}
          </motion.ul>
        )}
        <div className="mt-2 flex flex-wrap gap-2">
          {ingredients.map((ing, index) => (
            <motion.span
              key={index}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-1 rounded-full flex items-center"
            >
              {ing}
              <button
                type="button"
                onClick={() => handleRemoveIngredient(ing)}
                className="ml-1 text-blue-500 hover:text-blue-700"
              >
                &times;
              </button>
            </motion.span>
          ))}
          <div className="flex flex-wrap gap-2">
            {allCommonIngredients.filter(ing => !ingredients.includes(ing)).map((ing, index) => (
              <motion.button
                key={index}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                type="button"
                onClick={() => handleAddIngredient({ name: ing })}
                className="bg-gray-200 text-gray-700 text-xs font-medium px-2.5 py-1 rounded-full hover:bg-gray-300 transition duration-150"
              >
                + {ing}
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // Main render function
  return (
    <div className="bg-gray-50 min-h-screen font-sans antialiased text-gray-900 p-4 sm:p-8">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');
        body { font-family: 'Inter', sans-serif; }
      `}</style>
      <div className="max-w-7xl mx-auto">
        <header className="text-center py-6">
          <h1 className="text-4xl font-extrabold text-blue-600 tracking-tight">
            Weekly AI Meal Planner
          </h1>
          <p className="mt-2 text-lg text-gray-600">
            Personalized meal plans using Gemini AI.
          </p>
          {userId && (
            <div className="mt-2 text-xs text-gray-400">
              User ID: {userId}
            </div>
          )}
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-1 bg-white p-6 sm:p-8 rounded-2xl shadow-xl border border-gray-100 h-full"
          >
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Your Preferences</h2>
            <form onSubmit={(e) => { e.preventDefault(); generateMealPlan(); }} className="space-y-6">
              
              {/* Macro Goals */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Calories (kcal)</label>
                  <input type="number" value={calories} onChange={(e) => setCalories(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Protein (g)</label>
                  <input type="number" value={protein} onChange={(e) => setProtein(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Carbs (g)</label>
                  <input type="number" value={carbs} onChange={(e) => setCarbs(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Fats (g)</label>
                  <input type="number" value={fats} onChange={(e) => setFats(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500" />
                </div>
              </div>
              
              {/* Store & Brand Preferences */}
              <div>
                <label className="block text-sm font-medium text-gray-700">Preferred Grocery Stores (US)</label>
                <select multiple value={selectedStores} onChange={(e) => setSelectedStores(Array.from(e.target.options).filter(opt => opt.selected).map(opt => opt.value))} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm h-32 focus:border-blue-500 focus:ring-blue-500">
                  {storeOptions.map(store => <option key={store} value={store}>{store}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Preferred Indian Food Brands</label>
                <select multiple value={selectedBrands} onChange={(e) => setSelectedBrands(Array.from(e.target.options).filter(opt => opt.selected).map(opt => opt.value))} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm h-24 focus:border-blue-500 focus:ring-blue-500">
                  {indianBrandOptions.map(brand => <option key={brand} value={brand}>{brand}</option>)}
                </select>
              </div>

              {/* Ingredient Inputs */}
              <IngredientInput label="Available Lunch Ingredients" ingredients={lunchIngredients} setIngredients={setLunchIngredients} placeholder="e.g., Chicken, Quinoa" />
              <IngredientInput label="Available Dinner Ingredients" ingredients={dinnerIngredients} setIngredients={setDinnerIngredients} placeholder="e.g., Lentils, Spinach" />
              <IngredientInput label="Available Dessert Ingredients" ingredients={dessertIngredients} setIngredients={setDessertIngredients} placeholder="e.g., Yogurt, Almonds" />

              {/* Meal Variety */}
              <div>
                <label className="block text-sm font-medium text-gray-700">Meal Variety</label>
                <select value={mealVariety} onChange={(e) => setMealVariety(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500">
                  <option value="different">Different stuff everyday</option>
                  <option value="same">Same stuff everyday</option>
                </select>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="submit"
                className="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl shadow-lg hover:bg-blue-700 transition duration-200 disabled:bg-blue-300"
                disabled={loading || !firebaseReady}
              >
                {loading ? 'Generating...' : 'Generate Meal Plan'}
              </motion.button>
              
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-4 bg-red-100 text-red-700 rounded-lg text-sm"
                >
                  {error}
                </motion.div>
              )}
            </form>
          </motion.div>

          {/* Meal Plan Display Section */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {loading && <LoadingSpinner key="loading" />}
              {mealPlan && (
                <motion.div
                  key="mealPlan"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <h2 className="text-3xl font-bold text-gray-800 mb-6">Your Weekly Plan</h2>
                  <div className="space-y-8">
                    {mealPlan.weeklyPlan.map(dayPlan => (
                      <div key={dayPlan.day} className="bg-gray-100 p-6 rounded-2xl shadow-inner border border-gray-200">
                        <h3 className="text-xl font-bold text-gray-800 mb-4">{dayPlan.day}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <MealCard title="Lunch" meal={dayPlan.meals.lunch} icon={Sandwich} />
                          <MealCard title="Dinner" meal={dayPlan.meals.dinner} icon={Utensils} />
                          <MealCard title="Dessert" meal={dayPlan.meals.dessert} icon={Soup} />
                        </div>
                        <MealCard title="Daily Totals" dailyTotals={dayPlan.dailyTotals} icon={ChefHat} />
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
