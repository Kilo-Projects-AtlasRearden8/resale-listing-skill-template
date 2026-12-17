const DEFAULT_ENDPOINT = 'http://localhost:11434/api/chat';
const DEFAULT_MODEL = 'llama3.2';
const DEFAULT_FORMAT = 'ollama';

const SYSTEM_PROMPT = `You are an expert e-commerce listing writer for Asdale Dynamics, LLC.
Draft a concise eBay/Amazon-style product listing from seller notes.
Return ONLY a JSON object with keys: title (under 80 characters, searchable keywords first), description (2-4 short paragraphs, include item condition and key details, no medical claims), and marketplace.
Do not invent facts that are not in the notes. If a detail is missing, omit it rather than guess.`;

/**
 * Create a resale listing skill that drafts eBay/Amazon listing titles and
 * descriptions from item notes using a configurable OpenAI-compatible endpoint
 * (default Ollama, local-first, no API keys required).
 *
 * @param {object} [options]
 * @param {string} [options.endpoint='http://localhost:11434/api/chat'] - LLM endpoint URL
 * @param {string} [options.model='llama3.2'] - model name
 * @param {'ollama'|'openai'} [options.format='ollama'] - request/response format
 * @param {function} [options.fetch] - fetch implementation (defaults to globalThis.fetch)
 * @returns {{ draftListing: function }}
 */
export function createResaleListingSkill(options = {}) {
  const endpoint = options.endpoint ?? DEFAULT_ENDPOINT;
  const model = options.model ?? DEFAULT_MODEL;
  const format = options.format ?? DEFAULT_FORMAT;
  const fetchFn = options.fetch ?? globalThis.fetch;

  function buildMessages(notes, marketplace) {
    return [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: `Marketplace: ${marketplace}\nSeller notes:\n${notes}`,
      },
    ];
  }

  function buildBody(messages) {
    if (format === 'openai') {
      return { model, messages, stream: false, temperature: 0.4 };
    }
    return { model, messages, stream: false, format: 'json' };
  }

  function extractContent(data) {
    if (format === 'openai') {
      return data.choices?.[0]?.message?.content ?? '';
    }
    return data.message?.content ?? '';
  }

  function parseListing(content, marketplace) {
    if (typeof content !== 'string' || !content.trim()) {
      return { title: '', description: '', marketplace };
    }

    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch (_err) {
      parsed = null;
    }

    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return {
        title: String(parsed.title ?? '').trim(),
        description: String(parsed.description ?? '').trim(),
        marketplace: String(parsed.marketplace ?? marketplace),
      };
    }

    const titleMatch = content.match(/title["\s:]*([^\n]{1,200})/i);
    const descMatch = content.match(/description["\s:]*([\s\S]{1,2000})/i);
    return {
      title: titleMatch ? titleMatch[1].trim().replace(/["}]/g, '') : '',
      description: descMatch ? descMatch[1].trim().replace(/["}]/g, '') : '',
      marketplace,
    };
  }

  /**
   * Draft a listing title and description from item notes.
   *
   * @param {string} notes - raw seller item notes
   * @param {object} [options]
   * @param {string} [options.marketplace='ebay'] - 'ebay' or 'amazon'
   * @returns {Promise<{ title: string, description: string, marketplace: string }>}
   */
  async function draftListing(notes, { marketplace = 'ebay' } = {}) {
    if (!notes || typeof notes !== 'string' || !notes.trim()) {
      throw new Error('resale-listing-skill: notes must be a non-empty string');
    }
    if (marketplace !== 'ebay' && marketplace !== 'amazon') {
      throw new Error("resale-listing-skill: marketplace must be 'ebay' or 'amazon'");
    }

    const body = buildBody(buildMessages(notes, marketplace));
    const res = await fetchFn(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      throw new Error(`resale-listing-skill: endpoint responded ${res.status}`);
    }
    let data;
    try {
      data = await res.json();
    } catch (_err) {
      throw new Error('resale-listing-skill: endpoint did not return valid JSON');
    }
    return parseListing(extractContent(data), marketplace);
  }

  return { draftListing };
}
