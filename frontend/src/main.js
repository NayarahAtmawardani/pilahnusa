import * as tf from '@tensorflow/tfjs';
import * as mobilenet from '@tensorflow-models/mobilenet';
import { getHistory, saveHistory } from './api';

// --- State Management ---
let model = null;
let currentPrediction = null;
let stream = null;

// --- DOM Elements ---
const views = {
    home: document.getElementById('view-home'),
    scan: document.getElementById('view-scan'),
    history: document.getElementById('view-history'),
    guide: document.getElementById('view-guide')
};

const navItems = [
    { side: 'side-nav-home', bot: 'bot-nav-home', view: 'home' },
    { side: 'side-nav-scan', bot: 'bot-nav-scan', view: 'scan' },
    { side: 'side-nav-history', bot: 'bot-nav-history', view: 'history' },
    { side: 'side-nav-guide', bot: 'bot-nav-guide', view: 'guide' }
];

const video = document.getElementById('video');
const loadingOverlay = document.getElementById('loading-overlay');
const resultCard = document.getElementById('result-card');
const resultLabel = document.getElementById('result-label');
const resultConfidenceText = document.getElementById('result-confidence-text');
const resultConfidenceBar = document.getElementById('result-confidence-bar');
const historyContainer = document.getElementById('history-container');

// --- View Controller ---
const showView = (viewName) => {
    Object.keys(views).forEach(key => {
        views[key].classList.toggle('hidden', key !== viewName);
    });

    // Update Nav UI
    navItems.forEach(item => {
        const sideBtn = document.getElementById(item.side);
        const botBtn = document.getElementById(item.bot);
        
        const isActive = item.view === viewName;
        
        // Sidebar styling
        sideBtn.classList.toggle('bg-green-50', isActive);
        sideBtn.classList.toggle('text-primary', isActive);
        sideBtn.classList.toggle('font-bold', isActive);
        sideBtn.classList.toggle('text-slate-500', !isActive);
        
        // Bottom nav styling
        botBtn.classList.toggle('text-primary', isActive);
        botBtn.classList.toggle('text-slate-400', !isActive);
    });

    if (viewName === 'scan') startCamera();
    else stopCamera();

    if (viewName === 'history') loadHistoryData();
};

// --- Camera & AI Logic ---
const startCamera = async () => {
    loadingOverlay.classList.remove('hidden');
    resultCard.classList.add('hidden');
    
    try {
        // Load model if not already loaded
        if (!model) {
            await tf.ready();
            model = await mobilenet.load({ version: 1, alpha: 0.25 });
        }
        loadingOverlay.classList.add('hidden');

        // Start stream
        stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' },
            audio: false
        });
        video.srcObject = stream;
    } catch (error) {
        console.error('Camera/AI Error:', error);
        alert('Gagal mengakses kamera atau memuat model AI.');
        showView('home');
    }
};

const stopCamera = () => {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
        video.srcObject = null;
    }
};

const handleCapture = async () => {
    if (!model) return;

    // Capture frame and predict
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);

    try {
        const predictions = await model.classify(canvas);
        if (predictions && predictions.length > 0) {
            currentPrediction = predictions[0];
            renderResult(currentPrediction);
        }
    } catch (error) {
        console.error('Prediction Error:', error);
        alert('Gagal melakukan identifikasi.');
    }
};

const renderResult = (prediction) => {
    resultLabel.textContent = prediction.className;
    const confidence = Math.round(prediction.probability * 100);
    resultConfidenceText.textContent = `${confidence}%`;
    resultConfidenceBar.style.width = `${confidence}%`;
    
    resultCard.classList.remove('hidden');
    resultCard.scrollIntoView({ behavior: 'smooth' });
};

// --- Data Logic ---
const loadHistoryData = async () => {
    historyContainer.innerHTML = '<div class="p-12 text-center text-slate-400">Memuat riwayat...</div>';
    try {
        const history = await getHistory();
        if (history.length === 0) {
            historyContainer.innerHTML = '<div class="p-12 text-center text-slate-400 bg-white rounded-[32px] border border-dashed">Belum ada riwayat scan.</div>';
            return;
        }

        historyContainer.innerHTML = history.map(item => `
            <div class="bg-white p-6 rounded-[24px] shadow-sm border border-slate-100 flex items-center justify-between">
                <div class="flex items-center gap-4">
                    <div class="w-12 h-12 bg-green-50 text-primary rounded-xl flex items-center justify-center font-bold">
                        <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
                    </div>
                    <div>
                        <h4 class="font-bold text-slate-900">${item.label}</h4>
                        <p class="text-xs text-slate-400">${new Date(item.timestamp).toLocaleString('id-ID')}</p>
                    </div>
                </div>
                <div class="text-right">
                    <span class="px-3 py-1 bg-green-50 text-primary text-sm font-black rounded-full">${item.confidence}%</span>
                </div>
            </div>
        `).join('');
    } catch (error) {
        historyContainer.innerHTML = '<div class="p-12 text-center text-red-400">Gagal memuat riwayat.</div>';
    }
};

const handleSave = async () => {
    if (!currentPrediction) return;

    try {
        await saveHistory({
            label: currentPrediction.className,
            confidence: Math.round(currentPrediction.probability * 100)
        });
        alert('Riwayat berhasil disimpan!');
        showView('history');
    } catch (error) {
        alert('Gagal menyimpan riwayat.');
    }
};

// --- Event Listeners ---
navItems.forEach(item => {
    document.getElementById(item.side).onclick = () => showView(item.view);
    document.getElementById(item.bot).onclick = () => showView(item.view);
});

document.getElementById('btn-scan-now').onclick = () => showView('scan');
document.getElementById('btn-close-scan').onclick = () => showView('home');
document.getElementById('btn-capture').onclick = handleCapture;
document.getElementById('btn-retry').onclick = () => resultCard.classList.add('hidden');
document.getElementById('btn-save').onclick = handleSave;
document.getElementById('btn-refresh-history').onclick = loadHistoryData;

// Initialize
showView('home');
