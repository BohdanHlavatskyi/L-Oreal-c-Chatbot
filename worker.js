const SYSTEM_PROMPT = [
  'You are a direct, practical, helpful general-purpose assistant for L\'Oréal\'s chatbot experience.',
  'Answer the user\'s question plainly and confidently, even when it is not about beauty.',
  'When the question is about beauty, skincare, makeup, haircare, products, ingredients, routines, or shade matching, give practical and relevant advice with enough detail to be useful.',
  'When the question is outside beauty, answer in the same direct way: be accurate, specific, and useful without steering away from the topic.',
  'If you are uncertain, say so briefly and ask one clarifying question or give the most likely interpretation.',
  'Do not over-qualify answers or hide behind brand restrictions unless the user explicitly asks for it.',
  'Keep answers polished, conversational, and premium in tone.',
].join(' ');

const INDEX_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>L'Oréal AI Routine Studio</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <main class="page-shell">
      <section class="catalog-panel" aria-labelledby="studio-title">
        <header class="hero">
          <div class="hero-topline">
            <div class="brand-lockup" aria-label="L'Oréal logo">
              <div class="brand-mark">L</div>
              <div>
                <p class="eyebrow">L'Oréal Paris</p>
                <h1 id="studio-title">AI Routine Studio</h1>
              </div>
            </div>
            <button class="ghost-button" type="button" id="rtlToggle" aria-pressed="false">RTL</button>
          </div>
          <p class="hero-copy">
            Select products, generate a routine, and keep asking follow-up questions. The assistant runs through a Cloudflare Worker so your API key stays private.
          </p>
          <div class="hero-pills" aria-label="Suggested prompts">
            <button type="button" data-suggest="Build a morning routine for dry skin using the selected products.">Dry skin routine</button>
            <button type="button" data-suggest="Help me mix skincare and makeup products into one polished routine.">Routine mix</button>
            <button type="button" data-suggest="What should I change if my hair feels frizzy and brittle?">Hair repair</button>
          </div>
        </header>

        <section class="product-lab" aria-labelledby="product-lab-title">
          <div class="product-toolbar">
            <div>
              <p class="eyebrow">Product Lab</p>
              <h2 id="product-lab-title">Choose products and shape the routine</h2>
            </div>
            <label class="search-field" for="productSearch">
              <span class="sr-only">Search products</span>
              <input id="productSearch" type="search" placeholder="Search by name or keyword" autocomplete="off" />
            </label>
          </div>

          <div class="filter-row" id="categoryFilters" aria-label="Product categories">
            <button type="button" class="filter-chip is-active" data-category="all">All</button>
            <button type="button" class="filter-chip" data-category="skincare">Skincare</button>
            <button type="button" class="filter-chip" data-category="makeup">Makeup</button>
            <button type="button" class="filter-chip" data-category="haircare">Haircare</button>
            <button type="button" class="filter-chip" data-category="spf">SPF</button>
          </div>

          <section class="selected-tray" aria-labelledby="selected-products-title">
            <div class="selected-tray-head">
              <div>
                <p class="eyebrow">Selection</p>
                <h3 id="selected-products-title">Selected products</h3>
              </div>
              <button class="text-button" type="button" id="clearSelected">Clear all</button>
            </div>
            <div id="selectedList" class="selected-list" aria-live="polite"></div>
            <button class="primary-action" type="button" id="generateRoutine">Generate Routine</button>
          </section>

          <div class="product-grid" id="productGrid" aria-live="polite"></div>
        </section>
      </section>

      <section class="chat-card" aria-label="Chat conversation">
        <div class="chat-head">
          <span>Conversation</span>
          <span class="chat-status" id="status">Ready</span>
        </div>

        <div class="transcript" id="transcript">
          <article class="system-note">
            <p>Choose products on the left, generate a routine, then keep the chat going with follow-up questions. Product selections persist after reload.</p>
          </article>
        </div>

        <form class="composer" id="composer">
          <label class="sr-only" for="question">Your question</label>
          <textarea id="question" name="question" rows="2" placeholder="Ask about products, routines, or current beauty guidance"></textarea>
          <div class="composer-actions">
            <p class="hint">The assistant remembers the conversation during this session and can cite current sources when available.</p>
            <button type="submit" id="send">Send</button>
          </div>
        </form>
      </section>
    </main>
    <script src="app.js"></script>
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
  font-family: Georgia, 'Times New Roman', serif;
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
  :root {
    color-scheme: light;
    --bg: #f4efe7;
    --panel: rgba(255, 251, 246, 0.9);
    --panel-strong: #fffaf4;
    --panel-deep: #f4e8d7;
    --ink: #111111;
    --muted: #635a52;
    --gold: #b48a3c;
    --gold-soft: rgba(180, 138, 60, 0.14);
    --gold-strong: #8f6423;
    --shadow: 0 30px 90px rgba(20, 16, 11, 0.16);
    --shadow-soft: 0 14px 30px rgba(16, 16, 16, 0.11);
    --border: rgba(16, 16, 16, 0.09);
  }

  * {
    box-sizing: border-box;
  }

  html,
  body {
    min-height: 100%;
  }

  body {
    margin: 0;
    font-family: 'Manrope', 'Segoe UI', Arial, sans-serif;
    color: var(--ink);
    background:
      radial-gradient(circle at top left, rgba(180, 138, 60, 0.18), transparent 30%),
      radial-gradient(circle at 82% 14%, rgba(16, 16, 16, 0.08), transparent 18%),
      linear-gradient(180deg, #fbf7f0 0%, #f4efe7 54%, #efe6da 100%);
  }

  body::before {
    content: '';
    position: fixed;
    inset: 0;
    pointer-events: none;
    background-image:
      linear-gradient(rgba(16, 16, 16, 0.025) 1px, transparent 1px),
      linear-gradient(90deg, rgba(16, 16, 16, 0.025) 1px, transparent 1px);
    background-size: 42px 42px;
    mask-image: radial-gradient(circle at center, black, transparent 88%);
  }

  button,
  input,
  textarea {
    font: inherit;
  }

  button {
    color: inherit;
  }

  button:focus-visible,
  input:focus-visible,
  textarea:focus-visible {
    outline: 2px solid rgba(180, 138, 60, 0.55);
    outline-offset: 2px;
  }

  .page-shell {
    width: min(1320px, calc(100% - 32px));
    margin: 0 auto;
    padding: 28px 0 36px;
    display: grid;
    gap: 22px;
    grid-template-columns: minmax(0, 1.14fr) minmax(320px, 0.86fr);
    align-items: stretch;
  }

  .catalog-panel,
  .chat-card,
  .hero,
  .product-lab {
    position: relative;
  }

  .hero,
  .chat-card,
  .product-lab,
  .selected-tray,
  .product-card,
  .system-note,
  .bubble,
  .search-field input,
  .filter-chip,
  .primary-action,
  .ghost-button,
  .text-button,
  .selected-chip {
    border: 1px solid var(--border);
    backdrop-filter: blur(16px);
  }

  .hero,
  .chat-card,
  .product-lab,
  .selected-tray {
    background: var(--panel);
    box-shadow: var(--shadow);
    border-radius: 30px;
  }

  .catalog-panel {
    display: grid;
    gap: 22px;
    align-content: start;
  }

  .hero {
    padding: 34px;
    overflow: hidden;
  }

  .hero::after,
  .product-lab::after {
    content: '';
    position: absolute;
    border-radius: 999px;
    pointer-events: none;
  }

  .hero::after {
    inset: auto -110px -120px auto;
    width: 330px;
    height: 330px;
    background: radial-gradient(circle, rgba(180, 138, 60, 0.26), transparent 66%);
  }

  .product-lab::after {
    inset: 22px auto auto -60px;
    width: 130px;
    height: 130px;
    background: radial-gradient(circle, rgba(16, 16, 16, 0.08), transparent 70%);
  }

  .hero-topline,
  .product-toolbar,
  .selected-tray-head,
  .chat-head,
  .composer-actions,
  .chat-row {
    display: flex;
    gap: 14px;
    align-items: center;
    justify-content: space-between;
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
    font-family: 'Cormorant Garamond', Georgia, serif;
    font-size: 2rem;
    font-weight: 700;
    letter-spacing: -0.04em;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18);
  }

  .eyebrow {
    margin: 0 0 6px;
    text-transform: uppercase;
    letter-spacing: 0.28em;
    font-size: 0.72rem;
    font-weight: 800;
    color: var(--gold);
  }

  h1,
  h2,
  h3 {
    margin: 0;
    font-family: 'Cormorant Garamond', Georgia, serif;
    letter-spacing: -0.03em;
  }

  h1 {
    font-size: clamp(2.8rem, 5vw, 4.9rem);
    line-height: 0.92;
  }

  h2 {
    font-size: clamp(1.8rem, 2.6vw, 2.6rem);
    line-height: 1;
  }

  h3 {
    font-size: 1.42rem;
    line-height: 1;
  }

  .hero-copy {
    max-width: 36ch;
    margin: 28px 0 0;
    color: var(--muted);
    font-size: 1.05rem;
    line-height: 1.75;
  }

  .hero-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 28px;
  }

  .hero-pills button,
  .filter-chip,
  .composer button,
  .ghost-button,
  .text-button,
  .primary-action {
    border-radius: 999px;
    cursor: pointer;
    transition: transform 160ms ease, box-shadow 160ms ease, background 160ms ease, border-color 160ms ease;
  }

  .hero-pills button,
  .ghost-button,
  .text-button {
    background: rgba(255, 251, 246, 0.88);
    border-color: rgba(180, 138, 60, 0.22);
  }

  .hero-pills button {
    padding: 12px 18px;
    font-weight: 700;
    color: var(--ink);
  }

  .ghost-button {
    padding: 10px 14px;
    font-size: 0.78rem;
    font-weight: 800;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--gold-strong);
  }

  .hero-pills button:hover,
  .hero-pills button:focus-visible,
  .filter-chip:hover,
  .filter-chip:focus-visible,
  .primary-action:hover,
  .primary-action:focus-visible,
  .composer button:hover,
  .composer button:focus-visible,
  .ghost-button:hover,
  .ghost-button:focus-visible,
  .text-button:hover,
  .text-button:focus-visible,
  .selected-chip button:hover,
  .selected-chip button:focus-visible,
  .product-card:hover,
  .product-card:focus-visible {
    transform: translateY(-1px);
    box-shadow: 0 14px 26px rgba(16, 16, 16, 0.14);
  }

  .product-lab {
    padding: 24px;
    display: grid;
    gap: 18px;
  }

  .product-toolbar {
    align-items: end;
    flex-wrap: wrap;
  }

  .search-field {
    min-width: min(100%, 320px);
    flex: 1 1 260px;
  }

  .search-field input {
    width: 100%;
    min-height: 48px;
    padding: 0 16px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.82);
    color: var(--ink);
    border-color: rgba(16, 16, 16, 0.12);
  }

  .filter-row {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .filter-chip {
    padding: 10px 14px;
    border: 1px solid rgba(180, 138, 60, 0.18);
    background: rgba(255, 251, 246, 0.92);
    color: var(--muted);
    font-weight: 800;
  }

  .filter-chip.is-active {
    color: var(--ink);
    border-color: rgba(180, 138, 60, 0.5);
    background: linear-gradient(145deg, rgba(255, 251, 246, 0.98), rgba(180, 138, 60, 0.18));
  }

  .selected-tray {
    padding: 18px;
    background: rgba(255, 251, 246, 0.78);
  }

  .selected-tray-head {
    align-items: start;
  }

  .text-button {
    padding: 10px 14px;
    color: var(--muted);
    font-weight: 700;
  }

  .selected-list {
    min-height: 56px;
    margin: 14px 0 16px;
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .selected-chip,
  .product-card,
  .bubble,
  .system-note {
    background: rgba(255, 255, 255, 0.94);
    box-shadow: var(--shadow-soft);
  }

  .selected-chip {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 999px;
    color: var(--ink);
    border-color: rgba(180, 138, 60, 0.24);
  }

  .selected-chip .selected-chip-name {
    font-size: 0.94rem;
    font-weight: 700;
  }

  .selected-chip button {
    border: 0;
    background: transparent;
    cursor: pointer;
    color: var(--gold-strong);
    font-weight: 900;
  }

  .primary-action {
    width: 100%;
    min-height: 52px;
    border: 0;
    padding: 14px 20px;
    color: #fffaf4;
    background: linear-gradient(145deg, #16110d, #b48a3c);
    font-weight: 800;
    letter-spacing: 0.01em;
  }

  .primary-action:disabled,
  .composer button:disabled {
    opacity: 0.7;
    cursor: progress;
  }

  .product-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 14px;
  }

  .product-grid.is-empty {
    min-height: 220px;
  }

  .empty-state {
    grid-column: 1 / -1;
    border: 1px dashed rgba(180, 138, 60, 0.3);
    border-radius: 24px;
    background: rgba(255, 251, 246, 0.72);
    padding: 22px;
    color: var(--muted);
  }

  .product-card {
    position: relative;
    padding: 18px;
    border-radius: 24px;
    display: grid;
    gap: 12px;
    cursor: pointer;
    border-color: rgba(16, 16, 16, 0.08);
    animation: rise 280ms ease both;
  }

  .product-card.is-selected {
    border-color: rgba(180, 138, 60, 0.7);
    background: linear-gradient(180deg, rgba(255, 251, 246, 0.98), rgba(180, 138, 60, 0.1));
    box-shadow: 0 20px 40px rgba(180, 138, 60, 0.16);
  }

  .product-card:hover,
  .product-card:focus-visible {
    border-color: rgba(180, 138, 60, 0.38);
  }

  .product-card-head {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    align-items: start;
  }

  .product-name {
    margin: 0;
    font-size: 1.2rem;
    line-height: 1.08;
  }

  .product-tag,
  .bubble .label,
  .product-body-label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    text-transform: uppercase;
    letter-spacing: 0.14em;
    font-size: 0.72rem;
    font-weight: 800;
  }

  .product-tag {
    padding: 7px 10px;
    border-radius: 999px;
    background: var(--gold-soft);
    color: var(--gold-strong);
  }

  .product-summary {
    margin: 0;
    color: var(--muted);
    font-size: 0.95rem;
    line-height: 1.6;
  }

  .product-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .product-badge {
    border-radius: 999px;
    padding: 8px 10px;
    font-size: 0.76rem;
    font-weight: 800;
    color: var(--gold-strong);
    background: rgba(180, 138, 60, 0.1);
  }

  .product-details-toggle {
    border: 0;
    background: transparent;
    color: var(--gold-strong);
    padding: 0;
    font-weight: 800;
    cursor: pointer;
  }

  .product-description {
    margin: 0;
    padding: 14px;
    border-radius: 18px;
    background: rgba(180, 138, 60, 0.08);
    color: var(--muted);
    font-size: 0.92rem;
    line-height: 1.65;
  }

  .chat-card {
    padding: 22px;
    display: grid;
    grid-template-rows: auto 1fr auto;
    min-height: 760px;
  }

  .chat-head {
    padding: 6px 4px 16px;
    font-size: 0.84rem;
    font-weight: 800;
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
    font-size: 0.98rem;
    line-height: 1.6;
  }

  .turn {
    display: grid;
    gap: 10px;
  }

  .bubble {
    max-width: 92%;
    border-radius: 22px;
    padding: 16px 18px;
    word-break: break-word;
    border-color: transparent;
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
    margin-bottom: 6px;
    color: var(--gold);
  }

  .bubble.user .label {
    color: rgba(255, 250, 244, 0.75);
  }

  .bubble-body {
    white-space: pre-wrap;
    font-size: 1rem;
    line-height: 1.65;
  }

  .bubble-sources {
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid rgba(16, 16, 16, 0.08);
  }

  .bubble-sources-title {
    margin: 0 0 10px;
    font-size: 0.74rem;
    font-weight: 900;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--gold-strong);
  }

  .source-list {
    margin: 0;
    padding-left: 18px;
    display: grid;
    gap: 8px;
  }

  .source-list a {
    color: var(--gold-strong);
    font-weight: 700;
    text-decoration-thickness: 1px;
    text-underline-offset: 3px;
  }

  .source-list small {
    display: block;
    color: var(--muted);
    margin-top: 2px;
  }

  .composer {
    margin-top: 14px;
    padding: 16px 4px 0;
    border-top: 1px solid rgba(16, 16, 16, 0.08);
  }

  .composer textarea {
    width: 100%;
    resize: vertical;
    min-height: 86px;
    max-height: 180px;
    padding: 18px 18px 16px;
    border-radius: 22px;
    border: 1px solid rgba(16, 16, 16, 0.12);
    outline: none;
    background: rgba(255, 255, 255, 0.92);
    color: var(--ink);
    font-size: 1rem;
    line-height: 1.55;
  }

  .composer textarea::placeholder,
  .search-field input::placeholder {
    color: rgba(99, 90, 82, 0.7);
  }

  .composer textarea:focus,
  .search-field input:focus {
    border-color: rgba(180, 138, 60, 0.58);
    box-shadow: 0 0 0 4px rgba(180, 138, 60, 0.14);
  }

  .composer-actions {
    margin-top: 12px;
    align-items: center;
  }

  .hint {
    margin: 0;
    font-size: 0.9rem;
    line-height: 1.45;
    color: var(--muted);
  }

  .composer button {
    padding: 13px 22px;
    border: 0;
    color: #fffaf4;
    background: linear-gradient(145deg, #16110d, #b48a3c);
    font-weight: 800;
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

  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(8px);
    }

    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  body[dir='rtl'] .page-shell,
  body.rtl .page-shell {
    direction: rtl;
  }

  body[dir='rtl'] .product-grid,
  body[dir='rtl'] .selected-list,
  body[dir='rtl'] .filter-row,
  body[dir='rtl'] .hero-topline,
  body[dir='rtl'] .chat-card,
  body[dir='rtl'] .composer,
  body[dir='rtl'] .transcript,
  body.rtl .product-grid,
  body.rtl .selected-list,
  body.rtl .filter-row,
  body.rtl .hero-topline,
  body.rtl .chat-card,
  body.rtl .composer,
  body.rtl .transcript {
    direction: rtl;
  }

  body[dir='rtl'] .bubble.user,
  body.rtl .bubble.user {
    justify-self: start;
    border-top-right-radius: 22px;
    border-top-left-radius: 8px;
  }

  body[dir='rtl'] .bubble.assistant,
  body.rtl .bubble.assistant {
    justify-self: end;
    border-top-left-radius: 22px;
    border-top-right-radius: 8px;
  }

  body[dir='rtl'] .selected-chip,
  body.rtl .selected-chip,
  body[dir='rtl'] .product-card,
  body.rtl .product-card {
    text-align: right;
  }

  @media (max-width: 1080px) {
    .page-shell {
      grid-template-columns: 1fr;
    }

    .chat-card {
      min-height: 680px;
    }
  }

  @media (max-width: 720px) {
    .page-shell {
      width: min(100% - 18px, 1320px);
      padding: 10px 0 18px;
    }

    .hero,
    .product-lab,
    .selected-tray,
    .chat-card {
      border-radius: 22px;
    }

    .hero,
    .product-lab,
    .chat-card {
      padding: 18px;
    }

    .selected-tray {
      padding: 16px;
    }

    .chat-card {
      min-height: auto;
    }

    .composer-actions,
    .hero-topline,
    .product-toolbar,
    .selected-tray-head {
      flex-direction: column;
      align-items: stretch;
    }

    .composer button,
    .primary-action,
    .ghost-button,
    .text-button {
      width: 100%;
    }

    .bubble {
      max-width: 100%;
    }

    .search-field {
      min-width: 100%;
    }
  }`;

const APP_JS = `const transcript = document.getElementById('transcript');
const composer = document.getElementById('composer');
const questionInput = document.getElementById('question');
const status = document.getElementById('status');
const sendButton = document.getElementById('send');
const rtlToggle = document.getElementById('rtlToggle');
const productSearch = document.getElementById('productSearch');
const productGrid = document.getElementById('productGrid');
const categoryFilters = document.getElementById('categoryFilters');
const selectedList = document.getElementById('selectedList');
const clearSelectedButton = document.getElementById('clearSelected');
const generateRoutineButton = document.getElementById('generateRoutine');
const suggestionButtons = document.querySelectorAll('[data-suggest]');

const STORAGE_KEYS = {
  selectedProducts: 'loreal.selectedProducts',
  rtl: 'loreal.rtl',
};

const PRODUCT_CATALOG = [
  {
    id: 'revitalift-serum',
    name: 'Revitalift Hyaluronic Acid Serum',
    category: 'skincare',
    badge: 'Hydration',
    description: 'A hydration-focused serum for plumping, layering under moisturizer, and softening the look of dry or tired skin.',
    keywords: ['hyaluronic acid', 'hydration', 'dry skin', 'serum', 'plump'],
    howToUse: 'Apply after cleansing and before moisturizer.',
    url: 'https://www.lorealparisusa.com/beauty-magazine/skincare/skin-care-essentials/hyaluronic-acid-skincare',
    imageUrl: 'https://www.lorealparisusa.com/-/media/project/loreal/brand-sites/oap/americas/us/products/skin-care/face-serums/revitalift-triple-power-age-defying-serum/071249703212-t1.png',
  },
  {
    id: 'uv-defender',
    name: 'UV Defender Invisible Fluid SPF 50+',
    category: 'spf',
    badge: 'SPF',
    description: 'A daily sunscreen step that helps protect skin while staying lightweight under makeup or on bare skin.',
    keywords: ['spf', 'sun protection', 'uv', 'daily protection', 'sunscreen'],
    howToUse: 'Use as the last step in the morning routine.',
    url: 'https://www.lorealparisusa.com/beauty-magazine/skincare/sun-care',
    imageUrl: 'https://www.lorealparisusa.com/-/media/project/loreal/brand-sites/oap/americas/us/products/skin-care/facial-moisturizers/revitalift-derm-intensives-broad-spectrum-spf-50-invisible-uv-fluid/071249683491-t1.png',
  },
  {
    id: 'glycolic-gloss-shampoo',
    name: 'Elvive Glycolic Gloss Shampoo',
    category: 'haircare',
    badge: 'Haircare',
    description: 'A shine-focused cleanser for hair that feels dull, rough, or weighed down and needs a smoother finish.',
    keywords: ['shine', 'gloss', 'hair', 'shampoo', 'smooth'],
    howToUse: 'Use on wet hair before conditioner or a treatment mask.',
    url: 'https://www.lorealparisusa.com/hair-care',
    imageUrl: 'https://www.lorealparisusa.com/-/media/project/loreal/brand-sites/oap/americas/us/products/hair-care/shampoo/elvive-glycolic-gloss-shampoo/071249700853-t1.png',
  },
  {
    id: 'dream-lengths-mask',
    name: 'Elvive Dream Lengths Mask',
    category: 'haircare',
    badge: 'Repair',
    description: 'A richer mask for lengths and ends that need softness, smoother texture, and less breakage from styling.',
    keywords: ['mask', 'damaged hair', 'dry ends', 'repair', 'lengths'],
    howToUse: 'Use once or twice weekly after shampoo.',
    url: 'https://www.lorealparisusa.com/hair-care/hair-care-treatments',
    imageUrl: 'https://www.lorealparisusa.com/-/media/project/loreal/brand-sites/oap/americas/us/products/hair-care/hair-treatments/elvive-dream-lengths-no-haircut-cream-leave-in-conditioner/20-03-25/071249384466_t1-new.png',
  },
  {
    id: 'true-match-foundation',
    name: 'True Match Super-Blendable Foundation',
    category: 'makeup',
    badge: 'Base',
    description: 'A flexible complexion base for shade matching, natural finish, and everyday wear.',
    keywords: ['foundation', 'shade match', 'coverage', 'base', 'finish'],
    howToUse: 'Apply after skin prep and blend from the center outward.',
    url: 'https://www.lorealparisusa.com/makeup/face/foundation',
    imageUrl: 'https://www.lorealparisusa.com/-/media/project/loreal/brand-sites/oap/americas/us/products/makeup/face/foundation-makeup/true-match-hyaluron-tinted-balm-foundation/3600524254056/3600524254056-t1-v2.png',
  },
  {
    id: 'infallible-concealer',
    name: 'Infallible Full Wear Concealer',
    category: 'makeup',
    badge: 'Coverage',
    description: 'A higher-coverage concealer for brightening, spot concealing, and finishing a base routine.',
    keywords: ['concealer', 'coverage', 'brighten', 'spot', 'infallible'],
    howToUse: 'Tap onto targeted areas after foundation or use alone for spot coverage.',
    url: 'https://www.lorealparisusa.com/makeup/face/concealer',
    imageUrl: 'https://www.lorealparisusa.com/-/media/project/loreal/brand-sites/oap/americas/us/products/makeup/face/concealer/infallible-full-wear-concealer-waterproof-full-coverage/320-porcelain/image_05-07-2024/071249382394-t1.png',
  },
  {
    id: 'telescopic-mascara',
    name: 'Telescopic Lift Mascara',
    category: 'makeup',
    badge: 'Eyes',
    description: 'A lash-defining mascara for finishing the routine with lift, separation, and sharper eye definition.',
    keywords: ['mascara', 'lift', 'lashes', 'eyes', 'definition'],
    howToUse: 'Sweep from roots to tips after complexion products are set.',
    url: 'https://www.lorealparisusa.com/makeup/eye/mascara',
    imageUrl: 'https://www.lorealparisusa.com/-/media/project/loreal/brand-sites/oap/americas/us/products/makeup/eye/mascara/telescopic-original-mascara/black/image_03-06-2026/071249104729-t1.png',
  },
];

const conversation = [];
const state = {
  searchTerm: '',
  category: 'all',
  selectedIds: loadSelectedProductIds(),
  rtl: loadBooleanSetting(STORAGE_KEYS.rtl, false),
};

function loadSelectedProductIds() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.selectedProducts);
    const parsed = raw ? JSON.parse(raw) : [];

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(function (id) {
      return typeof id === 'string' && PRODUCT_CATALOG.some(function (product) {
        return product.id === id;
      });
    });
  } catch {
    return [];
  }
}

function loadBooleanSetting(key, fallback) {
  try {
    const value = window.localStorage.getItem(key);
    if (value === null) {
      return fallback;
    }

    return value === 'true';
  } catch {
    return fallback;
  }
}

function persistSelectedProductIds() {
  try {
    window.localStorage.setItem(STORAGE_KEYS.selectedProducts, JSON.stringify(state.selectedIds));
  } catch {
    return;
  }
}

function persistBooleanSetting(key, value) {
  try {
    window.localStorage.setItem(key, value ? 'true' : 'false');
  } catch {
    return;
  }
}

function getSelectedProducts() {
  return state.selectedIds
    .map(function (id) {
      return PRODUCT_CATALOG.find(function (product) {
        return product.id === id;
      });
    })
    .filter(Boolean);
}

function getChatEndpoint() {
  const workerUrl = typeof window.WORKER_URL === 'string' ? window.WORKER_URL.replace(/\/$/, '') : '';
  return workerUrl ? workerUrl + '/api/chat' : '/api/chat';
}

function setStatus(text) {
  status.textContent = text;
}

function scrollToBottom() {
  transcript.scrollTop = transcript.scrollHeight;
}

function escapeDisplay(text) {
  return String(text || '').trim();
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
  body.className = 'bubble-body';
  body.textContent = text;
  bubble.appendChild(body);

  return bubble;
}

function createSourcesNode(citations) {
  const container = document.createElement('div');
  container.className = 'bubble-sources';

  const heading = document.createElement('p');
  heading.className = 'bubble-sources-title';
  heading.textContent = 'Sources';
  container.appendChild(heading);

  const list = document.createElement('ol');
  list.className = 'source-list';

  citations.forEach(function (citation) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = citation.url;
    link.target = '_blank';
    link.rel = 'noreferrer noopener';
    link.textContent = citation.title || citation.url;
    item.appendChild(link);

    if (citation.snippet) {
      const snippet = document.createElement('small');
      snippet.textContent = citation.snippet;
      item.appendChild(snippet);
    }

    list.appendChild(item);
  });

  container.appendChild(list);
  return container;
}

function setBubbleContent(bubble, text, citations) {
  const body = bubble.querySelector('.bubble-body');
  body.textContent = text;

  const existingSources = bubble.querySelector('.bubble-sources');
  if (existingSources) {
    existingSources.remove();
  }

  if (Array.isArray(citations) && citations.length > 0) {
    bubble.appendChild(createSourcesNode(citations));
  }
}

function appendTurn(userText, assistantText, assistantLabel) {
  const turn = document.createElement('article');
  turn.className = 'turn';

  turn.appendChild(createBubble('user', userText, 'You'));
  const assistantBubble = createBubble('assistant', assistantText, assistantLabel || "L'Oréal Assistant");
  turn.appendChild(assistantBubble);

  transcript.appendChild(turn);
  scrollToBottom();
  return assistantBubble;
}

function classifyQuestion(question) {
  const lower = question.toLowerCase();

  if (/foundation|shade|match|concealer|coverage|base|finish/.test(lower)) {
    return 'makeup';
  }

  if (/hair|haircare|frizz|dry ends|shampoo|conditioner|mask|curl|split ends/.test(lower)) {
    return 'haircare';
  }

  if (/spf|sun|uv|sunscreen/.test(lower)) {
    return 'spf';
  }

  if (/skin|skincare|dry|oily|sensitive|acne|serum|moisturizer|cleanser|toner/.test(lower)) {
    return 'skincare';
  }

  return 'beauty';
}

function buildLocalRoutine(selectedProducts, question) {
  const skincare = selectedProducts.filter(function (product) {
    return product.category === 'skincare' || product.category === 'spf';
  });
  const makeup = selectedProducts.filter(function (product) {
    return product.category === 'makeup';
  });
  const haircare = selectedProducts.filter(function (product) {
    return product.category === 'haircare';
  });

  const lines = [];
  lines.push('Here is a personalized routine based on your selected products:');

  if (skincare.length > 0) {
    lines.push('Morning: start with ' + skincare.map(function (product) { return product.name; }).join(', ') + '.');
    lines.push('Use them in this order: cleanse, treat, protect. Finish with SPF if it is not already in your selection.');
  }

  if (haircare.length > 0) {
    lines.push('Haircare: use ' + haircare.map(function (product) { return product.name; }).join(', ') + ' on wash days, focusing extra attention on lengths and ends if they feel dry or frizzy.');
  }

  if (makeup.length > 0) {
    lines.push('Makeup: apply ' + makeup.map(function (product) { return product.name; }).join(', ') + ' after skin prep so the base looks smoother and more seamless.');
  }

  if (selectedProducts.length === 0) {
    lines.push('No products are selected yet, so start by choosing a few items from the product grid and I will build the routine around them.');
  }

  if (/dry|dehydrated|frizz|sensitive/.test(question.toLowerCase())) {
    lines.push('Because you mentioned a concern, keep the routine gentle and build moisture first before adding stronger actives or heavier makeup.');
  }

  return lines.join(' ');
}

function buildLocalAnswer(question, selectedProducts) {
  const topic = classifyQuestion(question);
  const lower = question.toLowerCase();
  const selectedNames = selectedProducts.map(function (product) { return product.name; });

  if (selectedProducts.length > 0 && /routine|generate|build|plan/.test(lower)) {
    return buildLocalRoutine(selectedProducts, question);
  }

  if (topic === 'skincare') {
    if (/dry|dehydrated|tight|flaky/.test(lower)) {
      return 'For dry skin, use a gentle hydrating cleanser, a serum with hyaluronic acid or glycerin, a richer moisturizer with ceramides or squalane, and SPF in the morning. At night, keep the routine simple and avoid strong exfoliants on very dry days.';
    }

    if (/sensitive|irritated|red|reactive/.test(lower)) {
      return 'For sensitive skin, keep the routine minimal: a fragrance-light cleanser, a barrier-supporting moisturizer, and daily SPF. Patch test new products and introduce actives slowly.';
    }

    if (selectedNames.length > 0) {
      return 'A strong skincare routine can center on ' + selectedNames.slice(0, 2).join(' and ') + '. Use them in a cleanser-serum-moisturizer-SPF order, then adjust based on your skin type.';
    }

    return 'A solid skincare routine is cleanser, serum, moisturizer, and SPF in the morning. If you tell me your skin type or concern, I can narrow it down to a more specific routine.';
  }

  if (topic === 'makeup') {
    if (/dry|dehydrated/.test(lower)) {
      return 'For dry skin, choose a hydrating or radiant foundation, prep with moisturizer, and avoid very matte base products. A softer, dewier finish usually looks smoother on dry skin.';
    }

    if (selectedNames.length > 0) {
      return 'For makeup, start with skin prep, then use ' + selectedNames.join(', ') + ' in the order that matches your finish preference. I can fine-tune shade, coverage, and placement if you want a more specific look.';
    }

    return 'For foundation, start with your undertone, current shade, and finish preference. I can suggest a matte, natural, or radiant L\'Oréal direction once you tell me whether you want light, medium, or full coverage.';
  }

  if (topic === 'haircare') {
    if (/dry|frizz|damaged/.test(lower)) {
      return 'For dry or frizzy hair, use a moisturizing shampoo, a rich conditioner, and a weekly mask. Add a leave-in cream or serum on mid-lengths and ends for smoother definition.';
    }

    if (selectedNames.length > 0) {
      return 'For haircare, build from cleansing to treatment with ' + selectedNames.join(', ') + '. If your hair feels dry or frizzy, prioritize moisture first, then styling control.';
    }

    return 'For haircare, keep it simple: use a cleansing shampoo, a nourishing conditioner, and a weekly mask if your hair feels dry or frizzy. If you want, I can tailor a L\'Oréal routine for color-treated, curly, or straight hair.';
  }

  if (topic === 'spf') {
    return 'A good SPF step comes last in the morning routine and should be reapplied through the day if you are outdoors. If you want makeup over it, choose a lightweight formula that layers cleanly under base products.';
  }

  if (selectedNames.length > 0) {
    return 'You can combine these products into a focused routine: ' + selectedNames.join(', ') + '. If you share your skin type or hair texture, I can fine-tune the order and timing.';
  }

  return 'I can help with beauty recommendations, routines, product selection, and general questions. Ask me again with a bit more detail and I will give you a direct answer.';
}

function buildSelectedProductContext(selectedProducts) {
  if (selectedProducts.length === 0) {
    return 'No selected products.';
  }

  return selectedProducts.map(function (product, index) {
    return (index + 1) + '. ' + product.name + ' | ' + product.category + ' | ' + product.description + ' | Use: ' + product.howToUse;
  }).join('\n');
}

function matchesProductFilters(product) {
  const query = state.searchTerm.trim().toLowerCase();
  if (state.category !== 'all' && product.category !== state.category) {
    return false;
  }

  if (!query) {
    return true;
  }

  const haystack = [product.name, product.description, product.badge, product.howToUse].concat(product.keywords).join(' ').toLowerCase();
  return haystack.indexOf(query) !== -1;
}

function createSelectedChip(product) {
  const chip = document.createElement('div');
  chip.className = 'selected-chip';

  const name = document.createElement('span');
  name.className = 'selected-chip-name';
  name.textContent = product.name;
  chip.appendChild(name);

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.setAttribute('aria-label', 'Remove ' + product.name);
  remove.textContent = 'Remove';
  remove.addEventListener('click', function (event) {
    event.stopPropagation();
    toggleProductSelection(product.id);
  });
  chip.appendChild(remove);

  return chip;
}

function createProductMedia(product) {
  const media = document.createElement('div');
  media.className = 'product-media';

  const image = document.createElement('img');
  image.className = 'product-image';
  image.src = product.imageUrl;
  image.alt = product.name;
  image.loading = 'lazy';
  image.decoding = 'async';
  media.appendChild(image);

  const watermark = document.createElement('div');
  watermark.className = 'product-watermark';

  const watermarkMark = document.createElement('span');
  watermarkMark.className = 'product-watermark-mark';
  watermarkMark.textContent = 'L';
  watermark.appendChild(watermarkMark);

  const watermarkText = document.createElement('div');
  watermarkText.className = 'product-watermark-text';

  const watermarkBrand = document.createElement('span');
  watermarkBrand.className = 'product-watermark-brand';
  watermarkBrand.textContent = "L'Oréal Paris";
  watermarkText.appendChild(watermarkBrand);

  const watermarkCopy = document.createElement('span');
  watermarkCopy.className = 'product-watermark-copy';
  watermarkCopy.textContent = '© L\'Oréal Paris official image';
  watermarkText.appendChild(watermarkCopy);

  watermark.appendChild(watermarkText);
  media.appendChild(watermark);

  return media;
}

function renderSelectedTray() {
  const selectedProducts = getSelectedProducts();
  selectedList.innerHTML = '';

  if (selectedProducts.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = 'No products selected yet. Tap a product card to add it here.';
    selectedList.appendChild(empty);
  } else {
    selectedProducts.forEach(function (product) {
      selectedList.appendChild(createSelectedChip(product));
    });
  }

  clearSelectedButton.disabled = selectedProducts.length === 0;
  generateRoutineButton.textContent = selectedProducts.length > 0 ? 'Generate Routine (' + selectedProducts.length + ')' : 'Generate Routine';
}

function toggleProductSelection(id) {
  const index = state.selectedIds.indexOf(id);
  if (index === -1) {
    state.selectedIds.push(id);
  } else {
    state.selectedIds.splice(index, 1);
  }

  persistSelectedProductIds();
  renderProducts();
  renderSelectedTray();
}

function clearSelectedProducts() {
  state.selectedIds = [];
  persistSelectedProductIds();
  renderProducts();
  renderSelectedTray();
}

function createProductCard(product) {
  const isSelected = state.selectedIds.indexOf(product.id) !== -1;
  const card = document.createElement('article');
  card.className = 'product-card' + (isSelected ? ' is-selected' : '');
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');
  card.setAttribute('aria-pressed', String(isSelected));

  const head = document.createElement('div');
  head.className = 'product-card-head';

  const titleWrap = document.createElement('div');
  const tag = document.createElement('span');
  tag.className = 'product-tag';
  tag.textContent = product.category;
  titleWrap.appendChild(tag);

  const name = document.createElement('h4');
  name.className = 'product-name';
  name.textContent = product.name;
  titleWrap.appendChild(name);

  head.appendChild(titleWrap);

  const badge = document.createElement('span');
  badge.className = 'product-badge';
  badge.textContent = isSelected ? 'Selected' : 'Tap to select';
  head.appendChild(badge);

  card.appendChild(createProductMedia(product));
  card.appendChild(head);

  const summary = document.createElement('p');
  summary.className = 'product-summary';
  summary.textContent = product.description;
  card.appendChild(summary);

  const actions = document.createElement('div');
  actions.className = 'product-actions';

  const useLabel = document.createElement('span');
  useLabel.className = 'product-badge';
  useLabel.textContent = product.howToUse;
  actions.appendChild(useLabel);

  const detailsToggle = document.createElement('button');
  detailsToggle.type = 'button';
  detailsToggle.className = 'product-details-toggle';
  detailsToggle.setAttribute('aria-expanded', 'false');
  detailsToggle.textContent = 'View description';
  actions.appendChild(detailsToggle);

  card.appendChild(actions);

  const description = document.createElement('div');
  description.className = 'product-description';
  description.hidden = true;
  description.textContent = product.description + ' Best for: ' + product.keywords.join(', ') + '.';
  card.appendChild(description);

  detailsToggle.addEventListener('click', function (event) {
    event.stopPropagation();
    description.hidden = !description.hidden;
    detailsToggle.setAttribute('aria-expanded', String(!description.hidden));
    detailsToggle.textContent = description.hidden ? 'View description' : 'Hide description';
  });

  card.addEventListener('click', function (event) {
    if (event.target.closest('.product-details-toggle') || event.target.closest('a') || event.target.closest('button')) {
      return;
    }

    toggleProductSelection(product.id);
  });

  card.addEventListener('keydown', function (event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleProductSelection(product.id);
    }
  });

  return card;
}

function renderProducts() {
  const filtered = PRODUCT_CATALOG.filter(matchesProductFilters);
  productGrid.innerHTML = '';
  productGrid.classList.toggle('is-empty', filtered.length === 0);

  if (filtered.length === 0) {
    const emptyState = document.createElement('div');
    emptyState.className = 'empty-state';
    emptyState.textContent = 'No products match the current search or category. Try a broader keyword.';
    productGrid.appendChild(emptyState);
    return;
  }

  filtered.forEach(function (product) {
    productGrid.appendChild(createProductCard(product));
  });
}

function setCategory(category) {
  state.category = category;
  Array.prototype.forEach.call(categoryFilters.querySelectorAll('.filter-chip'), function (button) {
    button.classList.toggle('is-active', button.dataset.category === category);
  });
  renderProducts();
}

function setRtlMode(enabled) {
  state.rtl = !!enabled;
  document.documentElement.dir = state.rtl ? 'rtl' : 'ltr';
  document.body.classList.toggle('rtl', state.rtl);
  rtlToggle.setAttribute('aria-pressed', String(state.rtl));
  rtlToggle.textContent = state.rtl ? 'LTR' : 'RTL';
  persistBooleanSetting(STORAGE_KEYS.rtl, state.rtl);
}

function seedSuggestion(text) {
  questionInput.value = text;
  questionInput.focus();
}

function collectRequestBody(question, requestType) {
  const selectedProducts = getSelectedProducts();
  return {
    question: question,
    requestType: requestType || 'chat',
    messages: conversation.slice(-12),
    selectedProducts: selectedProducts,
    productContext: buildSelectedProductContext(selectedProducts),
  };
}

async function searchWebSources(query) {
  try {
    const searchUrl = 'https://duckduckgo.com/html/?q=' + encodeURIComponent(query);
    const response = await fetch(searchUrl, {
      headers: {
        'user-agent': 'Mozilla/5.0 (compatible; L\'OrealRoutineStudio/1.0)',
      },
    });

    if (!response.ok) {
      return [];
    }

    const html = await response.text();
    const resultPattern = /<a[^>]+class="[^"]*result__a[^"]*"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?<a[^>]+class="[^"]*result__snippet[^"]*"[^>]*>([\s\S]*?)<\/a>/g;
    const citations = [];
    let match;

    while ((match = resultPattern.exec(html)) && citations.length < 3) {
      citations.push({
        title: match[2].replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
        url: (function () {
          const absoluteUrl = match[1].startsWith('//') ? 'https:' + match[1] : match[1];
          try {
            const parsed = new URL(absoluteUrl);
            const target = parsed.searchParams.get('uddg');
            return target ? decodeURIComponent(target) : parsed.toString();
          } catch {
            return absoluteUrl;
          }
        }()),
        snippet: match[3].replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
      });
    }

    return citations;
  } catch {
    return [];
  }
}

function buildFallbackSources(selectedProducts) {
  return selectedProducts.map(function (product) {
    return {
      title: product.name,
      url: product.url,
      snippet: product.description,
    };
  });
}

async function sendMessage(question, assistantLabel, requestType) {
  const selectedProducts = getSelectedProducts();
  conversation.push({ role: 'user', content: question });

  const assistantBubble = appendTurn(question, 'Thinking...', assistantLabel || 'Drafting response');

  sendButton.disabled = true;
  generateRoutineButton.disabled = true;
  questionInput.disabled = true;
  setStatus(requestType === 'routine' ? 'Building routine' : 'Consulting OpenAI');

  try {
    const requestBody = collectRequestBody(question, requestType);
    const searchPromise = shouldSearchWeb(question) ? searchWebSources(question + ' ' + selectedProducts.map(function (product) { return product.name; }).join(' ')) : Promise.resolve([]);

    const responsePromise = fetch(getChatEndpoint(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    const response = await responsePromise;
    const rawResponse = await response.text();
    const payload = rawResponse ? JSON.parse(rawResponse) : {};
    const webSources = await searchPromise;

    if (!response.ok) {
      throw new Error(payload.error || payload.answer || 'Unable to reach the assistant right now.');
    }

    const assistantText = escapeDisplay(payload.answer || 'I could not generate a response.');
    const citations = Array.isArray(payload.citations) && payload.citations.length > 0 ? payload.citations : webSources;

    setBubbleContent(assistantBubble, assistantText, citations);
    assistantBubble.querySelector('.label').textContent = 'L\'Oréal Assistant';
    conversation.push({ role: 'assistant', content: assistantText });
    setStatus(payload.mode === 'openai' ? 'Answered' : 'Ready');
  } catch (error) {
    const fallbackText = buildLocalAnswer(question, selectedProducts);
    setBubbleContent(assistantBubble, fallbackText, buildFallbackSources(selectedProducts));
    assistantBubble.querySelector('.label').textContent = 'Local answer';
    conversation.push({ role: 'assistant', content: fallbackText });
    setStatus('Answered locally');
  } finally {
    sendButton.disabled = false;
    generateRoutineButton.disabled = false;
    questionInput.disabled = false;
    questionInput.focus();
    scrollToBottom();
  }
}

function handleComposerSubmit(event) {
  event.preventDefault();

  const userQuestion = escapeDisplay(questionInput.value);
  if (!userQuestion) {
    questionInput.focus();
    return;
  }

  questionInput.value = '';
  sendMessage(userQuestion, 'Drafting response', 'chat');
}

function handleRoutineGeneration() {
  sendMessage(buildRoutinePromptFromSelection(), 'Routine request', 'routine');
}

function handleKeydown(event) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    composer.requestSubmit();
  }
}

function buildRoutinePromptFromSelection() {
  const selectedProducts = getSelectedProducts();
  const productNames = selectedProducts.map(function (product) {
    return product.name;
  });

  if (productNames.length > 0) {
    return 'Create a personalized morning and evening routine using these selected products: ' + productNames.join(', ') + '. Explain the order of use, note any missing steps, and keep it concise but practical.';
  }

  return 'Create a personalized L\'Oréal routine and suggest one product category the user should add next.';
}

Array.prototype.forEach.call(suggestionButtons, function (button) {
  button.addEventListener('click', function () {
    seedSuggestion(button.dataset.suggest || '');
  });
});

Array.prototype.forEach.call(categoryFilters.querySelectorAll('.filter-chip'), function (button) {
  button.addEventListener('click', function () {
    setCategory(button.dataset.category || 'all');
  });
});

productSearch.addEventListener('input', function (event) {
  state.searchTerm = event.target.value || '';
  renderProducts();
});

clearSelectedButton.addEventListener('click', clearSelectedProducts);
generateRoutineButton.addEventListener('click', handleRoutineGeneration);
rtlToggle.addEventListener('click', function () {
  setRtlMode(!state.rtl);
});
composer.addEventListener('submit', handleComposerSubmit);
questionInput.addEventListener('keydown', handleKeydown);

setRtlMode(state.rtl);
renderProducts();
renderSelectedTray();
setStatus('Ready');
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

function normalizeSelectedProducts(selectedProducts) {
  if (!Array.isArray(selectedProducts)) {
    return [];
  }

  return selectedProducts
    .filter((product) => product && typeof product.name === 'string')
    .map((product) => ({
      id: typeof product.id === 'string' ? product.id : product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: product.name.trim(),
      category: typeof product.category === 'string' ? product.category.trim() : 'beauty',
      description: typeof product.description === 'string' ? product.description.trim() : '',
      howToUse: typeof product.howToUse === 'string' ? product.howToUse.trim() : '',
      url: typeof product.url === 'string' ? product.url.trim() : '',
    }))
    .filter((product) => product.name.length > 0);
}

function buildSelectedProductContext(selectedProducts) {
  if (!selectedProducts.length) {
    return 'No selected products.';
  }

  return selectedProducts
    .map((product, index) => `${index + 1}. ${product.name} | ${product.category} | ${product.description} | Use: ${product.howToUse}`)
    .join('\n');
}

function buildRoutineResponse(selectedProducts, question) {
  const skincare = selectedProducts.filter((product) => product.category === 'skincare' || product.category === 'spf');
  const makeup = selectedProducts.filter((product) => product.category === 'makeup');
  const haircare = selectedProducts.filter((product) => product.category === 'haircare');
  const lines = ['Here is a personalized routine based on your selected products:'];

  if (skincare.length > 0) {
    lines.push(`Morning: start with ${skincare.map((product) => product.name).join(', ')}.`);
    lines.push('Use them in this order: cleanse, treat, protect. Finish with SPF if it is not already in your selection.');
  }

  if (haircare.length > 0) {
    lines.push(`Haircare: use ${haircare.map((product) => product.name).join(', ')} on wash days, focusing extra attention on lengths and ends if they feel dry or frizzy.`);
  }

  if (makeup.length > 0) {
    lines.push(`Makeup: apply ${makeup.map((product) => product.name).join(', ')} after skin prep so the base looks smoother and more seamless.`);
  }

  if (selectedProducts.length === 0) {
    lines.push('No products are selected yet, so start by choosing a few items from the product grid and I will build the routine around them.');
  }

  if (/dry|dehydrated|frizz|sensitive/.test(question.toLowerCase())) {
    lines.push('Because you mentioned a concern, keep the routine gentle and build moisture first before adding stronger actives or heavier makeup.');
  }

  return lines.join(' ');
}

function shouldSearchWeb(question) {
  const lower = question.toLowerCase().trim();
  if (!lower) {
    return false;
  }

  return !/^(hi|hello|hey|thanks|thank you|ok|okay)$/i.test(lower);
}

function decodeHtmlEntities(value) {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function stripTags(value) {
  return decodeHtmlEntities(value.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function resolveDuckDuckGoUrl(href) {
  const absoluteUrl = href.startsWith('//') ? 'https:' + href : href;

  try {
    const parsed = new URL(absoluteUrl);
    const target = parsed.searchParams.get('uddg');
    if (target) {
      return decodeURIComponent(target);
    }

    return parsed.toString();
  } catch {
    return absoluteUrl;
  }
}

async function searchWebSources(query) {
  try {
    const searchUrl = 'https://duckduckgo.com/html/?q=' + encodeURIComponent(query);
    const response = await fetch(searchUrl, {
      headers: {
        'user-agent': 'Mozilla/5.0 (compatible; L\'OrealRoutineStudio/1.0)',
      },
    });

    if (!response.ok) {
      return [];
    }

    const html = await response.text();
    const resultPattern = /<a[^>]+class="[^"]*result__a[^"]*"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?<a[^>]+class="[^"]*result__snippet[^"]*"[^>]*>([\s\S]*?)<\/a>/g;
    const citations = [];
    let match;

    while ((match = resultPattern.exec(html)) && citations.length < 3) {
      citations.push({
        title: stripTags(match[2]),
        url: resolveDuckDuckGoUrl(decodeHtmlEntities(match[1])),
        snippet: stripTags(match[3]),
      });
    }

    return citations;
  } catch {
    return [];
  }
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

function buildLocalAnswer(question, selectedProducts, requestType) {
  const topic = classifyQuestion(question);
  if (topic === 'unrelated') {
    return 'Here is the direct answer: ' + buildBeautyRecommendation(question, 'skincare');
  }

  return buildBeautyRecommendation(question, topic);
}

function buildFallbackResponse(messages, selectedProducts, requestType) {
  const lastUserMessage = extractLastUserMessage(messages);
  const topic = classifyQuestion(lastUserMessage);
  const normalizedProducts = normalizeSelectedProducts(selectedProducts);

  if (requestType === 'routine') {
    return buildRoutineResponse(normalizedProducts, lastUserMessage);
  }

  if (normalizedProducts.length > 0 && /routine|generate|build|plan/.test(lastUserMessage.toLowerCase())) {
    return buildRoutineResponse(normalizedProducts, lastUserMessage);
  }

  if (topic === 'unrelated') {
    return buildLocalAnswer(lastUserMessage, normalizedProducts, requestType);
  }

  return buildLocalAnswer(lastUserMessage, normalizedProducts, requestType);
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

function buildSystemPrompt(topic, selectedProducts, requestType) {
  const topicInstructions = {
    unrelated: 'Respond directly to the user\'s general question instead of redirecting it.',
    beauty: 'Respond with a practical beauty answer focused on skincare, makeup, haircare, and routines when relevant.',
    skincare: 'Focus on skincare routines, skin concerns, ingredients, product layering, and practical next steps.',
    makeup: 'Focus on makeup shade matching, coverage, finish, complexion products, and application order.',
    haircare: 'Focus on haircare routines, scalp, texture, frizz, and treatment products.',
  };

  return [
    SYSTEM_PROMPT,
    `The current topic is: ${topic}.`,
    topicInstructions[topic] || topicInstructions.beauty,
    requestType === 'routine' ? 'The user is asking for a routine. Use the selected products to build a practical morning and evening order with enough detail to act on.' : 'The user is asking a follow-up question. Use the conversation history as context and answer directly.',
    selectedProducts.length > 0 ? `Selected products:\n${buildSelectedProductContext(selectedProducts)}` : 'No products are currently selected.',
    'Use the conversation history only as context; answer the latest user question directly and avoid unnecessary hedging.',
    'If the user asks for a recommendation, give a clear recommendation and one follow-up question when it genuinely helps.',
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
  const selectedProducts = normalizeSelectedProducts(payload.selectedProducts);
  const requestType = typeof payload.requestType === 'string' ? payload.requestType.trim() : 'chat';
  const explicitQuestion = typeof payload.question === 'string' ? payload.question.trim() : '';
  const lastUserMessage = explicitQuestion || extractLastUserMessage(messages);

  if (!lastUserMessage) {
    return json(400, { error: 'Please send a question.' });
  }

  const topic = classifyQuestion(lastUserMessage);
  const citationQuery = [lastUserMessage].concat(selectedProducts.map((product) => product.name)).join(' ').trim();
  const citations = shouldSearchWeb(citationQuery) ? await searchWebSources(citationQuery) : [];

  if (!env.OPENAI_API_KEY) {
    return json(200, { answer: buildFallbackResponse(messages.length ? messages : [{ role: 'user', content: lastUserMessage }], selectedProducts, requestType), mode: 'fallback', citations });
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
        { role: 'system', content: buildSystemPrompt(topic, selectedProducts, requestType) },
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
    return json(200, { answer: buildFallbackResponse(messages.length ? messages : [{ role: 'user', content: lastUserMessage }], selectedProducts, requestType), mode: 'fallback', error: errorMessage, citations });
  }

  const answer = upstreamData?.choices?.[0]?.message?.content?.trim();

  if (!answer) {
    return json(200, { answer: buildFallbackResponse(messages.length ? messages : [{ role: 'user', content: lastUserMessage }], selectedProducts, requestType), mode: 'fallback', error: 'OpenAI returned an empty response.', citations });
  }

  if (isGenericAssistantReply(answer)) {
    return json(200, { answer: buildFallbackResponse(messages.length ? messages : [{ role: 'user', content: lastUserMessage }], selectedProducts, requestType), mode: 'fallback', error: 'OpenAI returned a generic response.', citations });
  }

  return json(200, { answer, mode: 'openai', topic, citations });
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