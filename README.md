# Resale Listing Skill Template

Draft eBay and Amazon listing titles and descriptions from your item notes — without writing every listing by hand.

This agent skill template talks to a local LLM (default Ollama) and turns raw seller notes into a clean listing title and description. It's local-first, needs no API keys, and is published by Asdale Dynamics, LLC.

## Who this is for

Part-time eBay and Amazon resellers who sell used books, media, and small goods and write listings by hand from item notes. If you've ever stared at a blank "description" box retyping condition details and ISBNs, this is for you. Beginner-friendly: no accounts, no API keys, no secrets — just Ollama (or any OpenAI-compatible endpoint) running on your own machine.

## What it does

Given item notes like:

> Hardcover, 2018, slight wear on dust jacket, ISBN 9780307474272, The Martian, Andy Weir, like new condition

The skill drafts:

- A searchable title (under 80 characters, keywords first)
- A short description that includes condition and key details, without inventing facts
- A marketplace label (`ebay` or `amazon`)

## Features

- Drafts eBay/Amazon listing titles and descriptions from item notes
- Defaults to Ollama at `http://localhost:11434/api/chat` with model `llama3.2`
- Works with any OpenAI-compatible endpoint (set `format: 'openai'`)
- No API keys, no secrets, no personal data, local-first
- MIT licensed, tested offline with `node --test` (mock endpoint, no network)

## Prerequisites

- Node.js v18 or newer (no npm packages to install)
- A local LLM endpoint for generation — Ollama is the default and recommended choice

### Install Ollama (local LLM)

Ollama runs models on your own computer. If you don't have it yet:

1. Download from https://ollama.com (Mac, Windows, or Linux)
2. Start it: `ollama serve` (or it runs automatically after install)
3. Pull a model: `ollama pull llama3.2`

Then your local endpoint is ready at `http://localhost:11434`.

## Installation

No dependencies to install. Clone or copy this folder:

```bash
git clone https://github.com/dylanasdale/resale-listing-skill-template.git
cd resale-listing-skill-template
```

Run the tests to confirm everything works offline:

```bash
npm test
```

You should see all tests pass with no network required.

## Usage

### Draft a listing with the default Ollama endpoint

```bash
node --input-type=module -e "
import { createResaleListingSkill } from './src/resale-listing-skill.js';

const skill = createResaleListingSkill();

skill
  .draftListing('Hardcover, 2018, slight wear on dust jacket, ISBN 9780307474272, The Martian, Andy Weir, like new condition', { marketplace: 'ebay' })
  .then((listing) => console.log(JSON.stringify(listing, null, 2)))
  .catch((err) => console.error(err.message));
"
```

Sample output:

```json
{
  "title": "The Martian Andy Weir Hardcover 2018 Like New",
  "description": "Like new hardcover of The Martian by Andy Weir (2018). Slight wear on dust jacket. ISBN 9780307474272.",
  "marketplace": "ebay"
}
```

### Use a different endpoint or model

Any OpenAI-compatible server works (LocalAI, LM Studio, vLLM, etc.):

```bash
node --input-type=module -e "
import { createResaleListingSkill } from './src/resale-listing-skill.js';

const skill = createResaleListingSkill({
  endpoint: 'http://localhost:1234/v1/chat/completions',
  model: 'qwen2.5',
  format: 'openai',
});

skill.draftListing('Paperback, good condition, Dune, Frank Herbert', { marketplace: 'amazon' })
  .then(console.log)
  .catch(console.error);
"
```

### Programmatic API

```js
import { createResaleListingSkill } from './src/resale-listing-skill.js';

const skill = createResaleListingSkill({ endpoint: 'http://localhost:11434/api/chat' });

const listing = await skill.draftListing(notes, { marketplace: 'ebay' });
// => { title: string, description: string, marketplace: string }
```

### Options

| Option | Default | Description |
|--------|---------|-------------|
| `endpoint` | `http://localhost:11434/api/chat` | LLM chat endpoint URL |
| `model` | `llama3.2` | Model name |
| `format` | `ollama` | `ollama` or `openai` |
| `fetch` | `globalThis.fetch` | Custom fetch (for tests or other environments) |

`draftListing(notes, { marketplace })` accepts `notes` (a non-empty string) and an optional `marketplace` of `'ebay'` or `'amazon'` (default `'ebay'`).

## Tests

Tests run entirely offline with a mock endpoint. No API keys, no network, no secrets.

```bash
npm test
```

Seven tests cover: Ollama JSON parsing, OpenAI-compatible responses, empty-note validation, invalid marketplace, non-OK endpoint responses, regex fallback for non-JSON output, and default configuration.

## Credit

Built and maintained by Asdale Dynamics, LLC (Indiana) — beginner-friendly AI education, books, and practical tools. Copyright (c) 2026 Asdale Dynamics, LLC.

## License

MIT. See LICENSE.

## Troubleshooting

| Problem | Likely cause | Fix |
|---------|--------------|-----|
| `fetch failed` or connection refused | Ollama not running | Start Ollama (`ollama serve`) and confirm `http://localhost:11434` responds |
| Model not found | Model not pulled | Run `ollama pull llama3.2` |
| Empty title/description | Model didn't return JSON | Try a stronger model or check your prompt endpoint |
| Tests fail | `node --test` not available | Use Node.js v18 or newer |
