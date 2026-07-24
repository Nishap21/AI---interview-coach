import os
import json
from google import genai
from google.genai import types

def get_genai_client():
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY is not configured")
    return genai.Client(api_key=api_key)

async def generate_interview_questions(role: str, experience: str, difficulty: str, question_count: int):
    client = get_genai_client()
    prompt = f"""Generate {question_count} interview questions for a candidate applying for the role of '{role}' at the '{experience}' level with '{difficulty}' difficulty.
The questions must include a balanced mix of:
1. Technical Questions
2. HR & Behavioral Questions
3. Coding / Problem Solving Questions (with code starters if applicable)

Return a JSON array of objects with the following schema:
[
  {{
    "category": "Technical" | "HR" | "Coding",
    "question_text": "Detailed clear question string",
    "sample_answer": "Key points expected in a high quality candidate answer",
    "code_starter": "Starter code snippet if category is Coding, else empty string"
  }}
]
"""
    response = client.models.generate_content(
        model="gemini-3.6-flash",
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json"
        )
    )
    return json.loads(response.text)

async def evaluate_interview_answers(role: str, experience: str, difficulty: str, QandA_list: list):
    client = get_genai_client()
    prompt = f"""Evaluate the candidate's interview performance for role '{role}' ({experience} level, {difficulty} difficulty).
Questions and Candidate Answers:
{json.dumps(QandA_list, indent=2)}

Provide a comprehensive, encouraging, and detailed feedback assessment in valid JSON with this structure:
{{
  "overall_score": 85,
  "communication_score": 80,
  "technical_score": 90,
  "strengths": ["Strength 1", "Strength 2"],
  "weaknesses": ["Area for growth 1", "Area for growth 2"],
  "suggested_improvements": ["Actionable tip 1", "Actionable tip 2"],
  "question_evaluations": [
    {{
      "question_index": 1,
      "score": 85,
      "feedback": "Detailed feedback for question 1",
      "model_answer": "Ideal response breakdown"
    }}
  ],
  "recommended_resources": [
    {{
      "title": "Resource title",
      "type": "Documentation | Course | Book | Article",
      "url": "https://example.com"
    }}
  ]
}}
"""
    response = client.models.generate_content(
        model="gemini-3.6-flash",
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json"
        )
    )
    return json.loads(response.text)
