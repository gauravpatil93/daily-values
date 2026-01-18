# AI Integration Guide

## Overview
Daily Values AI now uses [Groq](https://groq.com) for ultra-fast, accurate food analysis.

## Configuration
- **Provider**: Groq Cloud
- **Model**: `llama-3.1-8b-instant`
- **Temperature**: `0.1` (Low temp for deterministic JSON output)
- **Service File**: `server/services/ai_service.py`

## Prompt Engineering
The system prompt is designed to extracting structured JSON from natural language.
It handles:
- **Portion Estimation**: Defaults to standard servings if unspecified.
- **Nutrient Mapping**: Maps text to Calories, Macros, and Micros.
- **Multi-item Queries**: "Eggs and Toast" returns a single aggregated nutritional profile.

## Key Files
- `server/services/ai_service.py`: Main integration logic.
- `server/main.py`: API endpoint consumer.
- `client/src/components/InputBox.jsx`: Frontend Spotlight UI.

## Future Improvements
- **Context Awareness**: Pass user profile (Age/Gender) to AI for personalized advice.
- **Image Recognition**: Use Llama Vision models to analyze food photos.
