let questions = {};
let currentQuestions = [];
let currentQuestionIndex = 0;
let score = 0;
let selectedCategory = null;

// DOM Elements
const homeScreen = document.getElementById('home-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultScreen = document.getElementById('result-screen');

const categoryCards = document.querySelectorAll('.category-card');
const startBtn = document.getElementById('start-btn');
const nextBtn = document.getElementById('next-btn');
const retryBtn = document.getElementById('retry-btn');
const homeBtn = document.getElementById('home-btn');

const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const progressIndicator = document.getElementById('question-counter');
const progressBar = document.getElementById('progress-bar');
const categoryLabel = document.getElementById('category-label');

const finalScore = document.getElementById('final-score');
const feedbackText = document.getElementById('feedback-text');
const resultEmoji = document.getElementById('result-emoji');

// Initialize App
async function init() {
    try {
        const response = await fetch('questions.json');
        questions = await response.json();
    } catch (error) {
        console.error('Error loading questions:', error);
    }
}

// Category Selection
categoryCards.forEach(card => {
    card.addEventListener('click', () => {
        categoryCards.forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        selectedCategory = card.dataset.category;
        startBtn.disabled = false;
        startBtn.classList.remove('disabled');
    });
});

// Start Quiz
startBtn.addEventListener('click', () => {
    if (!selectedCategory) return;
    
    currentQuestions = questions[selectedCategory];
    currentQuestionIndex = 0;
    score = 0;
    
    categoryLabel.textContent = selectedCategory.replace('_', ' ');
    
    switchScreen(homeScreen, quizScreen);
    loadQuestion();
});

function loadQuestion() {
    const question = currentQuestions[currentQuestionIndex];
    questionText.textContent = question.question;
    optionsContainer.innerHTML = '';
    nextBtn.style.display = 'none';
    
    // Update progress
    const progress = ((currentQuestionIndex + 1) / currentQuestions.length) * 100;
    progressBar.style.width = `${progress}%`;
    progressIndicator.textContent = `Question ${currentQuestionIndex + 1}/${currentQuestions.length}`;

    question.options.forEach((option, index) => {
        const button = document.createElement('button');
        button.classList.add('option-btn');
        button.innerHTML = `<span>${String.fromCharCode(65 + index)}.</span> ${option}`;
        button.addEventListener('click', () => selectOption(index));
        optionsContainer.appendChild(button);
    });
}

function selectOption(selectedIndex) {
    const question = currentQuestions[currentQuestionIndex];
    const options = optionsContainer.querySelectorAll('.option-btn');
    
    if (options[0].classList.contains('disabled')) return;

    options.forEach((btn, index) => {
        btn.classList.add('disabled');
        if (index === question.answer) {
            btn.classList.add('correct');
        } else if (index === selectedIndex) {
            btn.classList.add('wrong');
        }
    });

    if (selectedIndex === question.answer) {
        score++;
    }

    nextBtn.style.display = 'block';
    if (currentQuestionIndex === currentQuestions.length - 1) {
        nextBtn.textContent = 'See Results';
    } else {
        nextBtn.textContent = 'Next Question';
    }
}

nextBtn.addEventListener('click', () => {
    currentQuestionIndex++;
    if (currentQuestionIndex < currentQuestions.length) {
        loadQuestion();
    } else {
        showResults();
    }
});

function showResults() {
    switchScreen(quizScreen, resultScreen);
    finalScore.textContent = score;
    document.querySelector('.total').textContent = `/ ${currentQuestions.length}`;
    
    const percentage = (score / currentQuestions.length) * 100;
    
    if (percentage === 100) {
        resultEmoji.textContent = '🏆';
        feedbackText.textContent = "Perfect Score! You're a true master!";
    } else if (percentage >= 80) {
        resultEmoji.textContent = '🔥';
        feedbackText.textContent = "Amazing job! You really know your stuff.";
    } else if (percentage >= 60) {
        resultEmoji.textContent = '✨';
        feedbackText.textContent = "Well done! A solid performance.";
    } else {
        resultEmoji.textContent = '📚';
        feedbackText.textContent = "Keep practicing! You'll get better.";
    }
}

function switchScreen(from, to) {
    from.classList.remove('active');
    setTimeout(() => {
        to.classList.add('active');
    }, 50);
}

// Reset and Navigation
retryBtn.addEventListener('click', () => {
    currentQuestionIndex = 0;
    score = 0;
    switchScreen(resultScreen, quizScreen);
    loadQuestion();
});

homeBtn.addEventListener('click', () => {
    switchScreen(resultScreen, homeScreen);
    categoryCards.forEach(c => c.classList.remove('selected'));
    selectedCategory = null;
    startBtn.disabled = true;
    startBtn.classList.add('disabled');
});

init();
