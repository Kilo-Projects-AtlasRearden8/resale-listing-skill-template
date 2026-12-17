import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { createResaleListingSkill } from '../src/resale-listing-skill.js';

const NOTES = 'Hardcover, 2018, slight wear on dust jacket, ISBN 9780307474272, The Martian, Andy Weir, like new condition';

function capturingFetch(response) {
  const calls = [];
  const fn = mock.fn(async (url, init) => {
    calls.push({ url, init });
    return response;
  });
  return { fn, calls };
}

test('draftListing returns parsed title and description from Ollama JSON response', async (t) => {
  const { fn, calls } = capturingFetch({
    ok: true,
    status: 200,
    json: async () => ({
      message: { content: JSON.stringify({ title: 'The Martian Andy Weir Hardcover 2018 Like New', description: 'Like new hardcover of The Martian by Andy Weir (2018). Slight wear on dust jacket. ISBN 9780307474272.', marketplace: 'ebay' }) },
    }),
  });
  globalThis.fetch = fn;
  const skill = createResaleListingSkill({ endpoint: 'http://localhost:11434/api/chat', fetch: fn });
  const result = await skill.draftListing(NOTES, { marketplace: 'ebay' });
  assert.equal(result.title, 'The Martian Andy Weir Hardcover 2018 Like New');
  assert.equal(result.marketplace, 'ebay');
  assert.ok(result.description.includes('Andy Weir'));
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'http://localhost:11434/api/chat');
  const body = JSON.parse(calls[0].init.body);
  assert.equal(body.format, 'json');
  assert.equal(body.stream, false);
  assert.equal(body.model, 'llama3.2');
});

test('draftListing uses OpenAI choices[0].message.content when format is openai', async (t) => {
  const { fn } = capturingFetch({
    ok: true,
    status: 200,
    json: async () => ({
      choices: [{ message: { content: JSON.stringify({ title: 'OpenAI Title', description: 'OpenAI description.', marketplace: 'amazon' }) } }],
    }),
  });
  globalThis.fetch = fn;
  const skill = createResaleListingSkill({ endpoint: 'https://example.local/v1/chat/completions', model: 'qwen2.5', format: 'openai', fetch: fn });
  const result = await skill.draftListing('A used item', { marketplace: 'amazon' });
  assert.equal(result.title, 'OpenAI Title');
  const body = JSON.parse(fn.mock.calls[0].arguments[1].body);
  assert.equal(body.model, 'qwen2.5');
  assert.equal(body.messages[0].role, 'system');
  assert.equal(body.temperature, 0.4);
});

test('draftListing throws on empty notes', async () => {
  const { fn } = capturingFetch({ ok: true, json: async () => ({}) });
  const skill = createResaleListingSkill({ fetch: fn });
  await assert.rejects(() => skill.draftListing(''), /notes must be a non-empty string/);
  await assert.rejects(() => skill.draftListing(null), /notes must be a non-empty string/);
  assert.equal(fn.mock.calls.length, 0);
});

test('draftListing throws on invalid marketplace', async () => {
  const { fn } = capturingFetch({ ok: true, json: async () => ({}) });
  const skill = createResaleListingSkill({ fetch: fn });
  await assert.rejects(() => skill.draftListing('notes', { marketplace: 'etsy' }), /marketplace must be/);
});

test('draftListing throws when endpoint responds non-ok', async () => {
  const { fn } = capturingFetch({ ok: false, status: 502 });
  const skill = createResaleListingSkill({ fetch: fn });
  await assert.rejects(() => skill.draftListing(NOTES), /endpoint responded 502/);
});

test('draftListing falls back to regex extraction when content is not JSON', async (t) => {
  const { fn } = capturingFetch({
    ok: true,
    json: async () => ({ message: { content: 'Here is the draft: title: Used Book in Great Condition description: A nice used book. Ready to ship.' } }),
  });
  globalThis.fetch = fn;
  const skill = createResaleListingSkill({ fetch: fn });
  const result = await skill.draftListing('used book');
  assert.ok(result.title.includes('Used Book'));
  assert.ok(result.description.includes('nice used book'));
});

test('defaults use Ollama endpoint, llama3.2 model, and ollama format', async () => {
  const { fn, calls } = capturingFetch({
    ok: true,
    json: async () => ({ message: { content: '{}' } }),
  });
  const skill = createResaleListingSkill({ fetch: fn });
  await skill.draftListing('some notes');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'http://localhost:11434/api/chat');
  const body = JSON.parse(calls[0].init.body);
  assert.equal(body.model, 'llama3.2');
  assert.equal(body.format, 'json');
  assert.equal(body.stream, false);
});
