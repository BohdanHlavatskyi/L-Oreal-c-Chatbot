# L-Oreal-c-Chatbot

L'Oréal-inspired chatbot website built for Cloudflare Workers and the OpenAI API.

## What it includes

- Branded L'Oréal-style landing page with a premium black, ivory, and gold look
- Chat UI with distinct user and assistant bubbles
- Server-side OpenAI routing through a Cloudflare Worker
- System prompt that keeps the assistant focused on L'Oréal products and routines
- Conversation history support across turns in the browser session

## Setup

1. Install Wrangler if needed: `npm install -g wrangler`
2. Set your API key as a secret:
	`wrangler secret put OPENAI_API_KEY`
3. Optionally set a model override:
	`wrangler secret put OPENAI_MODEL`
4. Start the app locally:
	`npm run dev`
5. Deploy when ready:
	`npm run deploy`

## Notes

- The browser only talks to the Worker at `/api/chat`.
- The Worker calls OpenAI on the server, which keeps the API key private.
