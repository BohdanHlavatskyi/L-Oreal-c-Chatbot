const transcript = document.getElementById('transcript');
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

/*
  translateUI(language)
  - language: one of 'en','es','de','pl','fr','uk','ar','zh','ja','ko'
  Call this function to update interface strings to the chosen language.
  This function updates visible UI text only; it does not modify product data.
*/
const TRANSLATIONS = {
  en: {
    title: "L'Oréal AI Routine Studio",
    studioTitle: 'AI Routine Studio',
    heroCopy: 'Select products, generate a routine, and keep asking follow-up questions. The assistant runs through a Cloudflare Worker so your API key stays private.',
    pills: [
      { label: 'Dry skin routine', prompt: 'Build a morning routine for dry skin using the selected products.' },
      { label: 'Routine mix', prompt: 'Help me mix skincare and makeup products into one polished routine.' },
      { label: 'Hair repair', prompt: 'What should I change if my hair feels frizzy and brittle?' },
    ],
    productLabEyebrow: 'Product Lab',
    productLabTitle: 'Choose products and shape the routine',
    productSearchPlaceholder: 'Search by name or keyword',
    categories: { all: 'All', skincare: 'Skincare', makeup: 'Makeup', haircare: 'Haircare', spf: 'SPF' },
    selectionEyebrow: 'Selection',
    selectedProductsTitle: 'Selected products',
    clearAll: 'Clear all',
    generateRoutine: 'Generate Routine',
    conversation: 'Conversation',
    statusReady: 'Ready',
    systemNote: 'Choose products on the left, generate a routine, then keep the chat going with follow-up questions. Product selections persist after reload.',
    composerPlaceholder: 'Ask about products, routines, or current beauty guidance',
    hintText: 'The assistant remembers the conversation during this session and can cite current sources when available.',
    sendButton: 'Send',
    emptyProducts: 'No products match the current search or category. Try a broader keyword.',
    emptySelected: 'No products selected yet. Tap a product card to add it here.',
    viewDescription: 'View description',
    hideDescription: 'Hide description',
    removeButton: 'Remove',
    selectedBadge: 'Selected',
    tapToSelect: 'Tap to select',
    sourcesTitle: 'Sources',
    youLabel: 'You',
    assistantLabel: "L'Oréal Assistant",
    rtlLabel: 'RTL',
    ltrLabel: 'LTR',
    thinking: 'Thinking...',
    draftingResponse: 'Drafting response',
    localAnswer: 'Local answer',
    answered: 'Answered',
    answeredLocally: 'Answered locally',
    consulting: 'Consulting OpenAI',
    buildingRoutine: 'Building routine',
  },
  es: {
    title: 'Estudio de Rutinas IA de L\'Oréal',
    studioTitle: 'Estudio de Rutinas IA',
    heroCopy: 'Selecciona productos, genera una rutina y continúa con preguntas de seguimiento. El asistente se ejecuta en un Cloudflare Worker para mantener tu clave API privada.',
    pills: [
      { label: 'Rutina para piel seca', prompt: 'Crea una rutina matutina para piel seca usando los productos seleccionados.' },
      { label: 'Mezcla de rutina', prompt: 'Ayúdame a combinar productos de cuidado de la piel y maquillaje en una rutina pulida.' },
      { label: 'Reparación capilar', prompt: '¿Qué debo cambiar si mi cabello está encrespado y quebradizo?' },
    ],
    productLabEyebrow: 'Laboratorio de productos',
    productLabTitle: 'Elige productos y define la rutina',
    productSearchPlaceholder: 'Buscar por nombre o palabra clave',
    categories: { all: 'Todos', skincare: 'Cuidado de la piel', makeup: 'Maquillaje', haircare: 'Cuidado del cabello', spf: 'SPF' },
    selectionEyebrow: 'Selección',
    selectedProductsTitle: 'Productos seleccionados',
    clearAll: 'Borrar todo',
    generateRoutine: 'Generar rutina',
    conversation: 'Conversación',
    statusReady: 'Listo',
    systemNote: 'Elige productos a la izquierda, genera una rutina y continúa el chat con preguntas de seguimiento. Las selecciones de productos persisten tras recargar.',
    composerPlaceholder: 'Pregunta sobre productos, rutinas o consejos de belleza actuales',
    hintText: 'El asistente recuerda la conversación durante esta sesión y puede citar fuentes actuales cuando estén disponibles.',
    sendButton: 'Enviar',
    emptyProducts: 'Ningún producto coincide con la búsqueda o categoría. Prueba una palabra clave más amplia.',
    emptySelected: 'Aún no hay productos. Toca una tarjeta para añadirlos aquí.',
    viewDescription: 'Ver descripción',
    hideDescription: 'Ocultar descripción',
    removeButton: 'Eliminar',
    selectedBadge: 'Seleccionado',
    tapToSelect: 'Toca para seleccionar',
    sourcesTitle: 'Fuentes',
    youLabel: 'Tú',
    assistantLabel: 'Asistente de L\'Oréal',
    rtlLabel: 'RTL',
    ltrLabel: 'LTR',
    thinking: 'Pensando...',
    draftingResponse: 'Redactando respuesta',
    localAnswer: 'Respuesta local',
    answered: 'Respondido',
    answeredLocally: 'Respondido localmente',
    consulting: 'Consultando OpenAI',
    buildingRoutine: 'Generando rutina',
  },
  de: {
    title: "L'Oréal KI-Routinen-Studio",
    studioTitle: 'KI-Routinen-Studio',
    heroCopy: 'Wähle Produkte, generiere eine Routine und stelle Folgefragen. Der Assistent läuft in einem Cloudflare Worker, damit dein API-Schlüssel privat bleibt.',
    pills: [
      { label: 'Routine für trockene Haut', prompt: 'Erstelle eine Morgenroutine für trockene Haut mit den ausgewählten Produkten.' },
      { label: 'Routine-Mix', prompt: 'Hilf mir, Hautpflege- und Make-up-Produkte in einer harmonischen Routine zu kombinieren.' },
      { label: 'Haarreparatur', prompt: 'Was sollte ich ändern, wenn mein Haar kraus und brüchig ist?' },
    ],
    productLabEyebrow: 'Produktlabor',
    productLabTitle: 'Wähle Produkte und gestalte die Routine',
    productSearchPlaceholder: 'Nach Name oder Stichwort suchen',
    categories: { all: 'Alle', skincare: 'Hautpflege', makeup: 'Make-up', haircare: 'Haarpflege', spf: 'SPF' },
    selectionEyebrow: 'Auswahl',
    selectedProductsTitle: 'Ausgewählte Produkte',
    clearAll: 'Alles löschen',
    generateRoutine: 'Routine erstellen',
    conversation: 'Unterhaltung',
    statusReady: 'Bereit',
    systemNote: 'Wähle links Produkte, generiere eine Routine und setze das Gespräch mit Folgefragen fort. Produktauswahlen bleiben nach dem Neuladen erhalten.',
    composerPlaceholder: 'Frage zu Produkten, Routinen oder aktuellen Beauty-Empfehlungen',
    hintText: 'Der Assistent merkt sich die Unterhaltung während dieser Sitzung und kann aktuelle Quellen angeben, wenn verfügbar.',
    sendButton: 'Senden',
    emptyProducts: 'Keine Produkte passen zur Suche oder Kategorie. Versuche ein allgemeineres Stichwort.',
    emptySelected: 'Noch keine Produkte ausgewählt. Tippe eine Produktkarte an, um sie hinzuzufügen.',
    viewDescription: 'Beschreibung anzeigen',
    hideDescription: 'Beschreibung verbergen',
    removeButton: 'Entfernen',
    selectedBadge: 'Ausgewählt',
    tapToSelect: 'Tippen zum Auswählen',
    sourcesTitle: 'Quellen',
    youLabel: 'Du',
    assistantLabel: "L'Oréal Assistent",
    rtlLabel: 'RTL',
    ltrLabel: 'LTR',
    thinking: 'Denke...',
    draftingResponse: 'Antwort wird erstellt',
    localAnswer: 'Lokale Antwort',
    answered: 'Beantwortet',
    answeredLocally: 'Lokal beantwortet',
    consulting: 'OpenAI wird befragt',
    buildingRoutine: 'Routine wird erstellt',
  },
  fr: {
    title: "Studio de Routine IA L'Oréal",
    studioTitle: 'Studio de Routine IA',
    heroCopy: 'Sélectionnez des produits, générez une routine et posez des questions de suivi. L\'assistant fonctionne via un Cloudflare Worker pour garder votre clé API privée.',
    pills: [
      { label: 'Routine peau sèche', prompt: 'Créez une routine du matin pour peau sèche en utilisant les produits sélectionnés.' },
      { label: 'Mélange de routine', prompt: 'Aidez-moi à combiner soins et maquillage en une routine soignée.' },
      { label: 'Réparation capillaire', prompt: 'Que dois-je changer si mes cheveux sont secs et cassants ?' },
    ],
    productLabEyebrow: 'Laboratoire produit',
    productLabTitle: 'Choisissez des produits et façonnez la routine',
    productSearchPlaceholder: 'Rechercher par nom ou mot-clé',
    categories: { all: 'Tous', skincare: 'Soin', makeup: 'Maquillage', haircare: 'Soin des cheveux', spf: 'SPF' },
    selectionEyebrow: 'Sélection',
    selectedProductsTitle: 'Produits sélectionnés',
    clearAll: 'Tout effacer',
    generateRoutine: 'Générer la routine',
    conversation: 'Conversation',
    statusReady: 'Prêt',
    systemNote: 'Choisissez des produits à gauche, générez une routine, puis poursuivez la conversation avec des questions de suivi. Les sélections persistent après le rechargement.',
    composerPlaceholder: 'Demandez sur les produits, routines ou conseils beauté actuels',
    hintText: 'L\'assistant retient la conversation durant cette session et peut citer des sources lorsqu\'elles sont disponibles.',
    sendButton: 'Envoyer',
    emptyProducts: 'Aucun produit ne correspond à la recherche ou à la catégorie. Essayez un mot-clé plus large.',
    emptySelected: 'Aucun produit sélectionné pour le moment. Touchez une carte pour l\'ajouter ici.',
    viewDescription: 'Voir la description',
    hideDescription: 'Masquer la description',
    removeButton: 'Supprimer',
    selectedBadge: 'Sélectionné',
    tapToSelect: 'Touchez pour sélectionner',
    sourcesTitle: 'Sources',
    youLabel: 'Vous',
    assistantLabel: "Assistant L'Oréal",
    rtlLabel: 'RTL',
    ltrLabel: 'LTR',
    thinking: 'Réflexion en cours...',
    draftingResponse: 'Rédaction de la réponse',
    localAnswer: 'Réponse locale',
    answered: 'Répondu',
    answeredLocally: 'Répondu localement',
    consulting: 'Consultation OpenAI',
    buildingRoutine: 'Construction de la routine',
  },
  pl: {
    title: 'Studio Rutyn AI L\'Oréal',
    studioTitle: 'Studio Rutyn AI',
    heroCopy: 'Wybierz produkty, wygeneruj rutynę i zadawaj dalsze pytania. Asystent działa w Cloudflare Worker, aby klucz API pozostał prywatny.',
    pills: [
      { label: 'Rutyna dla suchej skóry', prompt: 'Stwórz poranną rutynę dla suchej skóry używając wybranych produktów.' },
      { label: 'Mieszanka rutyn', prompt: 'Pomóż mi połączyć pielęgnację i makijaż w jedną uporządkowaną rutynę.' },
      { label: 'Naprawa włosów', prompt: 'Co powinienem zmienić, jeśli moje włosy są spuszone i łamliwe?' },
    ],
    productLabEyebrow: 'Laboratorium produktów',
    productLabTitle: 'Wybierz produkty i ukształtuj rutynę',
    productSearchPlaceholder: 'Szukaj po nazwie lub słowie kluczowym',
    categories: { all: 'Wszystkie', skincare: 'Pielęgnacja', makeup: 'Makijaż', haircare: 'Pielęgnacja włosów', spf: 'SPF' },
    selectionEyebrow: 'Wybór',
    selectedProductsTitle: 'Wybrane produkty',
    clearAll: 'Wyczyść wszystkie',
    generateRoutine: 'Generuj rutynę',
    conversation: 'Rozmowa',
    statusReady: 'Gotowe',
    systemNote: 'Wybierz produkty po lewej, wygeneruj rutynę, a następnie kontynuuj czat pytaniami uzupełniającymi. Wybory produktów pozostają po przeładowaniu.',
    composerPlaceholder: 'Zapytaj o produkty, rutyny lub aktualne porady kosmetyczne',
    hintText: 'Asystent pamięta rozmowę podczas tej sesji i może cytować dostępne źródła.',
    sendButton: 'Wyślij',
    emptyProducts: 'Żadne produkty nie pasują do bieżącego wyszukiwania lub kategorii. Spróbuj szerszego słowa kluczowego.',
    emptySelected: 'Brak wybranych produktów. Stuknij kartę produktu, aby dodać ją tutaj.',
    viewDescription: 'Pokaż opis',
    hideDescription: 'Ukryj opis',
    removeButton: 'Usuń',
    selectedBadge: 'Wybrane',
    tapToSelect: 'Stuknij, aby wybrać',
    sourcesTitle: 'Źródła',
    youLabel: 'Ty',
    assistantLabel: "Asystent L'Oréal",
    rtlLabel: 'RTL',
    ltrLabel: 'LTR',
    thinking: 'Myślę...',
    draftingResponse: 'Tworzenie odpowiedzi',
    localAnswer: 'Odpowiedź lokalna',
    answered: 'Odpowiedziano',
    answeredLocally: 'Odpowiedziano lokalnie',
    consulting: 'Konsultacja z OpenAI',
    buildingRoutine: 'Tworzenie rutyny',
  },
  uk: {
    title: 'Студія рутин ШІ L\'Oréal',
    studioTitle: 'Студія рутин ШІ',
    heroCopy: 'Виберіть продукти, згенеруйте рутину та ставте подальші питання. Асистент працює в Cloudflare Worker, тому ваш API-ключ залишається приватним.',
    pills: [
      { label: 'Рутина для сухої шкіри', prompt: 'Створіть ранкову рутину для сухої шкіри з використанням обраних продуктів.' },
      { label: 'Змішана рутина', prompt: 'Допоможіть мені поєднати догляд за шкірою та макіяж в одну акуратну рутину.' },
      { label: 'Відновлення волосся', prompt: 'Що змінити, якщо волосся пухнасте і ламке?' },
    ],
    productLabEyebrow: 'Лабораторія продуктів',
    productLabTitle: 'Оберіть продукти та сформуйте рутину',
    productSearchPlaceholder: 'Пошук за назвою або ключовим словом',
    categories: { all: 'Усі', skincare: 'Догляд', makeup: 'Макіяж', haircare: 'Догляд за волоссям', spf: 'SPF' },
    selectionEyebrow: 'Вибір',
    selectedProductsTitle: 'Вибрані продукти',
    clearAll: 'Очистити всі',
    generateRoutine: 'Згенерувати рутину',
    conversation: 'Розмова',
    statusReady: 'Готово',
    systemNote: 'Оберіть продукти зліва, згенеруйте рутину, а потім продовжуйте чат подальшими питаннями. Вибір продуктів зберігається після оновлення.',
    composerPlaceholder: 'Питайте про продукти, рутини або поточні поради з догляду',
    hintText: 'Асистент пам\'ятає розмову під час цієї сесії і може посилатися на джерела, коли вони доступні.',
    sendButton: 'Надіслати',
    emptyProducts: 'Жоден продукт не відповідає поточному пошуку або категорії. Спробуйте інший ключовий запит.',
    emptySelected: 'Поки що немає вибраних продуктів. Натисніть на картку, щоб додати її сюди.',
    viewDescription: 'Переглянути опис',
    hideDescription: 'Приховати опис',
    removeButton: 'Видалити',
    selectedBadge: 'Вибрано',
    tapToSelect: 'Натисніть, щоб вибрати',
    sourcesTitle: 'Джерела',
    youLabel: 'Ви',
    assistantLabel: "Асистент L'Oréal",
    rtlLabel: 'RTL',
    ltrLabel: 'LTR',
    thinking: 'Думаю...',
    draftingResponse: 'Підготовка відповіді',
    localAnswer: 'Локальна відповідь',
    answered: 'Відповілено',
    answeredLocally: 'Відповідно локально',
    consulting: 'Консультація OpenAI',
    buildingRoutine: 'Створення рутини',
  },
  ar: {
    title: 'ستوديو الروتين بالذكاء الاصطناعي من L\'Oréal',
    studioTitle: 'ستوديو الروتين بالذكاء الاصطناعي',
    heroCopy: 'اختر المنتجات، أنشئ روتينًا واستمر بطرح الأسئلة. يعمل المساعد عبر Cloudflare Worker للحفاظ على خصوصية مفتاح API الخاص بك.',
    pills: [
      { label: 'روتين للبشرة الجافة', prompt: 'إنشئ روتينًا صباحيًا للبشرة الجافة باستخدام المنتجات المحددة.' },
      { label: 'مزيج روتين', prompt: 'ساعدني في مزج منتجات العناية والمكياج في روتين متناسق.' },
      { label: 'إصلاح الشعر', prompt: 'ما الذي يجب تغييره إذا كان شعري متجعدًا وهشًا؟' },
    ],
    productLabEyebrow: 'مختبر المنتج',
    productLabTitle: 'اختر المنتجات وشكّل الروتين',
    productSearchPlaceholder: 'البحث حسب الاسم أو الكلمة المفتاحية',
    categories: { all: 'الكل', skincare: 'العناية بالبشرة', makeup: 'المكياج', haircare: 'العناية بالشعر', spf: 'حماية من الشمس' },
    selectionEyebrow: 'الاختيارات',
    selectedProductsTitle: 'المنتجات المختارة',
    clearAll: 'مسح الكل',
    generateRoutine: 'إنشاء روتين',
    conversation: 'المحادثة',
    statusReady: 'جاهز',
    systemNote: 'اختر المنتجات على اليسار، أنشئ روتينًا، ثم واصل الدردشة مع أسئلة متابعة. تظل اختيارات المنتجات بعد إعادة التحميل.',
    composerPlaceholder: 'اسأل عن المنتجات أو الروتينات أو إرشادات الجمال الحالية',
    hintText: 'يتذكر المساعد المحادثة خلال هذه الجلسة ويمكنه الاستشهاد بالمصادر المتاحة عند توفرها.',
    sendButton: 'إرسال',
    emptyProducts: 'لا تتطابق أي منتجات مع البحث أو الفئة الحالية. جرب كلمة مفتاحية أوسع.',
    emptySelected: 'لم يتم اختيار منتجات بعد. اضغط على بطاقة المنتج لإضافتها هنا.',
    viewDescription: 'عرض الوصف',
    hideDescription: 'إخفاء الوصف',
    removeButton: 'إزالة',
    selectedBadge: 'محدد',
    tapToSelect: 'انقر للاختيار',
    sourcesTitle: 'المصادر',
    youLabel: 'أنت',
    assistantLabel: 'مساعد L\'Oréal',
    rtlLabel: 'RTL',
    ltrLabel: 'LTR',
    thinking: 'جارٍ التفكير...',
    draftingResponse: 'جاري صياغة الرد',
    localAnswer: 'إجابة محلية',
    answered: 'تم الرد',
    answeredLocally: 'تم الرد محليًا',
    consulting: 'استشارة OpenAI',
    buildingRoutine: 'بناء الروتين',
  },
  zh: {
    title: "L'Oréal 人工智能护理方案工作室",
    studioTitle: '人工智能护理方案工作室',
    heroCopy: '选择产品、生成护理方案，并继续提问。助理在 Cloudflare Worker 中运行，以保护您的 API 密钥。',
    pills: [
      { label: '干性皮肤方案', prompt: '使用所选产品为干性皮肤创建早晨护理方案。' },
      { label: '方案混合', prompt: '帮助我将护肤和化妆品组合成一个精致的方案。' },
      { label: '头发修复', prompt: '如果我的头发毛躁且易断，应改变什么？' },
    ],
    productLabEyebrow: '产品实验室',
    productLabTitle: '选择产品并设计护理方案',
    productSearchPlaceholder: '按名称或关键词搜索',
    categories: { all: '所有', skincare: '护肤', makeup: '彩妆', haircare: '护发', spf: '防晒' },
    selectionEyebrow: '已选',
    selectedProductsTitle: '已选择的产品',
    clearAll: '清除全部',
    generateRoutine: '生成方案',
    conversation: '对话',
    statusReady: '就绪',
    systemNote: '在左侧选择产品，生成护理方案，然后继续通过后续问题与聊天互动。产品选择在刷新后仍会保留。',
    composerPlaceholder: '询问产品、方案或当前美容建议',
    hintText: '助理会在本次会话中记住对话，并在可用时引用当前来源。',
    sendButton: '发送',
    emptyProducts: '没有产品符合当前搜索或类别。试试更广泛的关键词。',
    emptySelected: '尚未选择任何产品。点击产品卡以将其添加到此处。',
    viewDescription: '查看说明',
    hideDescription: '隐藏说明',
    removeButton: '移除',
    selectedBadge: '已选',
    tapToSelect: '点按以选择',
    sourcesTitle: '来源',
    youLabel: '您',
    assistantLabel: "L'Oréal 助手",
    rtlLabel: 'RTL',
    ltrLabel: 'LTR',
    thinking: '思考中...',
    draftingResponse: '生成回复中',
    localAnswer: '本地答案',
    answered: '已答复',
    answeredLocally: '本地答复',
    consulting: '正在咨询 OpenAI',
    buildingRoutine: '生成方案中',
  },
  ja: {
    title: "L'Oréal AI ルーティンスタジオ",
    studioTitle: 'AI ルーティンスタジオ',
    heroCopy: '製品を選んでルーティンを生成し、フォローアップの質問を続けてください。アシスタントは Cloudflare Worker 上で動作し、API キーを保護します。',
    pills: [
      { label: '乾燥肌のルーティン', prompt: '選択した製品を使って、乾燥肌向けの朝のルーティンを作成してください。' },
      { label: 'ルーティンの組み合わせ', prompt: 'スキンケアとメイクを組み合わせたルーティンを提案してください。' },
      { label: 'ヘア修復', prompt: '髪が広がりやすく切れやすい場合、何を変えるべきですか？' },
    ],
    productLabEyebrow: '製品ラボ',
    productLabTitle: '製品を選択してルーティンを形作る',
    productSearchPlaceholder: '名前またはキーワードで検索',
    categories: { all: 'すべて', skincare: 'スキンケア', makeup: 'メイク', haircare: 'ヘアケア', spf: 'SPF' },
    selectionEyebrow: '選択',
    selectedProductsTitle: '選択された製品',
    clearAll: 'すべてクリア',
    generateRoutine: 'ルーティンを生成',
    conversation: '会話',
    statusReady: '準備完了',
    systemNote: '左で製品を選択し、ルーティンを生成してからフォローアップの質問でチャットを続けてください。製品の選択はリロード後も保持されます。',
    composerPlaceholder: '製品、ルーティン、または現在の美容ガイダンスについて質問してください',
    hintText: 'アシスタントはこのセッション中の会話を記憶し、利用可能な場合は現在のソースを引用できます。',
    sendButton: '送信',
    emptyProducts: '現在の検索またはカテゴリに一致する製品がありません。より広いキーワードを試してください。',
    emptySelected: 'まだ製品が選択されていません。製品カードをタップしてここに追加してください。',
    viewDescription: '説明を表示',
    hideDescription: '説明を非表示',
    removeButton: '削除',
    selectedBadge: '選択済み',
    tapToSelect: 'タップして選択',
    sourcesTitle: '情報源',
    youLabel: 'あなた',
    assistantLabel: "L'Oréal アシスタント",
    rtlLabel: 'RTL',
    ltrLabel: 'LTR',
    thinking: '考え中...',
    draftingResponse: '応答を作成しています',
    localAnswer: 'ローカルの回答',
    answered: '回答済み',
    answeredLocally: 'ローカルで回答済み',
    consulting: 'OpenAI に問い合わせ中',
    buildingRoutine: 'ルーティンを作成中',
  },
  ko: {
    title: "L'Oréal AI 루틴 스튜디오",
    studioTitle: 'AI 루틴 스튜디오',
    heroCopy: '제품을 선택하고 루틴을 생성한 다음 후속 질문을 계속하세요. 어시스턴트는 Cloudflare Worker에서 실행되어 API 키를 안전하게 보호합니다.',
    pills: [
      { label: '건성 피부 루틴', prompt: '선택한 제품을 사용하여 건성 피부를 위한 아침 루틴을 만들어 주세요.' },
      { label: '루틴 혼합', prompt: '스킨케어와 메이크업 제품을 하나의 깔끔한 루틴으로 혼합하는 것을 도와주세요.' },
      { label: '모발 복구', prompt: '모발이 곱슬거리고 부서지기 쉬운 경우 무엇을 변경해야 하나요?' },
    ],
    productLabEyebrow: '제품 실험실',
    productLabTitle: '제품을 선택하고 루틴을 구성하세요',
    productSearchPlaceholder: '이름 또는 키워드로 검색',
    categories: { all: '전체', skincare: '스킨케어', makeup: '메이크업', haircare: '헤어케어', spf: 'SPF' },
    selectionEyebrow: '선택',
    selectedProductsTitle: '선택된 제품',
    clearAll: '모두 지우기',
    generateRoutine: '루틴 생성',
    conversation: '대화',
    statusReady: '준비됨',
    systemNote: '왼쪽에서 제품을 선택하고 루틴을 생성한 다음 후속 질문으로 채팅을 계속하세요. 제품 선택은 새로고침 후에도 유지됩니다.',
    composerPlaceholder: '제품, 루틴 또는 현재 뷰티 가이드에 대해 질문하세요',
    hintText: '어시스턴트는 이 세션 동안 대화를 기억하며 사용 가능한 경우 현재 출처를 인용할 수 있습니다.',
    sendButton: '전송',
    emptyProducts: '현재 검색 또는 카테고리와 일치하는 제품이 없습니다. 더 넓은 키워드를 시도하세요.',
    emptySelected: '선택된 제품이 아직 없습니다. 제품 카드를 탭하여 여기에 추가하세요.',
    viewDescription: '설명 보기',
    hideDescription: '설명 숨기기',
    removeButton: '제거',
    selectedBadge: '선택됨',
    tapToSelect: '탭하여 선택',
    sourcesTitle: '출처',
    youLabel: '당신',
    assistantLabel: "L'Oréal 어시스턴트",
    rtlLabel: 'RTL',
    ltrLabel: 'LTR',
    thinking: '생각 중...',
    draftingResponse: '응답 작성 중',
    localAnswer: '로컬 응답',
    answered: '응답 완료',
    answeredLocally: '로컬에서 응답됨',
    consulting: 'OpenAI에 문의 중',
    buildingRoutine: '루틴 생성 중',
  },
};

function translateUI(lang) {
  if (!TRANSLATIONS[lang]) {
    console.warn('translateUI: unknown language', lang);
    return;
  }

  const t = TRANSLATIONS[lang];
  try {
    document.title = t.title || document.title;
    document.documentElement.lang = lang;

    const studioTitle = document.getElementById('studio-title');
    if (studioTitle) studioTitle.textContent = t.studioTitle;

    const heroCopy = document.querySelector('.hero-copy');
    if (heroCopy) heroCopy.textContent = t.heroCopy;

    const pills = document.querySelectorAll('.hero-pills button');
    pills.forEach(function (btn, i) {
      if (t.pills && t.pills[i]) {
        btn.textContent = t.pills[i].label;
        btn.dataset.suggest = t.pills[i].prompt;
      }
    });

    const productLabEyebrow = document.querySelector('.product-toolbar .eyebrow');
    if (productLabEyebrow) productLabEyebrow.textContent = t.productLabEyebrow;

    const productLabTitle = document.getElementById('product-lab-title');
    if (productLabTitle) productLabTitle.textContent = t.productLabTitle;

    const productSearch = document.getElementById('productSearch');
    if (productSearch) productSearch.placeholder = t.productSearchPlaceholder;

    const categoryButtons = document.querySelectorAll('#categoryFilters .filter-chip');
    categoryButtons.forEach(function (btn) {
      const cat = btn.dataset.category;
      if (t.categories && t.categories[cat]) btn.textContent = t.categories[cat];
    });

    const selectionEyebrow = document.querySelector('.selected-tray .eyebrow');
    if (selectionEyebrow) selectionEyebrow.textContent = t.selectionEyebrow;

    const selectedTitle = document.getElementById('selected-products-title');
    if (selectedTitle) selectedTitle.textContent = t.selectedProductsTitle;

    const clearBtn = document.getElementById('clearSelected');
    if (clearBtn) clearBtn.textContent = t.clearAll;

    const genBtn = document.getElementById('generateRoutine');
    if (genBtn) {
      // if it currently includes a count like "Generate Routine (2)", preserve the " (n)" suffix
      const match = genBtn.textContent.match(/\s*\(.+\)$/);
      genBtn.textContent = t.generateRoutine + (match ? ' ' + match[0] : '');
    }

    const productGridEmpty = document.querySelector('#productGrid .empty-state');
    if (productGridEmpty) productGridEmpty.textContent = t.emptyProducts;

    const selectedEmpty = document.querySelector('#selectedList .empty-state');
    if (selectedEmpty) selectedEmpty.textContent = t.emptySelected;

    const chatHead = document.querySelector('.chat-head');
    if (chatHead) {
      const spans = chatHead.querySelectorAll('span');
      if (spans[0]) spans[0].textContent = t.conversation;
      const statusNode = document.getElementById('status');
      if (statusNode) statusNode.textContent = t.statusReady;
    }

    const systemNote = document.querySelector('.system-note p');
    if (systemNote) systemNote.textContent = t.systemNote;

    const composerTextarea = document.getElementById('question');
    if (composerTextarea) composerTextarea.placeholder = t.composerPlaceholder;

    const hint = document.querySelector('.composer-actions .hint');
    if (hint) hint.textContent = t.hintText;

    const send = document.getElementById('send');
    if (send) send.textContent = t.sendButton;

    // Update a few button/text labels inside product cards / dynamic areas if they're present now
    document.querySelectorAll('.product-badge').forEach(function (el) {
      if (el.textContent === 'Selected' || el.textContent === 'Tap to select') {
        el.textContent = el.textContent === 'Selected' ? t.selectedBadge : t.tapToSelect;
      }
    });

    document.querySelectorAll('.product-details-toggle').forEach(function (btn) {
      if (btn.textContent === 'View description' || btn.textContent === 'Hide description') {
        btn.textContent = btn.textContent === 'View description' ? t.viewDescription : t.hideDescription;
      }
    });

    document.querySelectorAll('.selected-chip button').forEach(function (btn) {
      if (btn.textContent === 'Remove') btn.textContent = t.removeButton;
    });

    // Bubble sources title
    document.querySelectorAll('.bubble-sources-title').forEach(function (el) {
      el.textContent = t.sourcesTitle;
    });

    // Keep language selector in sync if present
    const langSelect = document.getElementById('languageSelect');
    if (langSelect) langSelect.value = lang;

    // Update RTL toggle label to localized text if available
    const rtlToggleBtn = document.getElementById('rtlToggle');
    if (rtlToggleBtn) {
      rtlToggleBtn.textContent = state.rtl ? (t.ltrLabel || 'LTR') : (t.rtlLabel || 'RTL');
    }

  } catch (e) {
    console.error('translateUI error', e);
  }
}

// expose helper on window for easy use
window.translateUI = translateUI;
window.setLanguage = translateUI;
