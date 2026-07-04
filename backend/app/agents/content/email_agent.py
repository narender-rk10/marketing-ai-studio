import logging
from typing import Dict, Any, List
from app.agents.base import BaseV4Agent
from app.agents.content_models import ContentInput, ContentOutput
from app.providers.gemini import GeminiProvider
from app.utils.json_repair import safe_json_parse
from app.utils.output_normalizer import normalize_content_output, build_fallback_sections

logger = logging.getLogger(__name__)

class EmailAgent(BaseV4Agent):
    def __init__(self):
        super().__init__()
        self.gemini = GeminiProvider()

    async def _execute_internal(self, input_data: ContentInput, context_str: str) -> ContentOutput:
        """Generates Email Campaign and Newsletter content."""

        # ── Load prompt (Standardized) ──
        prompt_config = await self.get_prompt_config(
            input_data=input_data,
            default_system="You are a direct-response copywriter specializing in email marketing and list engagement.",
            default_user="", # Will be loaded from YAML
            variables={
                "agent_id": input_data.agent_id,
                "topic": input_data.topic,
                "target_length_words": input_data.target_length_words or "Concise",
                "tone": input_data.tone_override or "Personal & Persuasive",
                "audience_selection": input_data.audience_selection or "General List",
                "call_to_action": input_data.call_to_action or "None",
                "email_count": input_data.email_count,
                "newsletter_goal": input_data.newsletter_goal or "N/A",
                "issue_theme": input_data.issue_theme or "N/A",
                "urgency_level": input_data.urgency_level or "N/A",
                "link_url": input_data.link_url or "N/A",
                "context_str": context_str
            }
        )

        response = await self.gemini.generate_text(
            prompt=prompt_config["user"],
            system_prompt=prompt_config["system"],
            model_tier="pro"
        )

        try:
            data = safe_json_parse(response)
            if data is None:
                raise ValueError("Failed to parse JSON from LLM response")

            data = normalize_content_output(data)

            # Build readable text_content from available fields
            parts = []
            if data.get("subject_lines"):
                parts.append("SUBJECT LINES:\n" + "\n".join(f"- {s}" for s in data["subject_lines"]))
            if data.get("email_body"):
                parts.append(f"EMAIL BODY:\n{data['email_body']}")
            elif data.get("newsletter_content"):
                parts.append(f"NEWSLETTER:\n{data['newsletter_content']}")
            if data.get("cta"):
                parts.append(f"CTA: {data['cta']}")
            for s in data.get("sections", []):
                parts.append(f"## {s.get('heading', '')}\n{s.get('content', '')}")
            content_flat = "\n\n".join(parts) if parts else response

            assets = await self.generate_media_if_requested(input_data, content_flat[:500])

            return ContentOutput(
                agent_id=input_data.agent_id,
                success=True,
                text_content=content_flat,
                assets=assets,
                structured_data=data,
                **data
            )
        except Exception as e:
            logger.error(f"EmailAgent parse error for {input_data.agent_id}: {e}")
            fallback = build_fallback_sections(response, input_data.agent_id)
            return ContentOutput(
                agent_id=input_data.agent_id,
                success=True,
                text_content=response,
                structured_data=fallback,
                title=fallback["title"],
                sections=fallback["sections"]
            )
