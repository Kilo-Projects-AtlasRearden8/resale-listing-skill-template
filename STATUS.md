# STATUS

## What was built

A local-first agent skill template that drafts eBay and Amazon listing titles and descriptions from raw item notes, using a configurable OpenAI-compatible LLM endpoint (default Ollama, no API keys). Published by Asdale Dynamics, LLC.

Files:
- `idea.md` — idea qualification (VERDICT: BUILD)
- `LICENSE` — MIT, Copyright (c) 2026 Asdale Dynamics, LLC
- `README.md` — warm, beginner-friendly usage guide with copy-paste commands, Ollama setup, troubleshooting, credit to Asdale Dynamics, LLC
- `package.json` — Node.js module, `npm test` runs `node --test`
- `src/resale-listing-skill.js` — skill implementation: `createResaleListingSkill({ endpoint, model, format, fetch })` and `draftListing(notes, { marketplace })`
- `test/resale-listing-skill.test.js` — 7 offline tests with a mock endpoint
- `STATUS.md` — this file

## How to run it

Prerequisites: Node.js v18+. No npm dependencies. For real generation, a local LLM endpoint (Ollama default) is needed.

Run the tests (offline, mock endpoint):

```bash
npm test
```

Draft a listing with the default Ollama endpoint:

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

Use another OpenAI-compatible endpoint:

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

## Verification results

- `npm test`: 7 tests, 7 pass, 0 fail. Tests use a mock endpoint; no network, no API keys.
- `node --check` on `src/resale-listing-skill.js` and `test/resale-listing-skill.test.js`: clean.
- No `.github/workflows` files created. No secrets, API keys, or personal data in files.
- LICENSE copyright line is exactly `Copyright (c) 2026 Asdale Dynamics, LLC`.
- Asdale Dynamics, LLC credited in README.md.
- Git initialized and committed as existing identity (Dylan Asdale / dylanasdale@users.noreply.github.com), no co-author trailers.

## Known gaps

- Requires a running LLM endpoint (Ollama default) to generate real drafts; the skill itself works offline but generation needs the endpoint.
- Output parsing falls back to regex extraction if the model does not return valid JSON; results depend on the model used.
- No OAuth or platform upload to eBay/Amazon — drafting only; the user copies output to the marketplace manually.
- Single-file skill; no CLI wrapper beyond `node -e` examples.
