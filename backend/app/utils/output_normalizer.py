"""
Output Normalizer — Central normalization layer for LLM output.

Maps LLM field-name variations to the canonical names expected by frontend components.
Each category (content, ads, video, audio, growth) has its own alias map.
"""

from typing import Any, Dict, List, Optional
import logging

logger = logging.getLogger(__name__)


# ─── Alias maps: { canonical_name: [aliases...] } ───

CONTENT_ALIASES: Dict[str, List[str]] = {
    "title": ["title", "article_title", "headline", "heading", "name"],
    "sections": ["sections", "content_sections", "body_sections", "paragraphs"],
    "meta_description": ["meta_description", "seo_description", "description", "summary"],
    "suggested_images": ["suggested_images", "images", "image_suggestions", "visuals"],
    "keywords": ["keywords", "tags", "seo_keywords", "focus_keywords"],
    "recommendations": ["recommendations", "tips", "suggestions", "best_practices"],
    "action_items": ["action_items", "next_steps", "tasks", "to_do", "checklist"],
    # Email-specific
    "subject_lines": ["subject_lines", "subjects", "email_subjects", "subject_line_options"],
    "email_body": ["email_body", "body_html", "body_html_structure", "html_body", "body_text", "body"],
    "preview_text": ["preview_text", "preheader", "preheader_text", "preview"],
    "cta": ["cta", "call_to_action", "cta_text", "cta_button"],
    # Newsletter-specific
    "newsletter_content": ["newsletter_content", "content", "newsletter_body"],
    # Landing page-specific
    "cta_blocks": ["cta_blocks", "ctas", "cta_sections"],
    "meta": ["meta", "seo_meta", "page_meta"],
    # Case study-specific
    "problem": ["problem", "challenge", "pain_point"],
    "solution": ["solution", "approach", "strategy"],
    "results": ["results", "outcomes", "impact", "metrics"],
    "testimonial": ["testimonial", "quote", "customer_quote", "client_testimonial"],
    # Press release-specific
    "dateline": ["dateline", "date_line", "release_date"],
    "boilerplate": ["boilerplate", "about_us", "company_info"],
    # Whitepaper-specific
    "abstract": ["abstract", "executive_summary", "summary", "overview"],
    "bibliography": ["bibliography", "references", "sources", "citations"],
    "key_points": ["key_points", "highlights", "takeaways", "key_takeaways"],
    # Product description-specific
    "description": ["description", "product_description", "overview"],
    "features": ["features", "feature_list", "key_features"],
    "specs": ["specs", "specifications", "technical_specs", "product_specs"],
    # FAQ-specific
    "faq_pairs": ["faq_pairs", "faqs", "faq_list", "questions_and_answers", "qa_pairs"],
    # SMS-specific
    "message_variants": ["message_variants", "variants", "messages", "sms_variants"],
    # Content audit-specific
    "audit_findings": ["audit_findings", "findings", "issues", "audit_results"],
    "gaps": ["gaps", "content_gaps", "missing_content"],
}

AD_ALIASES: Dict[str, List[str]] = {
    "title": ["title", "campaign_title", "ad_title"],
    "variations": ["variations", "ads", "ad_variations", "ad_copies", "creatives"],
    "sections": ["sections"],
    "recommendations": ["recommendations", "tips", "optimization_tips"],
    "action_items": ["action_items", "next_steps"],
}

AD_VARIATION_ALIASES: Dict[str, List[str]] = {
    "headline": ["headline", "title", "ad_title", "heading"],
    "body": ["body", "description", "copy", "text", "primary_text", "body_text", "ad_copy"],
    "cta": ["cta", "call_to_action", "cta_text", "button_text"],
    "primary_text": ["primary_text", "intro_text", "lead_text"],
    "description": ["description", "link_description"],
    "placement": ["placement", "position", "ad_placement"],
    # Google Search-specific
    "headlines": ["headlines", "headline_options", "responsive_headlines"],
    "descriptions": ["descriptions", "description_options", "responsive_descriptions"],
    "display_url": ["display_url", "final_url", "url"],
    # Google Display-specific
    "dimensions": ["dimensions", "size", "ad_size"],
    "visual_notes": ["visual_notes", "image_notes", "creative_notes"],
    # LinkedIn Lead Gen-specific
    "intro_text": ["intro_text", "intro", "opening_text"],
    "form_fields": ["form_fields", "lead_form_fields", "form_questions"],
    # Pinterest-specific
    "pin_title": ["pin_title", "title"],
    "board_suggestion": ["board_suggestion", "board", "suggested_board"],
    # TikTok-specific
    "hook": ["hook", "opening_hook", "hook_line"],
    "script": ["script", "video_script", "ad_script"],
    "sound_suggestion": ["sound_suggestion", "audio", "sound"],
    # YouTube-specific
    "format": ["format", "ad_format", "type"],
    "duration": ["duration", "length", "ad_duration"],
    # Amazon PPC-specific
    "search_terms": ["search_terms", "keywords", "target_keywords"],
    "asin": ["asin", "product_asin"],
    "bid_strategy": ["bid_strategy", "bidding", "bid_type"],
}

VIDEO_ALIASES: Dict[str, List[str]] = {
    "title": ["title", "video_title", "script_title"],
    "hook": ["hook", "hook_line", "opening_hook", "intro"],
    "scenes": ["scenes", "scene_list", "shots", "segments"],
    "cta": ["cta", "call_to_action", "outro_cta", "end_cta"],
    "seo_description": ["seo_description", "description", "video_description"],
    "sections": ["sections"],
    "recommendations": ["recommendations", "tips"],
    "action_items": ["action_items", "next_steps"],
    # YouTube script-specific
    "chapters": ["chapters", "timestamps", "chapter_list"],
    # Caption generator-specific
    "caption_segments": ["caption_segments", "captions", "subtitles", "segments"],
    # Thumbnail idea-specific
    "thumbnail_concepts": ["thumbnail_concepts", "thumbnails", "concepts", "ideas"],
    # Video trend analyzer-specific
    "trend_report": ["trend_report", "analysis", "report"],
    "trending_formats": ["trending_formats", "formats", "popular_formats"],
    "video_concepts": ["video_concepts", "concepts", "content_ideas"],
    # Video summarizer-specific
    "summary": ["summary", "overview", "synopsis"],
    "key_takeaways": ["key_takeaways", "takeaways", "key_points", "highlights"],
    "snippets": ["snippets", "clips", "segments"],
    # AI video gen-specific
    "prompts": ["prompts", "generation_prompts", "ai_prompts"],
}

VIDEO_SCENE_ALIASES: Dict[str, List[str]] = {
    "scene_number": ["scene_number", "number", "scene_num", "order", "index"],
    "visual_description": ["visual_description", "visual", "description", "shot_description", "visuals"],
    "audio_voiceover": ["audio_voiceover", "voiceover", "audio", "narration", "script"],
    "duration_seconds": ["duration_seconds", "duration", "length", "time"],
    "on_screen_text": ["on_screen_text", "text_overlay", "lower_third", "caption"],
    "title": ["title", "scene_title", "heading"],
    "content": ["content", "scene_content"],
}

AUDIO_ALIASES: Dict[str, List[str]] = {
    "title": ["title", "episode_title", "show_title"],
    "script_segments": ["script_segments", "segments", "script", "dialogue"],
    "show_notes": ["show_notes", "notes", "episode_notes"],
    "seo_tags": ["seo_tags", "tags", "keywords", "hashtags"],
    # Podcast description-specific
    "episode_title": ["episode_title", "title", "ep_title"],
    "description": ["description", "episode_description", "summary"],
    "key_topics": ["key_topics", "topics", "discussion_points", "talking_points"],
}

AUDIO_SEGMENT_ALIASES: Dict[str, List[str]] = {
    "time": ["time", "timestamp", "timecode", "start_time"],
    "speaker": ["speaker", "host", "name", "role"],
    "text": ["text", "content", "dialogue", "script"],
}


def _apply_aliases(data: dict, alias_map: Dict[str, List[str]]) -> dict:
    """Apply alias mapping to a dict. For each canonical name, if missing, check aliases."""
    result = dict(data)
    for canonical, aliases in alias_map.items():
        if canonical in result and result[canonical] not in (None, "", [], {}):
            continue
        for alias in aliases:
            if alias != canonical and alias in result and result[alias] not in (None, "", [], {}):
                result[canonical] = result.pop(alias)
                break
    return result


def _normalize_list_items(items: list, alias_map: Dict[str, List[str]]) -> list:
    """Normalize each dict item in a list using the alias map."""
    normalized = []
    for item in items:
        if isinstance(item, dict):
            normalized.append(_apply_aliases(item, alias_map))
        else:
            normalized.append(item)
    return normalized


def normalize_content_output(data: dict) -> dict:
    """Normalize content agent output (blog, email, newsletter, etc.)."""
    result = _apply_aliases(data, CONTENT_ALIASES)

    # Normalize sections: ensure each has heading + content
    if "sections" in result and isinstance(result["sections"], list):
        sections = []
        for s in result["sections"]:
            if isinstance(s, dict):
                sections.append({
                    "heading": str(s.get("heading", s.get("title", s.get("section_title", "")))),
                    "content": str(s.get("content", s.get("text", s.get("body", "")))),
                })
            elif isinstance(s, str):
                sections.append({"heading": "", "content": s})
        result["sections"] = sections

    # Normalize faq_pairs: ensure question/answer keys
    if "faq_pairs" in result and isinstance(result["faq_pairs"], list):
        faqs = []
        for f in result["faq_pairs"]:
            if isinstance(f, dict):
                faqs.append({
                    "question": str(f.get("question", f.get("q", ""))),
                    "answer": str(f.get("answer", f.get("a", ""))),
                })
        result["faq_pairs"] = faqs

    # Normalize message_variants for SMS
    if "message_variants" in result and isinstance(result["message_variants"], list):
        variants = []
        for v in result["message_variants"]:
            if isinstance(v, dict):
                msg = v.get("message", v.get("text", v.get("content", "")))
                variants.append({
                    "label": v.get("label", v.get("variant_name", f"Variant {len(variants)+1}")),
                    "message": str(msg),
                    "character_count": v.get("character_count", len(str(msg))),
                })
            elif isinstance(v, str):
                variants.append({"label": f"Variant {len(variants)+1}", "message": v, "character_count": len(v)})
        result["message_variants"] = variants

    return result


def normalize_ad_output(data: dict) -> dict:
    """Normalize ad copy agent output (meta, google, linkedin, etc.)."""
    result = _apply_aliases(data, AD_ALIASES)

    # Normalize nested variations
    if "variations" in result and isinstance(result["variations"], list):
        result["variations"] = _normalize_list_items(result["variations"], AD_VARIATION_ALIASES)

    return result


def normalize_video_output(data: dict) -> dict:
    """Normalize video agent output (scripts, thumbnails, trends, etc.)."""
    result = _apply_aliases(data, VIDEO_ALIASES)

    # Normalize nested scenes
    if "scenes" in result and isinstance(result["scenes"], list):
        result["scenes"] = _normalize_list_items(result["scenes"], VIDEO_SCENE_ALIASES)

    # Normalize caption segments
    if "caption_segments" in result and isinstance(result["caption_segments"], list):
        segments = []
        for seg in result["caption_segments"]:
            if isinstance(seg, dict):
                segments.append({
                    "text": str(seg.get("text", seg.get("caption", ""))),
                    "start_time": seg.get("start_time", seg.get("start", seg.get("timecode", ""))),
                    "end_time": seg.get("end_time", seg.get("end", "")),
                    "visual_style": seg.get("visual_style", seg.get("style", "")),
                })
        result["caption_segments"] = segments

    # Normalize thumbnail concepts
    if "thumbnail_concepts" in result and isinstance(result["thumbnail_concepts"], list):
        concepts = []
        for c in result["thumbnail_concepts"]:
            if isinstance(c, dict):
                concepts.append({
                    "concept": c.get("concept", c.get("concept_name", c.get("title", ""))),
                    "text_overlay": c.get("text_overlay", c.get("text", "")),
                    "ai_prompt": c.get("ai_prompt", c.get("ai_image_prompt", c.get("image_prompt", ""))),
                    "emotion": c.get("emotion", c.get("mood", "")),
                    "color_scheme": c.get("color_scheme", c.get("colors", "")),
                    "visual_description": c.get("visual_description", ""),
                })
        result["thumbnail_concepts"] = concepts

    return result


def normalize_audio_output(data: dict) -> dict:
    """Normalize audio/podcast agent output."""
    result = _apply_aliases(data, AUDIO_ALIASES)

    # Normalize script segments
    if "script_segments" in result and isinstance(result["script_segments"], list):
        result["script_segments"] = _normalize_list_items(result["script_segments"], AUDIO_SEGMENT_ALIASES)

    return result


def build_fallback_sections(raw_text: str, agent_id: str) -> dict:
    """When JSON parse fails entirely, wrap raw text into a minimal structured dict."""
    title = agent_id.replace("_", " ").title()
    return {
        "title": title,
        "sections": [{"heading": "Generated Content", "content": raw_text}],
        "recommendations": [],
        "action_items": [],
        "text_content": raw_text,
    }
