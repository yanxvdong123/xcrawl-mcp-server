# XCrawl MCP Server

MCP (Model Context Protocol) server that lets Claude and other LLMs scrape web pages via XCrawl Proxy.

## What is MCP?

MCP (Model Context Protocol) is an open protocol that connects AI models to external tools. By running this MCP server, Claude Desktop and other MCP clients can scrape any webpage on demand.

## Installation

```bash
npm install -g @xcrawl/mcp-server-scraper
```

## Configuration

### Claude Desktop

Edit `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "xcrawl-scraper": {
      "command": "node",
      "args": ["path/to/xcrawl-mcp-server/dist/index.js"],
      "env": {
        "XCRAWL_API_KEY": "your-api-key-here"
      }
    }
  }
}
```

### VS Code + Cline / Continue

Similar MCP configuration — set the command and env vars.

## Available Tools

### `scrape_url`

Scrape any public web page.

**Parameters:**
- `url` (required) — The URL to scrape
- `format` (optional) — Output format: markdown, json, text, html
- `waitFor` (optional) — Wait milliseconds for JS rendering

**Example:**

Claude can now say: "Let me scrape that page for you."
And call `scrape_url("https://example.com")` automatically.

## Smithery.ai Deployment

This server can also be deployed on Smithery.ai for web-based access.

## License

MIT
