# Thymely

Helps students in Waterloo cook cheaply. Set up a profile with your diet, allergies and kitchen equipment, get recipes that fit, and tap an ingredient to see the best prices nearby. You can also compare any item across stores, or pick a store on the map to see all its prices. Directions open in Google Maps, and the app never asks for your location.

**Prices are real, but from Toronto.** They come from [Project Hammer](https://jacobfilipp.com/hammer/) by Jacob Filipp, used with his permission. They are online pickup prices at Toronto stores, so a Waterloo store may charge something else.

## Run it

Download the project and open `index.html` in a browser. There is nothing to install.

## Files

| File | What it does |
|---|---|
| `index.html` | The page itself |
| `style.css` | Colours, fonts and layout |
| `prices.js` | Stores, items and prices (made by `tools/prices`, not by hand) |
| `needs.js` | Diets and allergies people can pick |
| `config.js` | Where an optional Google Maps key goes |
| `recipes.js` | Our starter recipes and what each ingredient contains |
| `wikibooks.js` | Recipes adapted from the Wikibooks Cookbook (separate licence, see below) |
| `wikibooks-more.js` | About 520 more Wikibooks recipes, sorted by a script (same separate licence) |
| `app.js` | Search, filters, ranking, the store map and price lists |
| `friends.js` | Friends tab: photos, likes, comments and tags. Shows made-up friends until the server is set up |
| `cloud.js` | Real friends: sign-in, invites and the shared feed |
| `server/` | Database, privacy rules, tests and setup steps (`SETUP.md`) |
| `vendor/supabase.js` | Supabase's own code for talking to the database (MIT licence) |
| `home.js` | The home page: shortcuts and what is coming up today |
| `profile.js` | Profile setup, saved only on the device |
| `rewards.js` | Savings total and badges |
| `kitchen.js` | Matching recipes to your kitchen, and the recipe cleaner |
| `plan.js` | Meal prep: the week plan, dragging, leftovers and the shopping list |
| `nutrition.js` | Calories, protein and more for foods, recipes and food groups (made by `tools/nutrition`) |
| `dishes.js` | Drawings of finished dishes, and which recipe gets which |
| `budget.js` | Weekly grocery budget above the shopping list |
| `cook.js` | Cook mode: one step at a time, with timers |
| `suggest.js` | Suggestions box on every page |
| `send.js` | "Send to a friend" on recipe pages |
| `goals.js` | Goals tab: food log, targets and the starting-point calculator |
| `page.js` | Tabs, clicks and starting the app |

## Tabs

Five tabs along the bottom, some with smaller tabs at the top. Profile is the button at the top right. To move a page, change `GROUPS` in `page.js`.

## Where prices come from

`tools/prices` turns Project Hammer's download into `prices.js`. It covers Walmart, T&T, Sobeys and No Frills. There is no data for FreshCo, Food Basics or Zehrs, so the app shows them on the map with "no prices yet".

To refresh, run `bash tools/prices/refresh.sh .` from this folder. It downloads the latest data (about 580 MB) only if there is something new, builds a new `prices.js` and checks it against the current one. If it ends in READY, copy the new file in. It needs Python 3 and Node.

`rules.py` holds the words that decide which product belongs to which food. A script does the matching, so a wrong product can slip in. Pack sizes marked "About" are worked out from the unit price because the listing had none. Diet tags appear only when the product name says so.

**Using the data:** Project Hammer's author told us (December 2026) that we may use, copy and re-share the data, with a mention of Project Hammer and a link to the site. If this ever becomes a commercial project, he asked that we do not mention Project Hammer. Remove the credit in the app and this README first, and tell him.

## How it ranks deals

By default the best deal is the lowest unit price (per 100 g, per 100 ml, per egg or per piece), so a small pack does not win just because its shelf price is low. You can switch to shelf price.

If you choose a dietary need or allergy, products known to contain something you avoid are hidden. Products whose listing confirms your need come first, and everything else is marked "not verified".

## Privacy

Your profile, meal plan, badges and saved recipes stay in your browser. There are no accounts, and nothing is sent to us. You can erase everything from You, then Profile.

## Meal prep

Drag recipes into days and meals, or tap one and then tap a slot. Tap a planned meal to eat it as leftovers later. The app allows leftovers up to 4 days after cooking, based on [Health Canada's advice](https://www.canada.ca/en/health-canada/services/general-food-safety-tips/food-safety-tips-leftovers.html). The plan counts one person per meal and is saved only in your browser.

## Goals

Track calories, protein, carbs, fat, fibre, sodium, iron, calcium and saturated fat against your own targets. The food log and goals stay in the browser. Height and weight typed into the calculator are never saved.

- **Food numbers:** USDA FoodData Central (public domain), through a [CC0 copy](https://huggingface.co/datasets/omid5/usda-fdc-foods-cleaned). That copy mixes kilojoules and calories, so our script picks the unit that agrees with each food's protein, carbs and fat.
- **Recipe numbers:** rough estimates added up from the ingredients. Only recipes with clear amounts and servings have one.
- **Calculator:** the Mifflin-St Jeor equation, for adults 19 to 80. Protein for training follows the [International Society of Sports Nutrition](https://pmc.ncbi.nlm.nih.gov/articles/PMC5477153) range of 1.4 to 2.0 g per kg. It never suggests under 1,500 calories, and nobody can set a goal under 1,200.

## Savings and badges

Savings are what you paid compared with the average unit price at the stores listed. They are saved only in your browser. There are no accounts.

## Recipes

The 18 recipes in `recipes.js` are written by our team. The 30 in `wikibooks.js` are adapted from the [Wikibooks Cookbook](https://en.wikibooks.org/wiki/Cookbook) by its contributors. We shortened them and sorted them into ingredients, steps and equipment with AI help. Each recipe links to its original and says what else we changed.

The recipes in `wikibooks-more.js` keep the Wikibooks wording. A script matched each ingredient to a food, worked out equipment, meal, time and allergens, and added Celsius temperatures. The app shows a Health Canada temperature note on the ones with meat, fish or eggs. Nobody has checked these one by one yet.

**Licence for `wikibooks.js` and `wikibooks-more.js`:** [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). You can reuse and change those recipes if you credit Wikibooks, say what you changed, and share your version under the same licence. This applies to those two files only.

What each ingredient contains is our own careful guess, not a label. Always check the package.

The recipe cleaner takes text you paste and keeps only the ingredients and steps. Recipes you save this way stay in your browser and are never shared.

## Disclaimer

This app is not responsible for what you buy. It is your responsibility to make sure an item meets your own dietary restrictions. Prices, stock and ingredients can change. This is a student project and is not affiliated with any store.

## Credits

Thymely was thought up by **Katherine Lau** and **Simona Grignano**, students at the University of Waterloo.

