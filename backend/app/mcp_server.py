"""
MarketingAI Studio — MCP Server

Exposes all marketing AI agents as MCP tools so any MCP-compatible client
(Claude Desktop, Claude Code, Cursor, etc.) can discover and invoke them.

Tools:
  list_categories  — List all agent categories with counts
  list_agents      — List agents, optionally filtered by category
  get_agent_info   — Get agent details + input parameter schema
  generate_content — Run any agent to generate marketing content
"""

import json
import logging
import os
from contextlib import asynccontextmanager
from typing import Any, Optional

from mcp.server.fastmcp import FastMCP

from app.agents.executor import AgentExecutorCore
from app.agents.registry import registry, populate_registry
from app.core.context_vars import (
    user_id_ctx,
    workspace_id_ctx,
    agent_name_ctx,
)
from app.core.database import connect_db, disconnect_db

logger = logging.getLogger(__name__)

# ── Internal fields that MCP users should NOT set ──────────────────────────
INTERNAL_FIELDS = {
    "workspace_id",
    "campaign_id",
    "workspace_context",
    "scraped_content",
    "selected_agent_outputs",
    "kb_documents",
    "selected_kb_document_ids",
    "generate_image",
    "generate_video",
    "media_prompt",
    "image_count",
    "image_aspect_ratio",
    "video_duration",
    "video_aspect_ratio",
    "brief_primary_goal",
    "brief_product_or_service",
    "brief_offer",
    "brief_call_to_action",
    "brief_target_persona",
    "brief_funnel_stage",
    "brief_key_points",
    "brief_proof_points",
    "brief_constraints",
    "prompt_id",
    "additional_instructions",
    "urls_to_scrape",
}


# ── Lifespan: connect/disconnect MongoDB ───────────────────────────────────
@asynccontextmanager
async def lifespan(server: FastMCP):
    logger.info("MCP server starting — connecting to MongoDB …")
    await connect_db()
    # Ensure registry is populated (it auto-populates on import, but be safe)
    if not registry.list_agents():
        populate_registry()
    logger.info("MCP server ready — %d agents registered", len(registry.list_agents()))
    yield
    await disconnect_db()
    logger.info("MCP server stopped.")


# ── Create the FastMCP server ──────────────────────────────────────────────
mcp = FastMCP(
    "MarketingAI Studio",
    instructions=(
        "Marketing AI platform with 80+ specialized agents. "
        "Use list_categories and list_agents to discover agents, "
        "get_agent_info to see required parameters, "
        "then generate_content to create marketing content."
    ),
    lifespan=lifespan,
)


# ── Helpers ────────────────────────────────────────────────────────────────

def _get_workspace_id() -> str:
    """Default workspace ID for MCP sessions."""
    return os.environ.get("MCP_WORKSPACE_ID", "mcp-default")


def _set_context(agent_id: str) -> None:
    """Set request-scoped context vars required by the agent pipeline."""
    user_id_ctx.set("mcp-system")
    workspace_id_ctx.set(_get_workspace_id())
    agent_name_ctx.set(agent_id)


def _clean_schema(model_class) -> dict[str, Any]:
    """
    Extract a clean parameter schema from a Pydantic input model.
    Filters out internal fields that MCP users shouldn't set.
    """
    schema = model_class.model_json_schema()
    properties = schema.get("properties", {})
    required = set(schema.get("required", []))

    clean_props = {}
    for name, prop in properties.items():
        if name in INTERNAL_FIELDS or name == "agent_id":
            continue
        info = {
            "type": prop.get("type", prop.get("anyOf", "unknown")),
            "description": prop.get("description", ""),
        }
        if "default" in prop:
            info["default"] = prop["default"]
        if "enum" in prop:
            info["enum"] = prop["enum"]
        if name in required and name not in INTERNAL_FIELDS:
            info["required"] = True
        clean_props[name] = info

    return clean_props


def _format_output(output) -> str:
    """Format an agent output into a readable text response."""
    parts: list[str] = []

    # Title
    if hasattr(output, "title") and output.title:
        parts.append(f"# {output.title}\n")

    # Markdown / text content
    if hasattr(output, "markdown_content") and output.markdown_content:
        parts.append(output.markdown_content)
    elif output.text_content:
        parts.append(output.text_content)

    # Structured data
    if output.structured_data:
        parts.append("\n## Structured Data\n")
        parts.append(json.dumps(output.structured_data, indent=2, default=str))

    # Error
    if output.error:
        parts.append(f"\n**Error:** {output.error}")

    # Metadata
    meta_lines = []
    if output.model_used:
        meta_lines.append(f"Model: {output.model_used}")
    if output.processing_time_ms:
        meta_lines.append(f"Processing time: {output.processing_time_ms}ms")
    if meta_lines:
        parts.append("\n---\n" + " | ".join(meta_lines))

    result = "\n".join(parts).strip()

    # Truncate very long outputs
    if len(result) > 8000:
        result = result[:8000] + "\n\n… (output truncated — full result available in the web UI)"

    return result if result else "Agent completed but returned no text content."


# ── Tool: list_categories ──────────────────────────────────────────────────
@mcp.tool()
def list_categories() -> str:
    """List all available marketing agent categories with agent counts.

    Returns a summary of every category (e.g. brand, content, social, ads)
    along with the number of agents in each.
    """
    categories = registry.get_categories()
    agents = registry.list_agents()

    counts: dict[str, int] = {}
    for a in agents:
        counts[a.category] = counts.get(a.category, 0) + 1

    lines = ["# Marketing Agent Categories\n"]
    for cat in sorted(counts.keys()):
        lines.append(f"- **{cat}** — {counts[cat]} agents")

    lines.append(f"\nTotal: {len(agents)} agents across {len(counts)} categories")
    return "\n".join(lines)


# ── Tool: list_agents ──────────────────────────────────────────────────────
@mcp.tool()
def list_agents(category: Optional[str] = None) -> str:
    """List all marketing AI agents, optionally filtered by category.

    Args:
        category: Optional category filter (e.g. "brand", "content", "social",
                  "ads", "seo", "video", "audio", "growth", "strategy",
                  "visual", "utility"). Leave empty to list all agents.

    Returns a table with agent_id, name, and description for each agent.
    """
    agents = registry.list_agents(category=category)

    if not agents:
        available = ", ".join(sorted(registry.get_categories()))
        return f"No agents found for category '{category}'. Available categories: {available}"

    # Group by category
    grouped: dict[str, list] = {}
    for a in agents:
        grouped.setdefault(a.category, []).append(a)

    lines = ["# Marketing AI Agents\n"]
    for cat in sorted(grouped.keys()):
        lines.append(f"## {cat.title()} ({len(grouped[cat])} agents)\n")
        for a in sorted(grouped[cat], key=lambda x: x.agent_id):
            lines.append(f"- **{a.agent_id}** — {a.name}: {a.description}")
        lines.append("")

    lines.append(f"Total: {len(agents)} agents")
    return "\n".join(lines)


# ── Tool: get_agent_info ───────────────────────────────────────────────────
@mcp.tool()
def get_agent_info(agent_id: str) -> str:
    """Get detailed information about a specific agent including its input parameters.

    Args:
        agent_id: The agent identifier (e.g. "blog_post", "meta_ads", "brand_identity").
                  Use list_agents to discover available agent IDs.

    Returns the agent's name, description, category, and a full parameter schema
    showing required and optional fields with types and defaults.
    """
    meta = registry.get_agent(agent_id)
    if not meta:
        # Suggest similar agents
        all_ids = [a.agent_id for a in registry.list_agents()]
        suggestions = [aid for aid in all_ids if agent_id in aid or aid in agent_id]
        msg = f"Agent '{agent_id}' not found."
        if suggestions:
            msg += f" Did you mean: {', '.join(suggestions[:5])}?"
        else:
            msg += f" Use list_agents to see all available agent IDs."
        return msg

    params = _clean_schema(meta.input_model)

    lines = [
        f"# {meta.name}",
        f"**ID:** {meta.agent_id}",
        f"**Category:** {meta.category}",
        f"**Description:** {meta.description}",
        "",
        "## Input Parameters\n",
    ]

    # Separate required vs optional
    required_params = {k: v for k, v in params.items() if v.get("required")}
    optional_params = {k: v for k, v in params.items() if not v.get("required")}

    if required_params:
        lines.append("### Required\n")
        for name, info in sorted(required_params.items()):
            type_str = info.get("type", "string")
            if isinstance(type_str, list):
                type_str = " | ".join(str(t.get("type", "?")) for t in type_str if isinstance(t, dict))
            desc = info.get("description", "")
            enum_vals = info.get("enum")
            line = f"- **{name}** (`{type_str}`)"
            if desc:
                line += f" — {desc}"
            if enum_vals:
                line += f" [options: {', '.join(str(e) for e in enum_vals)}]"
            lines.append(line)
        lines.append("")

    if optional_params:
        lines.append("### Optional\n")
        for name, info in sorted(optional_params.items()):
            type_str = info.get("type", "string")
            if isinstance(type_str, list):
                type_str = " | ".join(str(t.get("type", "?")) for t in type_str if isinstance(t, dict))
            default = info.get("default", "")
            desc = info.get("description", "")
            enum_vals = info.get("enum")
            line = f"- **{name}** (`{type_str}`"
            if default != "" and default is not None:
                line += f", default: {json.dumps(default)}"
            line += ")"
            if desc:
                line += f" — {desc}"
            if enum_vals:
                line += f" [options: {', '.join(str(e) for e in enum_vals)}]"
            lines.append(line)

    return "\n".join(lines)


# ── Tool: generate_content ─────────────────────────────────────────────────
@mcp.tool()
async def generate_content(agent_id: str, input_data: str) -> str:
    """Run a marketing AI agent to generate content.

    Args:
        agent_id: The agent to run (e.g. "blog_post", "meta_ads", "brand_identity").
                  Use list_agents to discover available agent IDs.
        input_data: A JSON string with agent-specific parameters. Use get_agent_info
                    to see the required and optional parameters for each agent.
                    Example for blog_post: '{"topic": "AI in Digital Marketing"}'

    Returns the generated marketing content (text, structured data, etc.).
    """
    # Validate agent exists
    meta = registry.get_agent(agent_id)
    if not meta:
        all_ids = [a.agent_id for a in registry.list_agents()]
        suggestions = [aid for aid in all_ids if agent_id in aid or aid in agent_id]
        msg = f"Agent '{agent_id}' not found."
        if suggestions:
            msg += f" Did you mean: {', '.join(suggestions[:5])}?"
        return msg

    # Parse input JSON
    try:
        params = json.loads(input_data) if isinstance(input_data, str) else input_data
    except json.JSONDecodeError as e:
        return (
            f"Invalid JSON in input_data: {e}\n\n"
            f"Expected format: a JSON object with agent parameters.\n"
            f"Use get_agent_info('{agent_id}') to see the required parameters."
        )

    if not isinstance(params, dict):
        return "input_data must be a JSON object (dict), not a list or scalar."

    # Inject required fields
    params["agent_id"] = agent_id
    workspace_id = _get_workspace_id()

    # Set context vars for the agent pipeline
    _set_context(agent_id)

    try:
        output = await AgentExecutorCore.execute(
            agent_id=agent_id,
            input_data=params,
            workspace_id=workspace_id,
            user_id="mcp-system",
        )
        return _format_output(output)
    except Exception as e:
        error_msg = str(e)

        # Check for Pydantic validation errors (missing required fields)
        if "validation error" in error_msg.lower():
            params_info = _clean_schema(meta.input_model)
            required = [k for k, v in params_info.items() if v.get("required")]
            return (
                f"Validation error: {error_msg}\n\n"
                f"Required parameters for '{agent_id}': {', '.join(required)}\n"
                f"Use get_agent_info('{agent_id}') for full parameter details."
            )

        logger.exception("Agent execution failed for %s", agent_id)
        return f"Agent execution failed: {error_msg}"
