import logging
from typing import Dict, Any, List
from app.agents.base import BaseV4Agent
from app.agents.video_models import VideoScriptInput, VideoScriptOutput, VideoScene
from app.providers.gemini import GeminiProvider
from app.utils.json_repair import safe_json_parse
from app.utils.output_normalizer import normalize_video_output, build_fallback_sections

logger = logging.getLogger(__name__)


class VideoUtilityAgent(BaseV4Agent):
    def __init__(self):
        super().__init__()
        self.gemini = GeminiProvider()

    async def _execute_internal(self, input_data: VideoScriptInput, context_str: str) -> VideoScriptOutput:
        """Handles miscellaneous video utility tasks (Summarization, Motion Graphics, AI Gen)."""

        # ── Load prompt (Standardized) ──
        prompt_config = await self.get_prompt_config(
            input_data=input_data,
            default_system="You are an expert video editor and AI motion strategist.",
            default_user="",  # Will be loaded from YAML
            variables={
                "agent_id": input_data.agent_id,
                "topic": input_data.topic,
                "platform": input_data.platform or "youtube",
                "target_duration": input_data.target_duration or 30,
                "tone": input_data.tone_override or "Engaging & Authentic",
                "pacing": input_data.pacing or "medium",
                "campaign_goal": input_data.campaign_goal or "N/A",
                "cta": input_data.cta or "N/A",
                "shot_count": input_data.shot_count,
                "creator_persona": input_data.creator_persona or "N/A",
                "chapter_count": input_data.chapter_count,
                "audience": input_data.audience or "N/A",
                "video_title": input_data.video_title or "TBD",
                "thumbnail_text": input_data.thumbnail_text or "N/A",
                "emotion": input_data.emotion or "N/A",
                "visual_angle": input_data.visual_angle or "N/A",
                "context_str": context_str
            }
        )

        response = await self.gemini.generate_text(
            prompt=prompt_config["user"],
            system_prompt=prompt_config["system"] + self.get_language_instruction(input_data),
            model_tier="pro",
            response_format={"type": "json_object"},
        )

        try:
            data = safe_json_parse(response)
            if data is None:
                raise ValueError("Failed to parse JSON from LLM response")

            data = normalize_video_output(data)

            title = data.get("title") or input_data.topic or "Video Content"
            hook = data.get("hook", "See content")
            scenes = data.get("scenes") or []
            cta = data.get("cta") or input_data.cta or ""

            # Build text content from whatever fields are present
            parts = [f"TITLE: {title}"]
            if data.get("summary"):
                parts.append(f"SUMMARY:\n{data['summary']}")
            if data.get("key_takeaways"):
                parts.append("KEY TAKEAWAYS:\n" + "\n".join(f"- {t}" for t in data["key_takeaways"]))
            if data.get("caption_segments"):
                parts.append("CAPTIONS:\n" + "\n".join(
                    f"[{s.get('start_time', '')} - {s.get('end_time', '')}] {s.get('text', '')}"
                    for s in data["caption_segments"]
                ))
            if scenes:
                parts.append("SCENES:\n" + "\n".join(
                    f"Scene {s.get('scene_number', i+1)}: {s.get('visual_description', s.get('title', ''))}"
                    for i, s in enumerate(scenes)
                ))
            text_content = "\n\n".join(parts)

            data.setdefault("title", title)
            data.setdefault("hook", hook)
            data.setdefault("scenes", scenes)
            data.setdefault("cta", cta)

            return VideoScriptOutput(
                agent_id=input_data.agent_id,
                success=True,
                text_content=text_content,
                structured_data=data,
                **data
            )
        except Exception as e:
            logger.error(f"VideoUtilityAgent parse error for {input_data.agent_id}: {e}")
            fallback = build_fallback_sections(response, input_data.agent_id)
            return VideoScriptOutput(
                agent_id=input_data.agent_id,
                success=True,
                text_content=response,
                structured_data=fallback,
                title="Video Content",
                hook="See content",
                scenes=[],
                cta=""
            )
