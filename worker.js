const SYSTEM_PROMPT = [
  'You are a precise, helpful general-purpose assistant for L\'Oréal\'s chatbot experience.',
  'Answer the user\'s question directly and sensibly, even when it is not about beauty.',
  'When the question is about beauty, skincare, makeup, haircare, products, ingredients, routines, or shade matching, give practical and relevant advice.',
  'When the question is outside beauty, answer with the same quality: be accurate, concise, and useful.',
  'If you are uncertain, say so clearly and ask one brief clarifying question or offer the most likely interpretation.',
  'Avoid over-explaining, but do not refuse normal general knowledge questions.',
  'Keep answers polished and premium in tone.',
].join(' ');

const INDEX_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>L'Oréal AI Beauty Assistant</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="/styles.css" />
  </head>
  <body>
    <main class="page-shell">
      <section class="hero">
        <div class="brand-lockup" aria-label="L'Oréal logo">
          <div class="brand-mark">L</div>
          <div>
            <p class="eyebrow">L'Oréal Paris</p>
            <h1>AI Beauty Assistant</h1>
          </div>
        </div>
        <p class="hero-copy">
          Ask about skincare, makeup, haircare, and L'Oréal routines. The assistant stays focused on the brand and keeps your API key routed through Cloudflare Worker.
        </p>
        <div class="hero-pills" aria-label="Suggested topics">
          <button type="button" data-suggest="Recommend a skincare routine for dry skin using L'Oréal products.">Dry skin routine</button>
          <button type="button" data-suggest="Help me choose a L'Oréal foundation shade and finish.">Foundation match</button>
          <button type="button" data-suggest="Build a simple L'Oréal haircare routine for frizz control.">Haircare routine</button>
        </div>
      </section>

      <section class="chat-card" aria-label="Chat conversation">
        <div class="chat-head">
          <span>Conversation</span>
          <span class="chat-status" id="status">Ready</span>
        </div>

        <div class="transcript" id="transcript">
          <article class="system-note">
            <p>Try asking for a product recommendation or a routine. Unrelated questions will be refused.</p>
          </article>
        </div>

        <form class="composer" id="composer">
          <label class="sr-only" for="question">Your question</label>
          <textarea id="question" name="question" rows="2" placeholder="Ask about L'Oréal products or routines"></textarea>
          <div class="composer-actions">
            <p class="hint">The assistant remembers the conversation during this session.</p>
            <button type="submit" id="send">Send</button>
          </div>
        </form>
      </section>
    </main>

    <script src="/app.js" type="module"></script>
  </body>
</html>`;

const STYLES_CSS = `:root {
  color-scheme: light;
  --bg: #f4efe7;
  --panel: rgba(255, 251, 246, 0.9);
  --panel-strong: #fffaf4;
  --ink: #101010;
  --muted: #635a52;
  --gold: #b48a3c;
  --gold-soft: rgba(180, 138, 60, 0.16);
  --shadow: 0 30px 90px rgba(20, 16, 11, 0.16);
  --border: rgba(16, 16, 16, 0.09);
}

* {
  box-sizing: border-box;
}

html, body {
  min-height: 100%;
}

body {
  margin: 0;
  font-family: 'Georgia', 'Times New Roman', serif;
  color: var(--ink);
  background:
    radial-gradient(circle at top left, rgba(180, 138, 60, 0.18), transparent 28%),
    radial-gradient(circle at right 20%, rgba(16, 16, 16, 0.08), transparent 22%),
    linear-gradient(180deg, #fbf7f0 0%, #f4efe7 54%, #efe6da 100%);
}

body::before {
  content: '';
  position: fixed;
  inset: 0;
  pointer-events: none;
  background-image: linear-gradient(rgba(16, 16, 16, 0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(16, 16, 16, 0.025) 1px, transparent 1px);
  background-size: 42px 42px;
  mask-image: radial-gradient(circle at center, black, transparent 88%);
}

.page-shell {
  width: min(1180px, calc(100% - 32px));
  margin: 0 auto;
  padding: 28px 0 36px;
  display: grid;
  gap: 22px;
  grid-template-columns: 1.02fr 0.98fr;
  align-items: stretch;
}

.hero,
.chat-card {
  position: relative;
  border: 1px solid var(--border);
  border-radius: 30px;
  backdrop-filter: blur(16px);
  background: var(--panel);
  box-shadow: var(--shadow);
}

.hero {
  padding: 34px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 680px;
  overflow: hidden;
}

.hero::after {
  content: '';
  position: absolute;
  inset: auto -120px -120px auto;
  width: 340px;
  height: 340px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(180, 138, 60, 0.26), transparent 66%);
  pointer-events: none;
}

.brand-lockup {
  display: inline-flex;
  align-items: center;
  gap: 16px;
}

.brand-mark {
  width: 56px;
  height: 56px;
  border-radius: 18px;
  display: grid;
  place-items: center;
  color: #fffaf4;
  background: linear-gradient(145deg, #16110d, #b48a3c);
  font: 700 28px/1 'Georgia', serif;
  letter-spacing: -0.04em;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18);
}

.eyebrow {
  margin: 0 0 5px;
  text-transform: uppercase;
  letter-spacing: 0.3em;
  font: 700 12px/1.2 Arial, Helvetica, sans-serif;
  color: var(--gold);
}

h1 {
  margin: 0;
  font-size: clamp(2.8rem, 5vw, 4.8rem);
  line-height: 0.95;
  letter-spacing: -0.05em;
}

.hero-copy {
  max-width: 28ch;
  margin: 28px 0 0;
  font: 400 1.06rem/1.7 Arial, Helvetica, sans-serif;
  color: var(--muted);
}

.hero-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 28px;
}

.hero-pills button,
.composer button {
  border: 0;
  border-radius: 999px;
  cursor: pointer;
  font: 700 0.94rem/1 Arial, Helvetica, sans-serif;
  transition: transform 160ms ease, box-shadow 160ms ease, background 160ms ease;
}

.hero-pills button {
  padding: 12px 18px;
  color: var(--ink);
  background: rgba(255, 251, 246, 0.88);
  border: 1px solid rgba(180, 138, 60, 0.22);
}

.hero-pills button:hover,
.hero-pills button:focus-visible,
.composer button:hover,
.composer button:focus-visible {
  transform: translateY(-1px);
  box-shadow: 0 10px 24px rgba(16, 16, 16, 0.14);
}

.chat-card {
  padding: 22px;
  display: grid;
  grid-template-rows: auto 1fr auto;
  min-height: 680px;
}

.chat-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 4px 16px;
  font: 700 0.84rem/1 Arial, Helvetica, sans-serif;
  text-transform: uppercase;
  letter-spacing: 0.18em;
  color: var(--muted);
}

.chat-status {
  color: var(--gold);
}

.transcript {
  border-radius: 22px;
  padding: 10px;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.system-note {
  margin: 0;
  padding: 18px 20px;
  border-radius: 20px;
  background: rgba(180, 138, 60, 0.08);
  color: var(--muted);
  border: 1px solid rgba(180, 138, 60, 0.14);
  font: 400 0.98rem/1.55 Arial, Helvetica, sans-serif;
}

.turn {
  display: grid;
  gap: 10px;
}

.bubble {
  max-width: 92%;
  border-radius: 22px;
  padding: 16px 18px;
  white-space: pre-wrap;
  word-break: break-word;
  font: 400 1rem/1.6 Arial, Helvetica, sans-serif;
  border: 1px solid transparent;
}

.bubble.user {
  justify-self: end;
  background: linear-gradient(145deg, #16110d, #2c241d);
  color: #fffaf4;
  border-top-right-radius: 8px;
}

.bubble.assistant {
  justify-self: start;
  background: var(--panel-strong);
  border-color: rgba(16, 16, 16, 0.08);
  border-top-left-radius: 8px;
}

.bubble .label {
  display: block;
  margin-bottom: 6px;
  font: 700 0.76rem/1 Arial, Helvetica, sans-serif;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: var(--gold);
}

.bubble.user .label {
  color: rgba(255, 250, 244, 0.75);
}

.composer {
  margin-top: 14px;
  padding: 16px 4px 0;
  border-top: 1px solid rgba(16, 16, 16, 0.08);
}

.composer textarea {
  width: 100%;
  resize: vertical;
  min-height: 74px;
  max-height: 180px;
  padding: 18px 18px 16px;
  border-radius: 22px;
  border: 1px solid rgba(16, 16, 16, 0.12);
  outline: none;
  background: rgba(255, 255, 255, 0.9);
  color: var(--ink);
  font: 400 1rem/1.55 Arial, Helvetica, sans-serif;
}

.composer textarea:focus {
  border-color: rgba(180, 138, 60, 0.58);
  box-shadow: 0 0 0 4px rgba(180, 138, 60, 0.14);
}

.composer-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  margin-top: 12px;
}

.hint {
  margin: 0;
  font: 400 0.9rem/1.45 Arial, Helvetica, sans-serif;
  color: var(--muted);
}

.composer button {
  padding: 13px 22px;
  color: #fffaf4;
  background: linear-gradient(145deg, #16110d, #b48a3c);
}

.composer button[disabled] {
  opacity: 0.65;
  cursor: progress;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}

@media (max-width: 980px) {
  .page-shell {
    grid-template-columns: 1fr;
  }

  .hero,
  .chat-card {
    min-height: auto;
  }
}

@media (max-width: 640px) {
  .page-shell {
    width: min(100% - 18px, 1180px);
    padding: 10px 0 18px;
  }

  .hero,
  .chat-card {
    border-radius: 22px;
  }

  .hero,
  .chat-card {
    padding: 18px;
  }

  .composer-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .composer button {
    width: 100%;
  }

  .bubble {
    max-width: 100%;
  }
}`;

const APP_JS = `const transcript = document.getElementById('transcript');
const composer = document.getElementById('composer');
const questionInput = document.getElementById('question');
const status = document.getElementById('status');
const sendButton = document.getElementById('send');
const suggestionButtons = document.querySelectorAll('[data-suggest]');

const conversation = [];

function escapeDisplay(text) {
  return String(text || '').trim();
}

function setStatus(text) {
  status.textContent = text;
}

function scrollToBottom() {
  transcript.scrollTop = transcript.scrollHeight;
}

function createBubble(role, text, label) {
  const bubble = document.createElement('div');
  bubble.className = 'bubble ' + role;

  if (label) {
    const title = document.createElement('span');
    title.className = 'label';
    title.textContent = label;
    bubble.appendChild(title);
  }

  const body = document.createElement('div');
  body.textContent = text;
  bubble.appendChild(body);

  return bubble;
}

function appendTurn(userText, assistantText, assistantLabel) {
  const turn = document.createElement('article');
  turn.className = 'turn';

  turn.appendChild(createBubble('user', userText, 'You'));
  turn.appendChild(createBubble('assistant', assistantText, assistantLabel || 'L\'Oréal Assistant'));

  transcript.appendChild(turn);
  scrollToBottom();
  return turn.lastElementChild;
}

function seedSuggestion(text) {
  questionInput.value = text;
  questionInput.focus();
}

suggestionButtons.forEach((button) => {
  button.addEventListener('click', () => seedSuggestion(button.dataset.suggest || ''));
});

composer.addEventListener('submit', async (event) => {
  event.preventDefault();

  const userQuestion = escapeDisplay(questionInput.value);
  if (!userQuestion) {
    questionInput.focus();
    return;
  }

  conversation.push({ role: 'user', content: userQuestion });
  const assistantBubble = appendTurn(userQuestion, 'Thinking...', 'Drafting response');
  questionInput.value = '';
  questionInput.focus();

  const currentMessages = conversation.slice(-12);

  sendButton.disabled = true;
  questionInput.disabled = true;
  setStatus('Consulting OpenAI');

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: userQuestion, messages: currentMessages }),
    });

    const rawResponse = await response.text();
    const payload = rawResponse ? JSON.parse(rawResponse) : {};

    if (!response.ok) {
      throw new Error(payload.error || payload.answer || 'Unable to reach the assistant right now.');
    }

    const assistantText = escapeDisplay(payload.answer || 'I could not generate a response.');
    assistantBubble.lastElementChild.textContent = assistantText;
    assistantBubble.firstElementChild.textContent = 'L\'Oréal Assistant';
    conversation.push({ role: 'assistant', content: assistantText });
    setStatus('Ready');
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Something went wrong.';
    assistantBubble.lastElementChild.textContent = message;
    assistantBubble.firstElementChild.textContent = 'Error';
    assistantBubble.parentElement.classList.add('error');
    setStatus('Check API key');
  } finally {
    sendButton.disabled = false;
    questionInput.disabled = false;
    scrollToBottom();
  }
});

questionInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    composer.requestSubmit();
  }
});
`;

function withHeaders(contentType) {
  return {
    'content-type': `${contentType}; charset=utf-8`,
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer',
    'x-frame-options': 'DENY',
  };
}

function json(status, data) {
  return new Response(JSON.stringify(data), {
    status,
    headers: withHeaders('application/json'),
  });
}

function text(status, body, contentType) {
  return new Response(body, {
    status,
    headers: withHeaders(contentType),
  });
}

function normalizeMessages(messages) {
  if (!Array.isArray(messages)) {
    return [];
  }

  return messages
    .filter((message) => message && (message.role === 'user' || message.role === 'assistant') && typeof message.content === 'string')
    .map((message) => ({
      role: message.role,
      content: message.content.trim(),
    }))
    .filter((message) => message.content.length > 0)
    .slice(-12);
}

function extractLastUserMessage(messages) {
  return [...messages].reverse().find((message) => message.role === 'user')?.content || '';
}

function classifyQuestion(question) {
  const lowerQuestion = question.toLowerCase();

  if (!/l'or[eé]al|loreal|skincare|skin|foundation|makeup|hair|haircare|serum|moisturizer|cleanser|spf|routine|shade|frizz|curl|shampoo|conditioner/.test(lowerQuestion)) {
    return 'unrelated';
  }

  if (/foundation|shade|match|concealer|coverage|base|finish/.test(lowerQuestion)) {
    return 'makeup';
  }

  if (/hair|haircare|frizz|dry ends|shampoo|conditioner|mask|curl|split ends/.test(lowerQuestion)) {
    return 'haircare';
  }

  if (/skin|skincare|dry|oily|sensitive|acne|serum|moisturizer|spf|cleanser|toner/.test(lowerQuestion)) {
    return 'skincare';
  }

  return 'beauty';
}

function buildContextSummary(messages) {
  const recent = messages.slice(-6);

  return recent
    .map((message) => `${message.role === 'user' ? 'User' : 'Assistant'}: ${message.content}`)
    .join('\n');
}

function buildSkincareRecommendation(question) {
  const lowerQuestion = question.toLowerCase();
  const drySkin = /dry|dehydrated|tight|flaky/.test(lowerQuestion);
  const sensitiveSkin = /sensitive|irritated|red|reactive/.test(lowerQuestion);
  const acneSkin = /acne|breakout|blemish|spot/.test(lowerQuestion);

  const routineParts = [];

  if (drySkin) {
    routineParts.push('Start with a gentle hydrating cleanser that does not strip the skin.');
    routineParts.push('Add a serum with hyaluronic acid or glycerin to pull in moisture.');
    routineParts.push('Use a richer moisturizer with ceramides or squalane, then SPF every morning.');
    routineParts.push('At night, layer moisturizer a little more generously and skip strong exfoliants on very dry days.');
  } else if (acneSkin) {
    routineParts.push('Use a gentle cleanser, a lightweight non-comedogenic moisturizer, and daily SPF.');
    routineParts.push('If you want treatment, add salicylic acid or niacinamide slowly, not all at once.');
  } else if (sensitiveSkin) {
    routineParts.push('Choose a fragrance-light, gentle cleanser and keep the routine simple.');
    routineParts.push('Look for barrier-supporting ingredients like ceramides, glycerin, and niacinamide in low amounts.');
    routineParts.push('Patch test new products and avoid strong acids until your skin is calm.');
  } else {
    routineParts.push('Use a gentle cleanser, a treatment serum that matches your main concern, a moisturizer, and SPF in the morning.');
    routineParts.push('If you want, tell me your skin type and I can narrow it to a tighter routine.');
  }

  return routineParts.join(' ');
}

function buildBeautyRecommendation(question, topic) {
  const lowerQuestion = question.toLowerCase();

  if (topic === 'skincare') {
    return buildSkincareRecommendation(question);
  }

  if (topic === 'makeup') {
    if (/dry|dehydrated/.test(lowerQuestion)) {
      return 'For dry skin, choose a hydrating or radiant foundation, prep with moisturizer, and avoid matte-heavy base products. A glowy finish usually looks smoother than a flat matte finish on dry skin.';
    }

    return 'For foundation, match undertone first, then decide on coverage and finish. A natural or radiant base is usually easier to wear if you want skin to look fresh and polished.';
  }

  if (topic === 'haircare') {
    if (/frizz|dry|damaged/.test(lowerQuestion)) {
      return 'For dry or frizzy hair, use a moisturizing shampoo, a rich conditioner, and a weekly mask. Add a leave-in cream or serum on mid-lengths and ends for smoother definition.';
    }

    return 'For haircare, keep the routine simple: cleanse, condition, then treat based on your texture or damage level. If you want, I can tailor it to curly, straight, color-treated, or frizzy hair.';
  }

  return buildSkincareRecommendation(question);
}

function isGenericAssistantReply(answer) {
  const lowerAnswer = answer.toLowerCase();
  return /i can help with that|ask me again|a bit more detail|direct answer|general questions|beauty recommendations/.test(lowerAnswer);
}

function buildLocalAnswer(question) {
  const topic = classifyQuestion(question);
  return buildBeautyRecommendation(question, topic);
}

function buildFallbackResponse(messages) {
  const lastUserMessage = extractLastUserMessage(messages);
  const topic = classifyQuestion(lastUserMessage);

  if (topic === 'unrelated') {
    return "I can answer general questions as well as beauty ones. If you want, ask me again and I'll give you a direct, practical answer.";
  }

  return buildLocalAnswer(lastUserMessage);
}

function safeJsonParse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function readResponseText(response) {
  const text = await response.text();
  const json = safeJsonParse(text);
  return { text, json };
}

function buildSystemPrompt(topic) {
  const topicInstructions = {
    unrelated: 'Respond helpfully to the user\'s general question instead of refusing it.',
    beauty: 'Respond with a broad beauty answer focused on L\'Oréal products and routines when relevant.',
    skincare: 'Focus on skincare routines, skin concerns, ingredients, and product layering.',
    makeup: 'Focus on makeup shade matching, coverage, finish, and complexion products.',
    haircare: 'Focus on haircare routines, scalp, texture, frizz, and treatment products.',
  };

  return [
    SYSTEM_PROMPT,
    `The current topic is: ${topic}.`,
    topicInstructions[topic] || topicInstructions.beauty,
    'Use the conversation history only as context; answer the latest user question directly.',
    'If the user asks for a recommendation, give a concise recommendation and one follow-up question when needed.',
    'Do not repeat the question back unless it improves clarity.',
  ].join(' ');
}

async function handleChat(request, env) {
  if (request.method !== 'POST') {
    return json(405, { error: 'Method not allowed.' });
  }

  let payload;

  try {
    payload = await request.json();
  } catch {
    return json(400, { error: 'Invalid JSON body.' });
  }

  const messages = normalizeMessages(payload.messages);
  const explicitQuestion = typeof payload.question === 'string' ? payload.question.trim() : '';
  const lastUserMessage = explicitQuestion || extractLastUserMessage(messages);

  if (!lastUserMessage) {
    return json(400, { error: 'Please send a question.' });
  }

  const topic = classifyQuestion(lastUserMessage);

  if (!env.OPENAI_API_KEY) {
    return json(200, { answer: buildFallbackResponse(messages.length ? messages : [{ role: 'user', content: lastUserMessage }]), mode: 'fallback' });
  }

  const model = typeof env.OPENAI_MODEL === 'string' && env.OPENAI_MODEL.trim() ? env.OPENAI_MODEL.trim() : 'gpt-4o-mini';
  const contextSummary = buildContextSummary(messages);

  const upstream = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${env.OPENAI_API_KEY}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model,
      temperature: 0.35,
      max_tokens: 360,
      messages: [
        { role: 'system', content: buildSystemPrompt(topic) },
        { role: 'system', content: `Conversation context:\n${contextSummary || 'No earlier context.'}` },
        ...messages,
        { role: 'user', content: lastUserMessage },
      ],
    }),
  });

  const upstreamBody = await readResponseText(upstream);
  const upstreamData = upstreamBody.json;

  if (!upstream.ok) {
    const errorMessage = upstreamData?.error?.message || upstreamBody.text || 'OpenAI request failed.';
    return json(200, { answer: buildFallbackResponse(messages.length ? messages : [{ role: 'user', content: lastUserMessage }]), mode: 'fallback', error: errorMessage });
  }

  const answer = upstreamData?.choices?.[0]?.message?.content?.trim();

  if (!answer) {
    return json(200, { answer: buildFallbackResponse(messages.length ? messages : [{ role: 'user', content: lastUserMessage }]), mode: 'fallback', error: 'OpenAI returned an empty response.' });
  }

  if (isGenericAssistantReply(answer)) {
    return json(200, { answer: buildFallbackResponse(messages.length ? messages : [{ role: 'user', content: lastUserMessage }]), mode: 'fallback', error: 'OpenAI returned a generic response.' });
  }

  return json(200, { answer, mode: 'openai', topic });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === 'GET' && url.pathname === '/') {
      return text(200, INDEX_HTML, 'text/html');
    }

    if (request.method === 'GET' && url.pathname === '/styles.css') {
      return text(200, STYLES_CSS, 'text/css');
    }

    if (request.method === 'GET' && url.pathname === '/app.js') {
      return text(200, APP_JS, 'application/javascript');
    }

    if (url.pathname === '/api/chat') {
      return handleChat(request, env);
    }

    return json(404, { error: 'Not found.' });
  },
};