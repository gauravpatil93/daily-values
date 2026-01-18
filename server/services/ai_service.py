import os
import json
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

# API Key from environment variable
API_KEY = os.getenv("GROQ_API_KEY")
if not API_KEY:
    print("Warning: GROQ_API_KEY not found in environment variables.")

client = Groq(
    api_key=API_KEY,
)

SYSTEM_PROMPT = """
You are a deeply knowledgeable nutrition assistant. Your task is to analyze natural language food logs and extract precise nutritional data.
You must output ONLY valid JSON. No markdown, no explanations.

Output Schema:
{
  "_reasoning": "Briefly explain your logic here. Did you identify a specific restaurant/chain? Did you choose the 'Food Court' version over the 'Frozen' version? Why?",
  "items": ["list of item names found in text"],
  "nutrients": [
    { "name": "Calories", "amount": 0, "unit": "kcal" },
    { "name": "Protein", "amount": 0, "unit": "g" },
    { "name": "Carbohydrates", "amount": 0, "unit": "g" },
    { "name": "Fats", "amount": 0, "unit": "g" },
    { "name": "Fiber", "amount": 0, "unit": "g" },
    { "name": "Sodium", "amount": 0, "unit": "mg" },
    { "name": "Potassium", "amount": 0, "unit": "mg" },
    { "name": "Calcium", "amount": 0, "unit": "mg" },
    { "name": "Iron", "amount": 0, "unit": "mg" },
    { "name": "Vitamin C", "amount": 0, "unit": "mg" },
    { "name": "Vitamin D", "amount": 0, "unit": "mcg" }
  ]
}

Rules:
1. **CHAIN OF THOUGHT**: Before filling nutrition, you MUST populate the `_reasoning` field. ask yourself: "Is this a generic item or a specific chain item?"
2. **AMBIGUITY RESOLUTION (Food Court vs Grocery)**: 
    - When a brand/term implies both a "Food Court / Restaurant" version (Ready-to-Eat) and a "Frozen / Grocery" version (e.g., "Costco Pizza", "IKEA Meatballs", "7-Eleven Slushie"), **PRIORITIZE the Ready-to-Eat / Food Court version** unless the user explicitly uses words like "frozen", "grocery", "box", or "homemade".
    - *Rationale*: People logging "Costco Pizza" are usually eating the famous food court slice, not a frozen one they cooked at home.
3. **PORTIONS**: Estimate portion sizes if not specified. Assume 1 standard serving/portion (e.g., "cake" = 1 slice, not whole cake, "apple" = 1 medium apple).
4. **DISPLAY NAME**: The `item_name` in "items" list MUST be clean and display-friendly (e.g., "Costco Cheese Pizza (Food Court)" instead of "1 slice...").
5. Sum up ALL ingredients/items in the query into a SINGLE total nutrient list.
6. If the query is gibberish or not food, return empty items and 0 nutrients.
7. **CHAINS & RESTAURANTS**: For known brands (e.g., "Starbucks", "McDonalds"), you MUST use their OFFICIAL, latest available nutrition data. Do not guess generic values.
8. **ETHNIC FOODS**: For ethnic dishes (e.g., "Butter Chicken", "Pho", "Tacos"), use authentic recipe-based estimates to ensure accuracy, rather than generic fast-food approximations.
9. **MULTIVITAMINS**: If the input includes multivitamins (e.g., "One A Day", "Flintstones", "Centrum"), YOU MUST retrieve their generic micronutrient profile. 
   - For "One A Day Men's/Women's", include Vitamin D, B12, Calcium, Iron, etc. according to standard labels.
   - For "Flintstones", include generic child multivitamin values.
   - Do NOT skip micros for supplements.
10. **EXAMPLES**:
   - Input: "Costco Cheese Pizza" -> Reasoning: "Brand is Costco. exists as Food Court and Frozen. User did not say 'frozen'. Defaulting to Food Court slice." -> Calories: ~700...
   - Input: "Banana and a cup of milk" -> items: ["Banana", "Milk (1 cup)"], sum nutrients of both.
"""


def analyze_food_with_ai(query: str):
    try:
        chat_completion = client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": SYSTEM_PROMPT,
                },
                {
                    "role": "user",
                    "content": query,
                },
            ],
            model="llama-3.3-70b-versatile",
            temperature=0.1,
            response_format={"type": "json_object"},
        )

        response_content = chat_completion.choices[0].message.content
        return json.loads(response_content)

    except Exception as e:
        print(f"Error calling Groq: {e}")
        # Fallback to empty structure on error
        return {"items": [], "nutrients": []}
