const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const video = document.getElementById("camera");
const statusText = document.getElementById("status");
const startButton = document.getElementById("start");

let particles = [];
let hands;
let camera;

let handPositions = [];

let purpleActive = false;
let lastPurpleTime = 0;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resizeCanvas();

window.addEventListener("resize", resizeCanvas);

// CREATE PARTICLES

function createParticles(x, y, color, amount) {

    for (let i = 0; i < amount; i++) {

        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 5 + 1;

        particles.push({

            x: x,
            y: y,

            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,

            size: Math.random() * 5 + 2,

            life: 1,

            color: color

        });

    }

}

// DRAW ENERGY ORB

function drawOrb(x, y, color, radius) {

    const glow = ctx.createRadialGradient(
        x, y, 2,
        x, y, radius
    );

    glow.addColorStop(0, "#ffffff");
    glow.addColorStop(0.2, color);
    glow.addColorStop(1, "transparent");

    ctx.fillStyle = glow;

    ctx.beginPath();

    ctx.arc(
        x,
        y,
        radius,
        0,
        Math.PI * 2
    );

    ctx.fill();

}

// DRAW PURPLE ENERGY

function drawPurple(x, y) {

    const time = Date.now() * 0.005;

    const radius = 55 + Math.sin(time * 3) * 8;

    ctx.save();

    ctx.shadowBlur = 40;
    ctx.shadowColor = "#a000ff";

    drawOrb(x, y, "#9b00ff", radius);

    ctx.strokeStyle = "#e6b3ff";
    ctx.lineWidth = 3;

    for (let i = 0; i < 3; i++) {

        ctx.beginPath();

        ctx.arc(
            x,
            y,
            radius + i * 12,
            time + i,
            time + i + Math.PI * 1.5
        );

        ctx.stroke();

    }

    ctx.restore();

    createParticles(x, y, "#c000ff", 3);

}

// UPDATE PARTICLES

function updateParticles() {

    particles = particles.filter(p => p.life > 0);

    for (const p of particles) {

        p.x += p.vx;
        p.y += p.vy;

        p.life -= 0.025;

        ctx.globalAlpha = p.life;

        ctx.fillStyle = p.color;

        ctx.shadowBlur = 15;
        ctx.shadowColor = p.color;

        ctx.beginPath();

        ctx.arc(
            p.x,
            p.y,
            p.size,
            0,
            Math.PI * 2
        );

        ctx.fill();

    }

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;

}

// ANIMATION LOOP

function animate() {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    updateParticles();

    requestAnimationFrame(animate);

}

animate();

// DETECT HANDS

function onResults(results) {

    handPositions = [];

    if (!results.multiHandLandmarks ||
        results.multiHandLandmarks.length === 0) {

        statusText.textContent = "CURSED ENERGY: DORMANT";

        purpleActive = false;

        return;

    }

    for (
        let i = 0;
        i < results.multiHandLandmarks.length;
        i++
    ) {

        const landmarks = results.multiHandLandmarks[i];

        const index = landmarks[8];

        const x = (1 - index.x) * canvas.width;
        const y = index.y * canvas.height;

        const label = results.multiHandedness[i].label;

        const thumb = landmarks[4];
        const middle = landmarks[12];
        const ring = landmarks[16];
        const pinky = landmarks[20];

        const indexOpen = landmarks[8].y < landmarks[6].y;

        const middleClosed = middle.y > landmarks[10].y;
        const ringClosed = ring.y > landmarks[14].y;
        const pinkyClosed = pinky.y > landmarks[18].y;

        const active =
            indexOpen &&
            middleClosed &&
            ringClosed &&
            pinkyClosed;

        if (active) {

            handPositions.push({
                x: x,
                y: y,
                label: label
            });

        }

    }

    // TWO HANDS DETECTED

    if (handPositions.length >= 2) {

        const hand1 = handPositions[0];
        const hand2 = handPositions[1];

        const dx = hand1.x - hand2.x;
        const dy = hand1.y - hand2.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        const centerX = (hand1.x + hand2.x) / 2;
        const centerY = (hand1.y + hand2.y) / 2;

        if (distance < 230) {

            purpleActive = true;

            statusText.textContent =
                "HOLLOW PURPLE: ACTIVATED 🟣";

            drawPurple(centerX, centerY);

            if (Date.now() - lastPurpleTime > 1000) {

                createParticles(
                    centerX,
                    centerY,
                    "#d000ff",
                    50
                );

                lastPurpleTime = Date.now();

            }

            return;

        }

    }

    purpleActive = false;

    // INDIVIDUAL ENERGY

    for (const hand of handPositions) {

        if (hand.label === "Left") {

            drawOrb(
                hand.x,
                hand.y,
                "#008cff",
                40
            );

            createParticles(
                hand.x,
                hand.y,
                "#008cff",
                2
            );

            statusText.textContent = "BLUE: CURSED ENERGY 🔵";

        } else {

            drawOrb(
                hand.x,
                hand.y,
                "#ff183c",
                40
            );

            createParticles(
                hand.x,
                hand.y,
                "#ff183c",
                2
            );

            statusText.textContent = "RED: CURSED ENERGY 🔴";

        }

    }

    if (handPositions.length === 0) {

        statusText.textContent = "CURSED ENERGY: DORMANT";

    }

}

// START CAMERA

async function startCamera() {

    try {

        statusText.textContent = "INITIALIZING...";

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

                await hands.send({
                    image: video
                });

            },

            width: 640,
            height: 480

        });

        await camera.start();

        startButton.textContent = "TECHNIQUE ACTIVE";

        statusText.textContent = "CURSED ENERGY: AWAKENED";

    }

    catch (error) {

        console.error(error);

        statusText.textContent = "CAMERA ERROR";

        alert(
            "Allow camera permission and reopen the website using HTTPS."
        );

    }

}