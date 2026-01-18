from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from models import NutritionQuery, AnalysisResponse
from services.ai_service import analyze_food_with_ai

app = FastAPI(title="Daily Values API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {"message": "Daily Values API is running (Groq Enabled)"}


@app.post(
    "/analyze"
)  # response_model=AnalysisResponse (Generic dict for now to be flexible with AI output)
async def analyze_food(query: NutritionQuery):
    print(f"Received query: {query.query}")
    try:
        result = analyze_food_with_ai(query.query)
        return result
    except Exception as e:
        print(f"Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
