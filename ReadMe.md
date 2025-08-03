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