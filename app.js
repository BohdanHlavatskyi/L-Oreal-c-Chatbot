const transcript = document.getElementById('transcript');
const composer = document.getElementById('composer');
const questionInput = document.getElementById('question');
const status = document.getElementById('status');
const sendButton = document.getElementById('send');
const suggestionButtons = document.querySelectorAll('[data-suggest]');

const conversation = [];

function classifyQuestion(question) {
  const lower = question.toLowerCase();

  if (!/l'or[eé]al|loreal|skincare|skin|foundation|makeup|hair|haircare|serum|moisturizer|cleanser|spf|routine|shade|frizz|curl|shampoo|conditioner/.test(lower)) {
    return 'unrelated';
  }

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

  if (topic === 'unrelated') {
    return "I can only help with L'Oréal products, ingredients, and beauty routines. Ask me about skincare, makeup, haircare, or choosing a product for your routine.";
  }

  if (topic === 'makeup') {
    return "For foundation, start with your undertone, current shade, and finish preference. I can suggest a matte, natural, or radiant L'Oréal direction once you tell me whether you want light, medium, or full coverage.";
  }

  if (topic === 'haircare') {
    return "For haircare, keep it simple: use a cleansing shampoo, a nourishing conditioner, and a weekly mask if your hair feels dry or frizzy. If you want, I can tailor a L'Oréal routine for color-treated, curly, or straight hair.";
  }

  if (topic === 'skincare') {
    return "A good L'Oréal skincare routine usually follows: cleanser, serum, moisturizer, and SPF in the morning. If your skin is dry or sensitive, I can help narrow it down to a gentler routine.";
  }

  return "I can help with L'Oréal beauty recommendations, routines, and product selection. Tell me whether you want skincare, makeup, or haircare guidance.";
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