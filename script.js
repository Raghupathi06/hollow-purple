
const video = document.getElementById("camera");
const canvas = document.getElementById("effects");
const ctx = canvas.getContext("2d");

const startBtn = document.getElementById("startCamera");
const purpleBtn = document.getElementById("activatePurple");
const statusText = document.getElementById("status");

let hands;
let cameraRunning = false;
let processing = false;
let handData = null;

let projectiles = [];
let particles = [];

let lastBlueShot = 0;
let lastRedShot = 0;
let lastPurpleShot = 0;

let audioContext = null;
let soundEnabled = true;

const BLUE = "#168aff";
const RED = "#ff2020";
const PURPLE = "#b000ff";

// ===================================
// CANVAS
// ===================================

function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;

    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

// ===================================
// SOUND ENGINE
// ===================================

function initAudio() {
    if (!audioContext) {
        audioContext = new (
            window.AudioContext ||
            window.webkitAudioContext
        )();
    }

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }
}

function playSound(type) {
    if (!soundEnabled || !audioContext) return;

    const settings = {
        blue: {
            start: 700,
            end: 130,
            duration: 0.35,
            volume: 0.10
        },

        red: {
            start: 180,
            end: 65,
            duration: 0.45,
            volume: 0.12
        },

        purple: {
            start: 90,
            end: 950,
            duration: 1.1,
            volume: 0.16
        },

        impact: {
            start: 100,
            end: 35,
            duration: 0.6,
            volume: 0.12
        }
    };

    const s = settings[type];
    if (!s) return;

    const now = audioContext.currentTime;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type =
        type === "blue" ? "sine" : "sawtooth";

    oscillator.frequency.setValueAtTime(
        s.start, now
    );

    oscillator.frequency.exponentialRampToValueAtTime(
        s.end, now + s.duration
    );

    gain.gain.setValueAtTime(0.0001, now);

    gain.gain.exponentialRampToValueAtTime(
        s.volume, now + 0.04
    );

    gain.gain.exponentialRampToValueAtTime(
        0.0001, now + s.duration
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start(now);
    oscillator.stop(now + s.duration + 0.05);
}

// SOUND BUTTON
const soundButton = document.createElement("button");

soundButton.textContent = "🔊 SOUND ON";
soundButton.style.position = "absolute";
soundButton.style.top = "155px";
soundButton.style.width = "150px";
soundButton.style.padding = "10px";
soundButton.style.zIndex = "10";

document.getElementById("app").appendChild(soundButton);

soundButton.addEventListener("click", () => {
    soundEnabled = !soundEnabled;

    soundButton.textContent = soundEnabled
        ? "🔊 SOUND ON"
        : "🔇 SOUND OFF";

    if (soundEnabled) initAudio();
});

// ===================================
// ENERGY BALL
// ===================================

function energyBall(x, y, color, radius = 20) {
    const glow = ctx.createRadialGradient(
        x, y, 1,
        x, y, radius * 2.5
    );

    glow.addColorStop(0, "#ffffff");
    glow.addColorStop(0.25, color);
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

// ===================================
// SHOOT PROJECTILE
// ===================================

function shoot(x, y, color, type) {
    projectiles.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 2,
        vy: -13,
        color: color,
        type: type,
        life: 65,
        radius: type === "purple" ? 35 : 17,
        trail: []
    });

    playSound(type);
}

// ===================================
// PARTICLE EXPLOSION
// ===================================

function burst(x, y, color) {
    for (let i = 0; i < 18; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 6;

        particles.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            color: color,
            life: 25
        });
    }
}

// ===================================
// LIGHTNING
// ===================================

function lightning(x1, y1, x2, y2, color) {
    ctx.save();

    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 20;
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(x1, y1);

    for (let i = 1; i <= 7; i++) {
        const t = i / 7;

        ctx.lineTo(
            x1 + (x2 - x1) * t +
            (Math.random() - 0.5) * 20,

            y1 + (y2 - y1) * t +
            (Math.random() - 0.5) * 20
        );
    }

    ctx.stroke();
    ctx.restore();
}

// ===================================
// PROJECTILE ANIMATION
// ===================================

function updateProjectiles() {
    for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];

        p.trail.push({
            x: p.x,
            y: p.y
        });

        if (p.trail.length > 9) {
            p.trail.shift();
        }

        p.x += p.vx;
        p.y += p.vy;
        p.life--;

        // Energy trail
        for (let j = 1; j < p.trail.length; j++) {
            const a = p.trail[j - 1];
            const b = p.trail[j];

            ctx.save();

            ctx.strokeStyle = p.color;
            ctx.globalAlpha = j / p.trail.length;
            ctx.lineWidth =
                p.type === "purple" ? 9 : 5;

            ctx.shadowColor = p.color;
            ctx.shadowBlur = 20;

            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();

            ctx.restore();
        }

        energyBall(
            p.x,
            p.y,
            p.color,
            p.radius
        );

        // Purple lightning
        if (p.type === "purple") {
            lightning(
                p.x,
                p.y,
                p.x + Math.random() * 70 - 35,
                p.y + 45,
                "#e5b5ff"
            );
        }

        // Projectile disappears
        if (
            p.life <= 0 ||
            p.y < -100 ||
            p.x < -100 ||
            p.x > window.innerWidth + 100
        ) {
            burst(p.x, p.y, p.color);

            projectiles.splice(i, 1);
        }
    }
}

// ===================================
// PARTICLE ANIMATION
// ===================================

function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        p.x += p.vx;
        p.y += p.vy;
        p.life--;

        ctx.globalAlpha = Math.max(0, p.life / 25);

        energyBall(
            p.x,
            p.y,
            p.color,
            3
        );

        ctx.globalAlpha = 1;

        if (p.life <= 0) {
            particles.splice(i, 1);
        }
    }
}

// ===================================
// HAND TRACKING
// ===================================

function onHandResults(results) {
    if (
        !results.multiHandLandmarks ||
        results.multiHandLandmarks.length === 0
    ) {
        handData = null;
        statusText.textContent = "SHOW YOUR HAND";
        return;
    }

    const hand = results.multiHandLandmarks[0];

    const index = hand[8];
    const indexJoint = hand[6];

    const middle = hand[12];
    const middleJoint = hand[10];

    const x1 = (1 - index.x) * window.innerWidth;
    const y1 = index.y * window.innerHeight;

    const x2 = (1 - middle.x) * window.innerWidth;
    const y2 = middle.y * window.innerHeight;

    const indexExtended = index.y < indexJoint.y;
    const middleExtended = middle.y < middleJoint.y;

    const distance = Math.hypot(
        x1 - x2,
        y1 - y2
    );

    handData = {
        x1, y1, x2, y2
    };

    const now = Date.now();

    // BLUE SHOOTING
    if (
        indexExtended &&
        now - lastBlueShot > 500
    ) {
        shoot(x1, y1, BLUE, "blue");
        lastBlueShot = now;
    }

    // RED SHOOTING
    if (
        middleExtended &&
        now - lastRedShot > 500
    ) {
        shoot(x2, y2, RED, "red");
        lastRedShot = now;
    }

    // PURPLE COMBINATION
    if (
        distance < 65 &&
        now - lastPurpleShot > 1800
    ) {
        const centerX = (x1 + x2) / 2;
        const centerY = (y1 + y2) / 2;

        shoot(centerX, centerY, PURPLE, "purple");

        burst(centerX, centerY, "#dca0ff");

        lastPurpleShot = now;

        statusText.textContent = "HOLLOW PURPLE!";
    } else if (distance >= 65) {
        statusText.textContent = "CURSED ENERGY DETECTED";
    } else {
        statusText.textContent = "BLUE + RED COMBINING";
    }
}

// ===================================
// MAIN ANIMATION
// ===================================

function animate() {
    ctx.clearRect(
        0,
        0,
        window.innerWidth,
        window.innerHeight
    );

    if (handData) {
        energyBall(
            handData.x1,
            handData.y1,
            BLUE,
            12
        );

        energyBall(
            handData.x2,
            handData.y2,
            RED,
            12
        );
    }

    updateProjectiles();
    updateParticles();

    requestAnimationFrame(animate);
}

animate();

// ===================================
// START CAMERA
// ===================================

startBtn.addEventListener("click", async () => {
    try {
        initAudio();

        statusText.textContent = "OPENING CAMERA...";

        if (!navigator.mediaDevices?.getUserMedia) {
            throw new Error(
                "Camera unavailable. Open the HTTPS site in Chrome."
            );
        }

        if (typeof Hands === "undefined") {
            throw new Error(
                "MediaPipe failed to load. Check internet."
            );
        }

        const stream =
            await navigator.mediaDevices.getUserMedia({
                audio: false,

                video: {
                    facingMode: "user",
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            });

        video.srcObject = stream;

        await video.play();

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

        hands.onResults(onHandResults);

        cameraRunning = true;

        document.body.classList.add("camera-active");

        purpleBtn.disabled = false;

        statusText.textContent = "SHOW YOUR HAND";

        processCamera();

    } catch (error) {
        console.error(error);

        statusText.textContent =
            "ERROR: " + error.message;
    }
});

// ===================================
// PROCESS CAMERA
// ===================================

async function processCamera() {
    if (!cameraRunning) return;

    if (
        video.readyState >= 2 &&
        !processing
    ) {
        processing = true;

        try {
            await hands.send({
                image: video
            });
        } catch (error) {
            console.error(error);
        }

        processing = false;
    }

    requestAnimationFrame(processCamera);
}

// ===================================
// MANUAL PURPLE BUTTON
// ===================================

purpleBtn.addEventListener("click", () => {
    if (!handData) {
        statusText.textContent = "SHOW YOUR HAND FIRST";
        return;
    }

    const x = (handData.x1 + handData.x2) / 2;
    const y = (handData.y1 + handData.y2) / 2;

    shoot(x, y, PURPLE, "purple");

    burst(x, y, "#dca0ff");

    statusText.textContent = "HOLLOW PURPLE!";
});
