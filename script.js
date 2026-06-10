const qrInput = document.getElementById('qr-input');
const generateBtn = document.getElementById('generate-btn');
const qrBox = document.getElementById('qr-box');
const qrImage = document.getElementById('qr-image');
const downloadBtn = document.getElementById('download-btn');
const themeToggle = document.getElementById('theme-toggle');
const qrForm = document.getElementById('qr-form');
const themeColorMeta = document.querySelector('meta[name="theme-color"]');

function setStatus(message, isLoading = false) {
    generateBtn.innerText = message;
    generateBtn.disabled = isLoading;
}

function showNotification(message, type = 'error') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: ${type === 'error' ? '#ef4444' : '#10b981'};
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        font-size: 14px;
        z-index: 1000;
        animation: slideDown 0.3s ease;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    `;

    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

async function prepareDownload(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch QR code');
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        downloadBtn.href = objectUrl;
    } catch (error) {
        downloadBtn.href = url;
    }
}

function setTheme(theme) {
    const isDark = theme === 'dark';
    document.body.classList.toggle('dark-mode', isDark);
    themeToggle.textContent = isDark ? '☀️' : '🌙';
    themeToggle.setAttribute('aria-label', isDark ? 'Enable light mode' : 'Enable dark mode');
    if (themeColorMeta) {
        themeColorMeta.setAttribute('content', isDark ? '#1e293b' : '#2563eb');
    }
    localStorage.setItem('qrTheme', theme);
}

function toggleTheme() {
    const currentTheme = document.body.classList.contains('dark-mode') ? 'dark' : 'light';
    setTheme(currentTheme === 'dark' ? 'light' : 'dark');
}

function generateQRCode() {
    const inputValue = qrInput.value.trim();

    if (!inputValue) {
        showNotification('Please enter text or a URL first', 'error');
        qrInput.focus();
        return;
    }

    if (inputValue.length > 2953) {
        showNotification('Text is too long for QR code. Please use less than 2953 characters', 'error');
        return;
    }

    setStatus('Generating...', true);
    qrBox.classList.add('hidden');
    downloadBtn.removeAttribute('href');

    const qrSize = 250;
    const apiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${qrSize}x${qrSize}&data=${encodeURIComponent(inputValue)}&format=png`;
    
    qrImage.src = apiUrl;
    prepareDownload(apiUrl);
}

generateBtn.addEventListener('click', generateQRCode);
qrForm.addEventListener('submit', (e) => {
    e.preventDefault();
    generateQRCode();
});

qrInput.addEventListener('keyup', (event) => {
    if (event.key === 'Enter') {
        generateQRCode();
        return;
    }

    if (!qrInput.value.trim()) {
        qrBox.classList.add('hidden');
    }
});

themeToggle.addEventListener('click', toggleTheme);

const savedTheme = localStorage.getItem('qrTheme') || 'light';
setTheme(savedTheme);

qrImage.addEventListener('load', () => {
    qrBox.classList.remove('hidden');
    setStatus('Generate QR Code', false);
    showNotification('QR Code generated successfully!', 'success');
});

qrImage.addEventListener('error', () => {
    showNotification('Failed to generate QR code. Please try again', 'error');
    setStatus('Generate QR Code', false);
});

// Set initial button state
setStatus('Generate QR Code', false);