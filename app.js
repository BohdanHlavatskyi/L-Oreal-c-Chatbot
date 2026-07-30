const transcript = document.getElementById('transcript');
const composer = document.getElementById('composer');
const questionInput = document.getElementById('question');
const status = document.getElementById('status');
const sendButton = document.getElementById('send');
const suggestionButtons = document.querySelectorAll('[data-suggest]');

const conversation = [];

function classifyQuestion(question) {
  const lower = question.toLowerCase();

  if (/foundation|shade|match|concealer|coverage|base|finish/.test(lower)) {
    return 'makeup';
  }

  if (/hair|haircare|frizz|dry ends|shampoo|conditioner|mask|curl|split ends/.test(lower)) {
    return 'haircare';
  }

  if (/skin|skincare|dry|oily|sensitive|acne|serum|moisturizer|spf|cleanser|toner/.test(lower)) {
    return 'skincare';
  }

  return 'beauty';
}

function buildLocalAnswer(question) {
  const topic = classifyQuestion(question);
  const lower = question.toLowerCase();

  if (topic === 'skincare') {
    if (/dry|dehydrated|tight|flaky/.test(lower)) {
      return "For dry skin, use a gentle hydrating cleanser, a serum with hyaluronic acid or glycerin, a richer moisturizer with ceramides or squalane, and SPF in the morning. At night, keep the routine simple and avoid strong exfoliants on very dry days.";
    }

    if (/sensitive|irritated|red|reactive/.test(lower)) {
      return "For sensitive skin, keep the routine minimal: a fragrance-light cleanser, a barrier-supporting moisturizer, and daily SPF. Patch test new products and introduce actives slowly.";
    }

    return "A solid skincare routine is cleanser, serum, moisturizer, and SPF in the morning. If you tell me your skin type or concern, I can narrow it down to a more specific routine.";
  }

  if (topic === 'makeup') {
    if (/dry|dehydrated/.test(lower)) {
      return "For dry skin, choose a hydrating or radiant foundation, prep with moisturizer, and avoid very matte base products. A softer, dewier finish usually looks smoother on dry skin.";
    }

    return "For foundation, start with your undertone, current shade, and finish preference. I can suggest a matte, natural, or radiant L'Oréal direction once you tell me whether you want light, medium, or full coverage.";
  }

  if (topic === 'haircare') {
    if (/dry|frizz|damaged/.test(lower)) {
      return "For dry or frizzy hair, use a moisturizing shampoo, a rich conditioner, and a weekly mask. Add a leave-in cream or serum on mid-lengths and ends for smoother definition.";
    }

    return "For haircare, keep it simple: use a cleansing shampoo, a nourishing conditioner, and a weekly mask if your hair feels dry or frizzy. If you want, I can tailor a L'Oréal routine for color-treated, curly, or straight hair.";
  }

  return "I can help with beauty recommendations, routines, and product selection, and I can also answer general questions. Ask me again with a bit more detail and I\'ll give you a direct answer.";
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
  turn.appendChild(createBubble('assistant', assistantText, assistantLabel || "L'Oréal Assistant"));

  transcript.appendChild(turn);
  scrollToBottom();

  return turn.lastElementChild;
}

function seedSuggestion(text) {
  questionInput.value = text;
  questionInput.focus();
  composer.requestSubmit();
}

suggestionButtons.forEach((button) => {
  button.addEventListener('click', () => seedSuggestion(button.dataset.suggest || ''));
});

composer.addEventListener('submit', async (event) => {
  event.preventDefault();

  const userQuestion = questionInput.value.trim();
  if (!userQuestion) {
    questionInput.focus();
    return;
  }

  conversation.push({ role: 'user', content: userQuestion });
  const assistantBubble = appendTurn(userQuestion, 'Thinking...', 'Drafting response');
  questionInput.value = '';

  sendButton.disabled = true;
  questionInput.disabled = true;
  setStatus('Consulting OpenAI');

  try {
    let assistantText = '';

    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: userQuestion,
        messages: conversation.slice(-12),
      }),
    });

    const rawResponse = await response.text();
    const payload = rawResponse ? JSON.parse(rawResponse) : {};

    if (response.ok && payload.answer) {
      assistantText = String(payload.answer).trim();
      setStatus(payload.mode === 'openai' ? 'Answered' : 'Ready');
    } else {
      assistantText = buildLocalAnswer(userQuestion);
      setStatus('Answered locally');
    }

    assistantBubble.lastElementChild.textContent = assistantText;
    assistantBubble.firstElementChild.textContent = "L'Oréal Assistant";
    conversation.push({ role: 'assistant', content: assistantText });
  } catch (error) {
    const assistantText = buildLocalAnswer(userQuestion);
    assistantBubble.lastElementChild.textContent = assistantText;
    assistantBubble.firstElementChild.textContent = 'Error';
    conversation.push({ role: 'assistant', content: assistantText });
    setStatus('Answered locally');
  } finally {
    sendButton.disabled = false;
    questionInput.disabled = false;
    questionInput.focus();
    scrollToBottom();
  }
});

questionInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    composer.requestSubmit();
  }
});