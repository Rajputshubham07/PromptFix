/**
 * PromptFix AI - Logic Engine (Vanilla JS Edition)
 */

const translationMap = {
    'banana': 'create', 'chahiye': 'needed', 'karo': 'do', 'app': 'application',
    'website': 'website', 'page': 'page', 'kaise': 'how to', 'karna': 'to do',
    'hai': 'is', 'ek': 'a', 'login': 'login', 'signup': 'signup', 'dashboard': 'dashboard'
};

const agents = {
    'GitHub Copilot': (p) => `// [COPILOT OPTIMIZED]\n// Task: ${p}\n\n/**\n * @description: Build high-quality code.\n */\nconst Component = () => {\n  // Logic...\n};`,
    'Cursor': (p) => `### 🚀 CURSOR WORKFLOW\n@Context: Building ${p}\n\n@Action: Create src/components/Feature.js\n@Style: Use glassmorphism.\n\nPlease follow modular patterns.`,
    'Claude': (p) => `### 🎭 CLAUDE DETAILED REQUEST\nGoal: Develop ${p}\n\nDetailed Requirements:\n1. Tech Stack: React + CSS Modules\n2. Design: Premium SaaS aesthetics\n\nPlease explain your reasoning.`,
    'Generic AI': (p) => `### 🎯 OBJECTIVE\nImplement: ${p}\n\n### 🛠 TECH STACK\n- Frontend: React\n- Styling: Modern CSS\n\n### ✨ FEATURES\n- Responsive UI\n- Dynamic interactions`
};

// --- Core Logic ---

function normalizeInput(text) {
    let cleaned = text.toLowerCase().trim();
    Object.keys(translationMap).forEach(key => {
        cleaned = cleaned.replace(new RegExp(`\\b${key}\\b`, 'g'), translationMap[key]);
    });
    return cleaned;
}

function analyzePrompt(text) {
    const normalized = normalizeInput(text);
    const errors = [];
    let score = 100;

    if (text.length < 30) { errors.push("Missing context: Prompt is too short."); score -= 30; }
    if (!normalized.includes('using') && !normalized.includes('with')) { errors.push("Missing tech stack details."); score -= 20; }
    if (!normalized.includes('feature') && !normalized.includes('login') && !normalized.includes('dashboard')) { errors.push("Vague functionality details."); score -= 20; }
    if (!/[\.\?\!]/.test(text)) { errors.push("Poor structure: No punctuation."); score -= 10; }

    return {
        score: Math.max(score, 10),
        errors: errors.length > 0 ? errors : ["No structural errors detected."],
        normalized
    };
}

// --- UI Interaction ---

const input = document.getElementById('prompt-input');
const languageBadge = document.getElementById('language-badge');
const refineBtn = document.getElementById('refine-btn');
const findErrorsBtn = document.getElementById('find-errors-btn');
const loadingOverlay = document.getElementById('loading-overlay');
const refinedOutput = document.getElementById('refined-output');
const errorList = document.getElementById('error-list');
const circleScore = document.getElementById('circle-score');
const headerScore = document.getElementById('header-score');
const scoreDescription = document.getElementById('score-description');
const copyBtn = document.getElementById('copy-btn');
const agentSelect = document.getElementById('agent-select');
const suggestionsArea = document.getElementById('suggestions-area');
const suggestionsChips = document.getElementById('suggestions-chips');
const historyList = document.getElementById('history-list');

let lastResult = "";

// 1. Language Detection
input.addEventListener('input', (e) => {
    const val = e.target.value;
    if (!val.trim()) { languageBadge.textContent = "Waiting..."; return; }
    const hasHindi = /[\u0900-\u097F]/.test(val);
    const hasEnglish = /[a-zA-Z]/.test(val);
    languageBadge.textContent = (hasHindi && hasEnglish) ? "Hinglish" : hasHindi ? "Hindi" : "English";
});

// 2. Tab Switching
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        const target = tab.dataset.tab;
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.output-tab-content').forEach(c => c.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById(`${target}-content`).classList.add('active');
    });
});

// 3. Main Actions
async function process(action) {
    const text = input.value.trim();
    if (!text) return;

    loadingOverlay.classList.remove('hidden');
    document.getElementById('loading-status').textContent = `Tailoring for ${agentSelect.value}...`;
    
    // Simulate Processing
    await new Promise(r => setTimeout(r, 1200));

    const analysis = analyzePrompt(text);
    const mode = action === 'refine' ? 'refine' : 'errors';
    
    // Update Score
    headerScore.textContent = analysis.score;
    circleScore.textContent = analysis.score;
    headerScore.parentElement.style.color = analysis.score > 70 ? '#10b981' : '#f59e0b';
    scoreDescription.textContent = analysis.score > 70 ? 'Excellent structure detected!' : 'Needs more technical details.';

    // Update Errors
    errorList.innerHTML = analysis.errors.map(err => `
        <div class="error-item">
            <i data-lucide="shield"></i>
            <span>${err}</span>
        </div>
    `).join('');

    if (action === 'refine') {
        const selectedAgent = agentSelect.value;
        lastResult = agents[selectedAgent](analysis.normalized);
        typewriter(lastResult);
        suggestionsArea.classList.remove('hidden');
        suggestionsChips.innerHTML = [
            'Add UI requirements', 'Specify tech version', 'Mention user flow'
        ].map(s => `<div class="s-chip">${s}</div>`).join('');
        
        // Show Refine Tab
        document.querySelector('.tab[data-tab="refine"]').click();
    } else {
        // Show Errors Tab
        document.querySelector('.tab[data-tab="errors"]').click();
    }

    // Add to History
    updateHistory(text);

    loadingOverlay.classList.add('hidden');
    copyBtn.classList.remove('hidden');
    lucide.createIcons();
}

function typewriter(text) {
    refinedOutput.innerHTML = `<pre></pre>`;
    const pre = refinedOutput.querySelector('pre');
    let i = 0;
    const interval = setInterval(() => {
        pre.textContent += text.charAt(i);
        i++;
        if (i >= text.length) clearInterval(interval);
    }, 5);
}

function updateHistory(text) {
    const snippet = text.slice(0, 30) + (text.length > 30 ? '...' : '');
    const time = new Date().toLocaleTimeString();
    const item = document.createElement('div');
    item.className = 'history-item';
    item.innerHTML = `<span class="h-text">${snippet}</span><span class="h-date">${time}</span>`;
    
    const firstChild = historyList.firstChild;
    if (historyList.querySelector('.empty-history')) historyList.innerHTML = '';
    historyList.insertBefore(item, historyList.firstChild);
}

refineBtn.addEventListener('click', () => process('refine'));
findErrorsBtn.addEventListener('click', () => process('errors'));

// 4. Copy Logic
copyBtn.addEventListener('click', () => {
    const textToCopy = document.querySelector('.tab.active').dataset.tab === 'refine' ? lastResult : errorList.innerText;
    navigator.clipboard.writeText(textToCopy);
    const span = copyBtn.querySelector('span');
    span.textContent = "Copied!";
    setTimeout(() => span.textContent = "Copy", 2000);
});
