from openai import OpenAI
from .config import settings

client = OpenAI(api_key=settings.openai_api_key)

PROMPT_TEMPLATE = (
"""
You are an SEO expert. Given the page data below, provide 6–10 high-impact, practical SEO improvements.
Focus on:
- title, meta description, headings
- canonical/robots
- content quality & intent alignment
- internal linking & schema.org suggestions (name types)
- page performance & CWV pointers (generic, non-code where possible)
- share 3 sample improved titles and 1 meta description
Return a concise, scannable Markdown list.

PAGE DATA (JSON):
{page_json}
"""
)

def build_prompt(page_json: str) -> str:
    return PROMPT_TEMPLATE.format(page_json=page_json)

def get_seo_feedback(page_json: str) -> str:
    if not settings.openai_api_key:
        return "⚠️ OPENAI_API_KEY not set; skipping AI feedback."
    prompt = build_prompt(page_json)
    resp = client.chat.completions.create(
        model=settings.ai_model,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.4,
    )
    return resp.choices[0].message.content.strip()