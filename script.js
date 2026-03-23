const video = document.getElementById('video');
const canvas = document.getElementById('result-canvas');
const ctx = canvas.getContext('2d');
const frameImage = document.getElementById('frame');
const startBtn = document.getElementById('start-btn');
const downloadBtn = document.getElementById('download-btn');
const countdownDisplay = document.getElementById('countdown-display');
const posePrompt = document.getElementById('pose-prompt');
const flash = document.getElementById('flash');

// Centered layout for a 1080x1920 canvas
const photoWidth = 900;  
const photoHeight = 453; 
const photoX = 90;       

const positions = [300, 783, 1266];

// Fun, empowering prompts for each pose
const poseMessages = [
    "Pose 1: Show your smile! ✨",
    "Pose 2: Fierce & Confident! 👑",
    "Pose 3: beYOUtiful! 💖"
];

async function startCamera() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 } });
        video.srcObject = stream;
    } catch (err) {
        console.error("Camera error:", err);
        alert("Please allow camera access.");
    }
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function runCountdown() {
    for (let i = 3; i > 0; i--) {
        countdownDisplay.innerText = i;
        await sleep(1000);
    }
    countdownDisplay.innerText = "";
}

// Main Photobooth Sequence
startBtn.addEventListener('click', async () => {
    startBtn.disabled = true;
    downloadBtn.style.display = 'none';
    posePrompt.style.opacity = 1;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(frameImage, 0, 0, canvas.width, canvas.height);

    for (let i = 0; i < 3; i++) {
        // Update the prompt text for the current pose
        posePrompt.innerText = poseMessages[i];
        
        await runCountdown();
        
        const yPos = positions[i];
        
        ctx.save();
        ctx.translate(photoX + photoWidth, yPos);
        ctx.scale(-1, 1); 
        ctx.drawImage(video, 0, 0, photoWidth, photoHeight);
        ctx.restore();

        ctx.drawImage(frameImage, 0, 0, canvas.width, canvas.height);

        // Trigger realistic camera flash
        flash.classList.remove('flash-fade');
        flash.classList.add('flash-active');
        
        // Let the flash show, then quickly fade it out
        setTimeout(() => {
            flash.classList.remove('flash-active');
            flash.classList.add('flash-fade');
        }, 50);

        await sleep(600); 
    }

    posePrompt.innerText = "All done! Looking great! 📸";
    startBtn.innerText = "Retake Photos";
    startBtn.disabled = false;
    downloadBtn.style.display = 'block';
    
    // Trigger celebratory confetti when the photos are ready!
    confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#b08add', '#f29ebd', '#ffffff']
    });

    setTimeout(() => { posePrompt.style.opacity = 0; }, 3000);
});

downloadBtn.addEventListener('click', () => {
    const imageURL = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `beYOUtiful-Photostrip-${Date.now()}.png`;
    link.href = imageURL;
    link.click();
});

function drawInitialFrame() {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(frameImage, 0, 0, canvas.width, canvas.height);
}

if (frameImage.complete) {
    drawInitialFrame();
} else {
    frameImage.onload = drawInitialFrame;
}

startCamera();

// --- Event-Ready Operator Controls ---

const fullscreenBtn = document.getElementById('fullscreen-btn');

// 1. Keyboard Shortcuts
document.addEventListener('keydown', (event) => {
    // Prevent default scrolling when hitting space
    if (event.code === 'Space') {
        event.preventDefault(); 
        if (!startBtn.disabled) startBtn.click();
    }
    
    // Press 'S' to save
    if (event.code === 'KeyS' || event.code === 'KeyS') {
        if (downloadBtn.style.display !== 'none') downloadBtn.click();
    }

    // Press 'F' to toggle fullscreen
    if (event.code === 'KeyF' || event.code === 'KeyF') {
        fullscreenBtn.click();
    }
});

// 2. Fullscreen Toggle Logic
fullscreenBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch((err) => {
            console.error(`Error attempting to enable fullscreen: ${err.message}`);
        });
    } else {
        document.exitFullscreen();
    }
});

// Optional: Double-click the background to go fullscreen quickly
document.body.addEventListener('dblclick', () => {
    fullscreenBtn.click();
});