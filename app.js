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
