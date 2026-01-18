from pydantic import BaseModel
from typing import List, Optional

class NutritionQuery(BaseModel):
    query: str
    age: Optional[int] = None

class Nutrient(BaseModel):
    name: str
    amount: float
    unit: str
    percent_daily_value: Optional[float] = None

class AnalysisResponse(BaseModel):
    items: List[str]
    nutrients: List[Nutrient]
