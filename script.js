const video = document.getElementById('video');
const canvas = document.getElementById('result-canvas');
const ctx = canvas.getContext('2d');
const frameImage = document.getElementById('frame');
const startBtn = document.getElementById('start-btn');
const downloadBtn = document.getElementById('download-btn');
const setFolderBtn = document.getElementById('set-folder-btn');
const countdownDisplay = document.getElementById('countdown-display');
const posePrompt = document.getElementById('pose-prompt');
const flash = document.getElementById('flash');
const snapTemp = document.getElementById('snap-temp');

// Idle Elements
const videoWrapper = document.getElementById('video-wrapper');
const idleContainer = document.getElementById('idle-container');

// Printing Elements
const printingOverlay = document.getElementById('printing-overlay');
const printingText = document.getElementById('printing-text');
const progressFill = document.getElementById('progress-fill');

// Modal Elements
const modal = document.getElementById("preview-modal");
const modalImg = document.getElementById("modal-image");
const closeModal = document.querySelector(".close-modal");

// Photo slot coordinates tuned for 1080x1920 vertical strip layout
const photoWidth = 920;  
const photoHeight = 473; 
const photoX = 80;       
const positions = [290, 773, 1256];

// Christmas Party Prompts
const poseMessages = [
    "Pose 1: Warm Christmas smile! ❄️",
    "Pose 2: Ho, ho, ho together! 🎄",
    "Pose 3: Merry Christmas 2026! ✨"
];

const countdownStages = ["1 ❄️", "2 🎄", "3 ⭐"]; 

let saveDirectoryHandle = null;
let photoCounter = 1; 

function getFilename() {
    const formattedNumber = String(photoCounter).padStart(3, '0');
    return `Senior-Christmas-Photostrip-${formattedNumber}.png`;
}

function drawVideoCover(context, videoElement, x, y, w, h) {
    const videoRatio = videoElement.videoWidth / videoElement.videoHeight;
    const targetRatio = w / h;
    let sWidth = videoElement.videoWidth;
    let sHeight = videoElement.videoHeight;
    let sx = 0;
    let sy = 0;

    if (videoRatio > targetRatio) {
        sWidth = sHeight * targetRatio;
        sx = (videoElement.videoWidth - sWidth) / 2;
    } else {
        sHeight = sWidth / targetRatio;
        sy = (videoElement.videoHeight - sHeight) / 2;
    }

    context.drawImage(videoElement, sx, sy, sWidth, sHeight, x, y, w, h);
}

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

setFolderBtn.addEventListener('click', async () => {
    try {
        saveDirectoryHandle = await window.showDirectoryPicker({ mode: 'readwrite' });
        setFolderBtn.innerText = "❄️ Folder Set!";
        setFolderBtn.classList.add('success-state');
    } catch (err) {
        console.error("User cancelled or failed to set directory.", err);
    }
});

async function runCountdown() {
    for (let i = 3; i > 0; i--) {
        countdownDisplay.innerText = countdownStages[i-1];
        
        countdownDisplay.classList.remove('soft-pop-anim');
        void countdownDisplay.offsetWidth; 
        countdownDisplay.classList.add('soft-pop-anim');
        
        await sleep(1000);
    }
    
    countdownDisplay.innerText = "";
}

function compositeFrameOverlay() {
    // If seniors_frame.jpg is an opaque JPG, use 'darken' so white slots reveal photos
    // while keeping blue borders, stickers, and text; switch to 'source-over' for transparent PNG.
    ctx.save();
    ctx.globalCompositeOperation = frameImage.src.toLowerCase().endsWith('.png')
        ? 'source-over'
        : 'darken';
    ctx.drawImage(frameImage, 0, 0, canvas.width, canvas.height);
    ctx.restore();
}

startBtn.addEventListener('click', async () => {
    startBtn.disabled = true;
    downloadBtn.style.display = 'none';
    posePrompt.style.opacity = 1;
    
    videoWrapper.classList.remove('idle-border');
    idleContainer.style.opacity = '0';

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(frameImage, 0, 0, canvas.width, canvas.height);

    for (let i = 0; i < 3; i++) {
        posePrompt.innerText = poseMessages[i];
        
        await runCountdown();
        
        const yPos = positions[i];
        
        ctx.save();
        ctx.translate(photoX + photoWidth, yPos);
        ctx.scale(-1, 1); 
        if (currentFilter !== 'none') ctx.filter = currentFilter;
        drawVideoCover(ctx, video, 0, 0, photoWidth, photoHeight); 
        ctx.restore();
        
        compositeFrameOverlay();

        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = photoWidth; 
        tempCanvas.height = photoHeight;
        const tCtx = tempCanvas.getContext('2d');
        tCtx.translate(photoWidth, 0); 
        tCtx.scale(-1, 1);
        if (currentFilter !== 'none') tCtx.filter = currentFilter;
        drawVideoCover(tCtx, video, 0, 0, photoWidth, photoHeight); 
        
        snapTemp.src = tempCanvas.toDataURL();
        snapTemp.style.display = 'block';
        
        flash.classList.remove('flash-fade');
        flash.classList.add('flash-active');
        setTimeout(() => {
            flash.classList.remove('flash-active');
            flash.classList.add('flash-fade');
        }, 50);

        snapTemp.classList.remove('snap-anim');
        void snapTemp.offsetWidth;
        snapTemp.classList.add('snap-anim');

        await sleep(800); 
        snapTemp.style.display = 'none'; 
    }

    posePrompt.innerText = "All done! Merry Christmas! ❄️📸";
    
    if (typeof confetti === "function") {
        confetti({
            particleCount: 120,
            spread: 80,
            origin: { y: 0.6 },
            shapes: ['circle', 'square'],
            colors: ['#8ecae6', '#219ebc', '#ffffff', '#bde0fe', '#1d5fa7'] 
        });
    }

    setTimeout(() => { posePrompt.style.opacity = 0; }, 3000);

    await autoSaveRoutine();

    startBtn.innerText = "Retake Photos";
    startBtn.disabled = false;
    
    videoWrapper.classList.add('idle-border');
    idleContainer.style.opacity = '1';
    
    if (!saveDirectoryHandle) {
        downloadBtn.style.display = 'block'; 
    }
});

async function autoSaveRoutine() {
    startBtn.disabled = true;
    
    printingOverlay.style.display = 'flex';
    printingText.innerText = "Wrapping your Christmas strip...";
    progressFill.style.transition = 'none';
    progressFill.style.width = '0%';
    
    setTimeout(() => {
        progressFill.style.transition = 'width 2s linear';
        progressFill.style.width = '100%';
    }, 50);

    await sleep(2000);

    const filename = getFilename();

    if (saveDirectoryHandle) {
        try {
            const fileHandle = await saveDirectoryHandle.getFileHandle(filename, { create: true });
            const writable = await fileHandle.createWritable();
            const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
            await writable.write(blob);
            await writable.close();
            
            printingText.innerText = `Saved successfully! ❄️`;
            photoCounter++; 
        } catch (e) {
            console.error("Autosave failed, falling back to standard download.", e);
            triggerStandardDownload(filename);
            printingText.innerText = "Saved successfully! ❄️";
            photoCounter++;
        }
    } else {
        printingText.innerText = "Ready to save! 📸";
    }

    await sleep(2000);
    printingOverlay.style.display = 'none';
}

function triggerStandardDownload(filename) {
    const imageURL = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = filename;
    link.href = imageURL;
    link.click();
}

downloadBtn.addEventListener('click', () => {
    triggerStandardDownload(getFilename());
    photoCounter++; 
    downloadBtn.style.display = 'none'; 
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

canvas.addEventListener("click", () => {
    if (!startBtn.disabled && startBtn.innerText === "Retake Photos") {
        modal.style.display = "flex";
        modalImg.src = canvas.toDataURL('image/png');
    }
});

closeModal.addEventListener("click", () => {
    modal.style.display = "none";
});

modal.addEventListener("click", (e) => {
    if (e.target === modal) {
        modal.style.display = "none";
    }
});

document.addEventListener('keydown', (event) => {
    if (event.code === 'Escape' && modal.style.display === "flex") {
        modal.style.display = "none";
    }
});