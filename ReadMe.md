__Weekly AI Meal Planner__

__Overview__
This is a React-based web application that uses the Google Gemini 2.0 Flash AI model to generate personalized weekly meal plans. Users can input dietary goals, available ingredients, and grocery store preferences to receive high-protein, macro-balanced meal suggestions with quick recipes and nutritional breakdowns.

__Features__
* Personalized Meal Plans: Generates a 7-day meal plan (lunch, dinner, dessert) tailored to user inputs.

* Macro Tracking: Allows users to set daily goals for calories, protein, carbohydrates, and fats.

* Ingredient Management: Includes a smart auto-suggestion feature for ingredients based on user-selected stores and brands.

* Store & Brand Preferences: Users can filter ingredient suggestions by preferred US grocery stores and popular Indian food brands.

* Meal Variety: Option to generate a plan with "Same stuff everyday" or "Different stuff everyday."

* Nutritional Breakdown: Each meal and daily total includes estimated calories and macros.

* Simulated Data Persistence: Integrates with Firebase Firestore to simulate an agentic data layer, pre-populating ingredients and mimicking data refreshes.

__Technologies Used__
* Frontend: React.js

* Styling: Tailwind CSS for a modern and responsive design.

* AI: Google Gemini 2.0 Flash API for meal plan generation.

* Database: Firebase Firestore for data persistence and a simulated agentic data approach.

* UI Icons & Animations: Lucide-react for icons and Framer Motion for smooth animations.

**How to Use**

* Set Nutritional Goals: Enter your desired daily calories, protein, carbohydrates, and fats in the respective input fields.

* Choose Meal Variety: Select whether you prefer "Same stuff everyday" or "Different stuff everyday."

*S elect Stores & Brands:
  Choose one or more grocery stores from the "Where do you usually buy groceries?" multi-select dropdown.
  Select any preferred Indian brands from the "Any preferred Indian brands?" multi-select dropdown.

* Enter Ingredients: Type ingredients you have available into the "Lunch Ingredients," "Dinner Ingredients," and "Dessert Ingredients" text areas. As you type, auto-suggestions (filtered by your store/brand selections) will appear. Click on a suggestion to add it. You can also use the "General Suggestions" buttons.

* Generate Plan: Click the "Generate Meal Plan" button. The AI will process your inputs and display a 7-day meal plan below.

**Future Expansion and Improvements**

This application provides a strong foundation and can be significantly expanded in a real-world production environment:

* Real-time Data Agents & APIs:

  * Actual Web Scraping/APIs: Develop backend services (e.g., Python Flask/Django, Node.js Express) that can safely and legally scrape data from major retailer websites (if allowed by their terms of service) or integrate with commercial food data  APIs (e.g., USDA FoodData Central, Spoonacular, Edamam) to get real-time inventory and precise nutritional information. These agents would then update the Firestore database.
  * Scheduled Data Refreshes: Implement server-side cron jobs or cloud functions to trigger these data fetching "agents" every 15 days (or as needed) to keep the ingredient database up-to-date with current prices, availability, and new products.
  *New Store/Brand Onboarding: When a user selects a new store or brand, the backend agent could be triggered to fetch relevant data for that specific entity and populate/update the Firestore.

* More Robust Database Schema:
  * Detailed Ingredient Data: Expand the Firestore documents for ingredients to include more granular data like:
  * Average price per unit.
  * Common serving sizes and their precise macro breakdowns.
    Allergens.
      * Dietary tags (e.g., gluten-free, vegan, organic).
  * Recipe Database: Create a separate collection for recipes, allowing the AI to pull from a curated set of recipes and dynamically adjust them based on available ingredients and macro goals.
  * User Profiles and Personalization:
    * Saved Preferences: Allow users to save their selected stores, brands, and macro goals for future use.
    * Meal Plan History: Store generated meal plans for users to review, reuse, or modify.
    * Favorite Ingredients/Meals: Let users mark favorite ingredients or meals for easier selection and preference weighting.
    * Enhanced Meal Plan Generation:
    * Dynamic Macro Distribution: Allow users to specify macro distribution per meal (e.g., 30% protein for lunch, 40% for dinner).
    * Dietary Restrictions/Preferences: Add options for vegetarian, vegan, gluten-free, dairy-free, nut allergies, etc., which the AI can factor into its suggestions.
