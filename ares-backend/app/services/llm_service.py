"""
LLM Service for resume analysis using OpenAI
"""
import os
import json
from typing import Dict, Any, Optional
from openai import OpenAI

class LLMService:
    """Service for interacting with OpenAI"""
    
    def __init__(self):
        # Hardcoded OpenAI API key for this project
        self.openai_api_key = "OPENAI API KEY HERE "
        self.openai_client = OpenAI(api_key=self.openai_api_key)
    
    def _get_system_prompt(self) -> str:
        """Get the system prompt for resume analysis"""
        return """You are an expert resume analyzer and career advisor. Your task is to analyze a job description and compare it with a master resume to provide:
1. A match score (0-100%) indicating how well the resume matches the job requirements
2. A list of missing keywords/skills that appear in the job description but not in the resume
3. A tailored version of the resume optimized for this specific job
4. Actionable suggestions for improving the resume

You must respond ONLY with valid JSON in the following format:
{
    "match_score": <number between 0 and 100>,
    "keyword_gaps": ["keyword1", "keyword2", ...],
    "tailored_resume": "<full tailored resume text>",
    "suggestions": ["suggestion1", "suggestion2", ...]
}

Be thorough, accurate, and provide actionable insights."""
    
    def _get_user_prompt(self, jd_text: str, master_cv: str) -> str:
        """Get the user prompt with JD and CV"""
        return f"""Job Description:
{jd_text}

Master Resume:
{master_cv}

Please analyze the resume against the job description and provide the analysis in the required JSON format."""
    
    async def analyze_with_openai(self, jd_text: str, master_cv: str) -> Dict[str, Any]:
        """Analyze resume using OpenAI"""
        try:
            response = self.openai_client.chat.completions.create(
                model="gpt-4o-mini",  # Using cheaper model, can be changed to gpt-4
                messages=[
                    {"role": "system", "content": self._get_system_prompt()},
                    {"role": "user", "content": self._get_user_prompt(jd_text, master_cv)}
                ],
                response_format={"type": "json_object"},
                temperature=0.7
            )
            
            result_text = response.choices[0].message.content
            return json.loads(result_text)
        except Exception as e:
            raise Exception(f"OpenAI API error: {str(e)}")
    
    async def analyze(self, jd_text: str, master_cv: str, provider: str = "openai", api_key: Optional[str] = None) -> Dict[str, Any]:
        """
        Main analyze method - always uses OpenAI
        
        Args:
            jd_text: Job description text
            master_cv: Master CV text
            provider: Ignored - always uses OpenAI
            api_key: Ignored - uses hardcoded key
            
        Returns:
            Dict with analysis results
        """
        # Always use OpenAI regardless of provider parameter
        return await self.analyze_with_openai(jd_text, master_cv)

# Singleton instance
llm_service = LLMService()

