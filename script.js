// =====================================
// HOLLOW PURPLE - GOJO SATORU
// Hand Gesture Energy Engine
// =====================================

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const video = document.getElementById("camera");
const statusText = document.getElementById("status");
const startButton = document.getElementById("start");
const flash = document.getElementById("flash");

let particles = [];
let hands = null;
let camera = null;
let isRunning = false;

let currentGesture = "DORMANT";

// =====================================
// CANVAS SETUP
// =====================================

function resizeCanvas() {
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

// =====================================
// PARTICLE ENGINE
// =====================================

function createEnergy(x, y, color, amount = 8) {

for (let i = 0; i < amount; i++) {

    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 7 + 2;

    particles.push({
        x,
        y,

        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,

        size: Math.random() * 5 + 2,
        life: 1,
        color
    });
}

}

// =====================================
// ENERGY FUNCTIONS
// =====================================

function blueEnergy(x, y) {
createEnergy(x, y, "#008cff", 5);
}

function redEnergy(x, y) {
createEnergy(x, y, "#ff183c", 5);
}

function purpleEnergy(x, y) {
createEnergy(x, y, "#a000ff", 12);
createEnergy(x, y, "#ffffff", 5);
}

// =====================================
// PARTICLE RENDERING
// =====================================

function updateEnergy() {

ctx.clearRect(0, 0, canvas.width, canvas.height);

particles = particles.filter(p => p.life > 0);

for (const p of particles) {

    p.x += p.vx;
    p.y += p.vy;

    p.life -= 0.018;

    ctx.globalAlpha = Math.max(0, p.life);

    ctx.shadowBlur = 20;
    ctx.shadowColor = p.color;

    ctx.fillStyle = p.color;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
}

ctx.globalAlpha = 1;
ctx.shadowBlur = 0;

requestAnimationFrame(updateEnergy);

}

updateEnergy();

// =====================================
// STATUS DISPLAY
// =====================================

function setStatus(message) {
statusText.textContent = "CURSED ENERGY: " + message;
}

// =====================================
// HAND POSITION
// =====================================

function getPosition(landmark) {

return {
    x: (1 - landmark.x) * canvas.width,
    y: landmark.y * canvas.height
};

}

// =====================================
// FINGER DETECTION
// =====================================

function isFingerOpen(landmarks, tip, pip) {

return landmarks[tip].y < landmarks[pip].y;

}

// =====================================
// GESTURE RECOGNITION
// =====================================

function detectGesture(landmarks) {

const indexOpen = isFingerOpen(landmarks, 8, 6);
const middleOpen = isFingerOpen(landmarks, 12, 10);

const ringOpen = isFingerOpen(landmarks, 16, 14);
const pinkyOpen = isFingerOpen(landmarks, 20, 18);

if (indexOpen && middleOpen && ringOpen && pinkyOpen) {
    return "PURPLE";
}

if (indexOpen && !middleOpen && !ringOpen && !pinkyOpen) {
    return "BLUE";
}

if (!indexOpen && middleOpen && !ringOpen && !pinkyOpen) {
    return "RED";
}

return "DORMANT";

}

// =====================================
// MEDIAPIPE RESULTS
// =====================================

function onResults(results) {

if (!results.multiHandLandmarks ||
    results.multiHandLandmarks.length === 0) {

    setStatus("DORMANT");
    return;
}

for (const landmarks of results.multiHandLandmarks) {

    const gesture = detectGesture(landmarks);

    const index = getPosition(landmarks[8]);
    const middle = getPosition(landmarks[12]);

    if (gesture === "BLUE") {

        setStatus("BLUE ENERGY 🔵");
        blueEnergy(index.x, index.y);

    }

    else if (gesture === "RED") {

        setStatus("RED ENERGY 🔴");
        redEnergy(middle.x, middle.y);

    }

    else if (gesture === "PURPLE") {

        setStatus("HOLLOW PURPLE 🟣");

        const centerX = (index.x + middle.x) / 2;
        const centerY = (index.y + middle.y) / 2;

        purpleEnergy(centerX, centerY);

    }

    else {
        setStatus("DORMANT");
    }

}

}

// =====================================
// CAMERA ACTIVATION
// =====================================

async function startCamera() {

if (isRunning) return;

try {

    setStatus("INITIALIZING...");

    hands = new Hands({
        locateFile: file =>
            `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
    });

    hands.setOptions({
        maxNumHands: 2,
        modelComplexity: 1,
        minDetectionConfidence: 0.7,
        minTrackingConfidence: 0.7
    });

    hands.onResults(onResults);

    camera = new Camera(video, {

        onFrame: async () => {
            await hands.send({ image: video });
        },

        width: 640,
        height: 480

    });

    await camera.start();

    isRunning = true;

    startButton.textContent = "CURSED ENERGY ACTIVE";

    setStatus("AWAKENED");

}

catch (error) {

    console.error("Camera error:", error);

    setStatus("CAMERA ERROR");

    alert(
        "Camera could not start. Allow camera permission and use HTTPS."
    );

}

}

// =====================================
// END OF ENERGY ENGINE
// =====================================
