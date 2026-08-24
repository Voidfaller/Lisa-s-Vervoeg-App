const quizConfig = {
	dataUrl: './data/verbs.json',
	questions: [
		{ tense: 'present', person: '1st singular', label: 'ik' },
		{ tense: 'present', person: '2nd singular', label: 'jij' },
		{ tense: 'present', person: '3rd singular', label: 'hij / zij' },
		{ tense: 'present', person: 'plural', label: 'wij' },
		{ tense: 'present', person: 'plural', label: 'jullie' },
		{ tense: 'present', person: 'plural', label: 'zij' }
	]
};

const state = { verbs: [], currentQuestion: null, asked: 0, correct: 0 };

const elements = {
	answer: document.querySelector('#answer'),
	answerForm: document.querySelector('#answer-form'),
	feedback: document.querySelector('#feedback'),
	nextQuestion: document.querySelector('#next-question'),
	prompt: document.querySelector('#question-heading'),
	questionCount: document.querySelector('#question-count'),
	score: document.querySelector('#score')
};

async function loadVerbs() {
	const response = await fetch(quizConfig.dataUrl);
	if (!response.ok) throw new Error(`Could not load verbs: ${response.status}`);
	state.verbs = await response.json();
	showQuestion();
}

function pickRandom(items) {
	return items[Math.floor(Math.random() * items.length)];
}

function presentAnswer(verb, question) {
	return verb.present[question.person];
}

function showQuestion() {
	const verb = pickRandom(state.verbs);
	const question = pickRandom(quizConfig.questions);
	state.currentQuestion = { verb, question, answer: presentAnswer(verb, question) };
	elements.prompt.classList.remove('loading');
	elements.prompt.textContent = `${verb.lemma} - ${question.label}`;
	elements.questionCount.textContent = `Vraag ${state.asked + 1}`;
	elements.answer.value = '';
	elements.answer.disabled = false;
	elements.answerForm.querySelector('button').disabled = false;
	elements.answer.focus();
	elements.feedback.textContent = '';
	elements.feedback.className = 'feedback';
	elements.nextQuestion.classList.remove('visible');
}

function checkAnswer(event) {
	event.preventDefault();
	const submitted = elements.answer.value.trim().toLowerCase();
	if (!submitted) return;
	const isCorrect = submitted === state.currentQuestion.answer;
	state.asked += 1;
	if (isCorrect) state.correct += 1;
	elements.score.textContent = `Score ${state.correct} / ${state.asked}`;
	elements.feedback.className = `feedback ${isCorrect ? 'correct' : 'incorrect'}`;
	elements.feedback.textContent = isCorrect ? 'Goed gedaan.' : `Niet helemaal. Het juiste antwoord is: ${state.currentQuestion.answer}`;
	elements.answer.disabled = true;
	elements.answerForm.querySelector('button').disabled = true;
	elements.nextQuestion.classList.add('visible');
}

elements.answerForm.addEventListener('submit', checkAnswer);
elements.nextQuestion.addEventListener('click', showQuestion);

loadVerbs().catch((error) => {
	elements.prompt.textContent = 'De vragen konden niet worden geladen.';
	elements.feedback.className = 'feedback incorrect';
	elements.feedback.textContent = error.message;
});