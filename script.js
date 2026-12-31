const video = document.getElementById("camera");
const canvas = document.getElementById("effects");
const ctx = canvas.getContext("2d");

const startBtn = document.getElementById("startCamera");
const purpleBtn = document.getElementById("activatePurple");
const statusText = document.getElementById("status");

let hands;
let stream;
let cameraRunning = false;
let processing = false;
let purpleTime = 0;
let lastHand = null;

function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;

    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

// ENERGY BALL

function energyBall(x, y, color, radius = 24) {
    const glow = ctx.createRadialGradient(
        x, y, 2,
        x, y, radius * 2.5
    );

    glow.addColorStop(0, "#ffffff");
    glow.addColorStop(0.2, color);
    glow.addColorStop(1, "transparent");

    ctx.save();

    ctx.fillStyle = glow;
    ctx.shadowColor = color;
    ctx.shadowBlur = 30;

    ctx.beginPath();
    ctx.arc(x, y, radius * 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    ctx.save();

    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 25;

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

// LIGHTNING

function lightning(x1, y1, x2, y2, color) {
    ctx.save();

    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 15;
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(x1, y1);

    const steps = 8;

    for (let i = 1; i <= steps; i++) {
        const t = i / steps;

        const x = x1 + (x2 - x1) * t;
        const y = y1 + (y2 - y1) * t;

        ctx.lineTo(
            x + (Math.random() - 0.5) * 18,
            y + (Math.random() - 0.5) * 18
        );
    }

    ctx.stroke();
    ctx.restore();
}

// PURPLE EXPLOSION

function hollowPurple(x, y) {
    const radius = 55 + Math.sin(Date.now() / 100) * 12;

    energyBall(x, y, "#a000ff", radius);

    energyBall(x, y, "#e9baff", radius * 0.45);

    for (let i = 0; i < 8; i++) {
        const angle = Math.random() * Math.PI * 2;

        const distance = radius * 1.7;

        const px = x + Math.cos(angle) * distance;
        const py = y + Math.sin(angle) * distance;

        lightning(x, y, px, py, "#dca0ff");
    }
}

// HAND TRACKING

hands = new Hands({
    locateFile: file =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.65,
    minTrackingConfidence: 0.65
});

hands.onResults(results => {

    ctx.clearRect(
        0, 0,
        window.innerWidth,
        window.innerHeight
    );

    if (!results.multiHandLandmarks ||
        results.multiHandLandmarks.length === 0) {

        lastHand = null;
        statusText.textContent = "SHOW YOUR HAND";
        return;
    }

    const hand = results.multiHandLandmarks[0];

    // Index fingertip
    const index = hand[8];

    // Middle fingertip
    const middle = hand[12];

    // Mirror coordinates to match camera
    const x1 = (1 - index.x) * window.innerWidth;
    const y1 = index.y * window.innerHeight;

    const x2 = (1 - middle.x) * window.innerWidth;
    const y2 = middle.y * window.innerHeight;

    // Blue on index
    energyBall(x1, y1, "#168aff", 22);

    // Red on middle
    energyBall(x2, y2, "#ff2020", 22);

    // Distance between fingers
    const distance = Math.hypot(x1 - x2, y1 - y2);

    if (distance < 65) {

        statusText.textContent = "BLUE + RED";

        const centerX = (x1 + x2) / 2;
        const centerY = (y1 + y2) / 2;

        if (!purpleTime) {
            purpleTime = Date.now();
        }

        if (Date.now() - purpleTime > 900) {
            hollowPurple(centerX, centerY);
            statusText.textContent = "HOLLOW PURPLE!";
        }

    } else {
        purpleTime = 0;
        statusText.textContent = "CURSED ENERGY DETECTED";
    }

    lastHand = { x1, y1, x2, y2 };
});

// CAMERA START

startBtn.addEventListener("click", async () => {

    try {

        statusText.textContent = "OPENING CAMERA...";

        stream = await navigator.mediaDevices.getUserMedia({
            audio: false,
            video: {
                facingMode: "user",
                width: { ideal: 1280 },
                height: { ideal: 720 }
            }
        });

        video.srcObject = stream;

        await video.play();

        document.body.classList.add("camera-active");

        cameraRunning = true;

        purpleBtn.disabled = false;

        statusText.textContent = "SHOW YOUR HAND";

        processCamera();

    } catch (error) {

        console.error(error);

        statusText.textContent =
            "CAMERA ERROR: CHECK PERMISSION";

    }
});

// PROCESS CAMERA

async function processCamera() {

    if (!cameraRunning) return;

    if (video.readyState >= 2 && !processing) {

        processing = true;

        try {
            await hands.send({ image: video });
        } catch (error) {
            console.error(error);
        }

        processing = false;
    }

    requestAnimationFrame(processCamera);
}

// MANUAL PURPLE BUTTON

purpleBtn.addEventListener("click", () => {

    if (!lastHand) {
        statusText.textContent = "SHOW YOUR HAND FIRST";
        return;
    }

    const x = (lastHand.x1 + lastHand.x2) / 2;
    const y = (lastHand.y1 + lastHand.y2) / 2;

    hollowPurple(x, y);

    statusText.textContent = "HOLLOW PURPLE!";
});