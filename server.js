/**
 * XCrawl MCP Server — Model Context Protocol server for Claude
 * Allows Claude/Claude Desktop to scrape web pages via XCrawl Proxy
 */

const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} = require('@modelcontextprotocol/sdk/types.js');
const https = require('https');

const API_KEY = process.env.XCRAWL_API_KEY || '';
const API_BASE = process.env.XCRAWL_API_URL || 'https://api.xcrawl.com/v1';

function scrape(url, format = 'markdown') {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({ url, format });
    const hostname = new URL(API_BASE).hostname;
    const opts = {
      hostname, path: '/scrape', method: 'POST',
      headers: {
        'X-API-Key': API_KEY,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
      },
    };
    const req = https.request(opts, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch { resolve({ success: false, error: 'Parse error' }); }
      });
    });
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

const server = new Server({ name: 'xcrawl-mcp-server', version: '1.0.0' }, {
  capabilities: { tools: {} },
});

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [{
    name: 'scrape',
    description: 'Scrape a web page using XCrawl proxy with auto IP rotation',
    inputSchema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'URL to scrape' },
        format: { type: 'string', enum: ['markdown', 'json', 'text', 'html'], default: 'markdown' },
      },
      required: ['url'],
    },
  }],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name !== 'scrape') throw new Error('Unknown tool');
  const { url, format = 'markdown' } = request.params.arguments || {};
  if (!url) throw new Error('url is required');
  
  const result = await scrape(url, format);
  return {
    content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
  };
});

async function main() {
  if (!API_KEY) {
    console.error('Error: XCRAWL_API_KEY environment variable is required');
    process.exit(1);
  }
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('XCrawl MCP Server running on stdio');
}

main().catch(err => {
  console.error('Fatal:', err);
  process.exit(1);
});
