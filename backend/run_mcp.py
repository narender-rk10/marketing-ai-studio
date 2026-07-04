"""
Run the MarketingAI Studio MCP server.

Usage:
    python run_mcp.py          # stdio transport (default, for Claude Desktop/CLI)
    python run_mcp.py stdio    # explicit stdio
    python run_mcp.py sse      # SSE transport (for web/remote clients)
"""

import sys
import os

# Ensure the backend directory is on the Python path
backend_dir = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, backend_dir)
os.chdir(backend_dir)

from app.mcp_server import mcp  # noqa: E402

if __name__ == "__main__":
    transport = sys.argv[1] if len(sys.argv) > 1 else "stdio"
    mcp.run(transport=transport)
