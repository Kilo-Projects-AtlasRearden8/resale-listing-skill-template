# Resale Listing Skill Template

An agent skill template that drafts eBay and Amazon listing titles and descriptions from raw item notes. It talks to a configurable OpenAI-compatible LLM endpoint (default Ollama, local-first, no API keys required). Published by Asdale Dynamics, LLC.

## Who this is for

Part-time eBay and Amazon resellers who write listings by hand from item notes and want a fast, local-first draft instead of starting from a blank page. Beginner-friendly: no API keys, no accounts, just Ollama (or any OpenAI-compatible endpoint) running locally.

## Features

- Drafts a listing title (under 80 characters, keywords first) and description from seller notes
- Supports eBay and Amazon marketplaces
- Configurable OpenAI-compatible endpoint; defaults to Ollama at `http://localhost:11434/api/chat`
- Default model `llama3.2`, overridable
- No secrets, no API keys, no personal data
- MIT licensed, tested offline with `node --test`

## Installation

No dependencies to install. Node.js (v18+) is the only requirement.

```bash
# Clone or copy this folder, then run tests
npm test
```

## Usage

Run the skill with the default Ollama endpoint:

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

Use a different endpoint or model (any OpenAI-compatible server):

```bash
node --input-type=module -e "
import { createResaleListingSkill } from './src/resale-listing-skill.js';

const skill = createResaleListingSkill({
  endpoint: 'https://your-llm-endpoint.local/v1/chat/completions',
  model: 'qwen2.5',
  format: 'openai',
});

skill.draftListing('Paperback, good condition, Dune, Frank Herbert').then(console.log);
"
```

### Programmatic API

```js
import { createResaleListingSkill } from './src/resale-listing-skill.js';

const skill = createResaleListingSkill({ endpoint: 'http://localhost:11434/api/chat' });

const listing = await skill.draftListing(notes, { marketplace: 'ebay' });
// listing => { title: string, description: string, marketplace: string }
```

Options:

| Option | Default | Description |
|--------|---------|-------------|
| `endpoint` | `http://localhost:11434/api/chat` | LLM chat endpoint URL |
| `model` | `llama3.2` | Model name |
| `format` | `ollama` | `ollama` or `openai` |
| `fetch` | `globalThis.fetch` | Custom fetch for tests or environments |

## Tests

Tests run offline with a mock endpoint. No API keys, no network required.

```bash
npm test
```

## Credit

Built and maintained by Asdale Dynamics, LLC (Indiana), a beginner-friendly AI education, books, and practical tools studio. Copyright (c) 2026 Asdale Dynamics, LLC.

## License

MIT. See LICENSE.
