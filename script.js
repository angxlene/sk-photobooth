const video = document.getElementById('video');
const canvas = document.getElementById('result-canvas');
const ctx = canvas.getContext('2d');
const frameImage = document.getElementById('frame');
const startBtn = document.getElementById('start-btn');
const downloadBtn = document.getElementById('download-btn');
const countdownDisplay = document.getElementById('countdown-display');
const posePrompt = document.getElementById('pose-prompt');
const flash = document.getElementById('flash');
const snapTemp = document.getElementById('snap-temp');

// Printing Elements
const printingOverlay = document.getElementById('printing-overlay');
const printingText = document.getElementById('printing-text');
const progressFill = document.getElementById('progress-fill');

// Modal Elements
const modal = document.getElementById("preview-modal");
const modalImg = document.getElementById("modal-image");
const closeModal = document.querySelector(".close-modal");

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

// Filters Setup
let currentFilter = 'none';
const filterBtns = document.querySelectorAll('.filter-btn');

filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        filterBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.dataset.filter;
        video.style.filter = currentFilter;
    });
});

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

// Arcade Pulsing Countdown
async function runCountdown() {
    for (let i = 3; i > 0; i--) {
        countdownDisplay.innerText = i;
        
        // Remove and re-add class to trigger CSS animation reflow
        countdownDisplay.classList.remove('pulse-anim');
        void countdownDisplay.offsetWidth; 
        countdownDisplay.classList.add('pulse-anim');
        
        await sleep(1000);
    }
    countdownDisplay.innerText = "";
}

// Main Photobooth Sequence
startBtn.addEventListener('click', async () => {
    startBtn.disabled = true;
    downloadBtn.style.display = 'none';
    posePrompt.style.opacity = 1;

    // Clear and draw background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(frameImage, 0, 0, canvas.width, canvas.height);

    for (let i = 0; i < 3; i++) {
        posePrompt.innerText = poseMessages[i];
        
        await runCountdown();
        
        const yPos = positions[i];
        
        // 1. Draw to Main Canvas (Applying Filter)
        ctx.save();
        ctx.translate(photoX + photoWidth, yPos);
        ctx.scale(-1, 1); 
        if (currentFilter !== 'none') ctx.filter = currentFilter;
        ctx.drawImage(video, 0, 0, photoWidth, photoHeight);
        ctx.restore();
        
        // Redraw frame over the photo edges
        ctx.drawImage(frameImage, 0, 0, canvas.width, canvas.height);

        // 2. Setup Snap & Slide Temp Image
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = photoWidth; 
        tempCanvas.height = photoHeight;
        const tCtx = tempCanvas.getContext('2d');
        tCtx.translate(photoWidth, 0); 
        tCtx.scale(-1, 1);
        if (currentFilter !== 'none') tCtx.filter = currentFilter;
        tCtx.drawImage(video, 0, 0, photoWidth, photoHeight);
        
        snapTemp.src = tempCanvas.toDataURL();
        snapTemp.style.display = 'block';
        
        // Trigger Flash
        flash.classList.remove('flash-fade');
        flash.classList.add('flash-active');
        setTimeout(() => {
            flash.classList.remove('flash-active');
            flash.classList.add('flash-fade');
        }, 50);

        // Trigger Snap Animation Reflow
        snapTemp.classList.remove('snap-anim');
        void snapTemp.offsetWidth;
        snapTemp.classList.add('snap-anim');

        await sleep(800); 
        snapTemp.style.display = 'none'; // hide temp image until next loop
    }

    posePrompt.innerText = "All done! Looking great! 📸";
    startBtn.innerText = "Retake Photos";
    startBtn.disabled = false;
    downloadBtn.style.display = 'block';
    
    // Using the local confetti function
    if (typeof confetti === "function") {
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#b08add', '#f29ebd', '#ffffff']
        });
    }

    setTimeout(() => { posePrompt.style.opacity = 0; }, 3000);
});

// Printing Simulation & Save
downloadBtn.addEventListener('click', async () => {
    // 1. Disable controls
    startBtn.disabled = true;
    downloadBtn.disabled = true;
    
    // 2. Show printing UI
    printingOverlay.style.display = 'flex';
    printingText.innerText = "Printing your beYOUtiful moments...";
    progressFill.style.transition = 'none';
    progressFill.style.width = '0%';
    
    // Small delay to allow CSS reset, then start loading bar
    setTimeout(() => {
        progressFill.style.transition = 'width 2s linear';
        progressFill.style.width = '100%';
    }, 50);

    // 3. Wait for the fake "print" time
    await sleep(2000);

    // 4. Actually download the file
    const imageURL = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `beYOUtiful-Photostrip-${Date.now()}.png`;
    link.href = imageURL;
    link.click();

    // 5. Show Success message
    printingText.innerText = "Saved successfully! 🎉";
    
    // 6. Clean up and restore UI
    await sleep(1500);
    printingOverlay.style.display = 'none';
    startBtn.disabled = false;
    downloadBtn.disabled = false;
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

document.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
        event.preventDefault(); 
        if (!startBtn.disabled) startBtn.click();
    }
    
    if (event.code === 'KeyS') {
        if (downloadBtn.style.display !== 'none' && !downloadBtn.disabled) downloadBtn.click();
    }

    if (event.code === 'KeyF') {
        fullscreenBtn.click();
    }
});

fullscreenBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch((err) => {
            console.error(`Error attempting to enable fullscreen: ${err.message}`);
        });
    } else {
        document.exitFullscreen();
    }
});

document.body.addEventListener('dblclick', () => {
    fullscreenBtn.click();
});

// --- Modal Preview Logic ---

// Open modal when clicking the canvas
canvas.addEventListener("click", () => {
    // Only allow clicking if the photo sequence is done (Save button is visible)
    if (downloadBtn.style.display !== 'none') {
        modal.style.display = "flex";
        modalImg.src = canvas.toDataURL('image/png');
    }
});

// Close modal when clicking the 'X'
closeModal.addEventListener("click", () => {
    modal.style.display = "none";
});

// Close modal when clicking anywhere outside the image
modal.addEventListener("click", (e) => {
    if (e.target === modal) {
        modal.style.display = "none";
    }
});

// Close modal with Escape key
document.addEventListener('keydown', (event) => {
    if (event.code === 'Escape' && modal.style.display === "flex") {
        modal.style.display = "none";
    }
});