const blue = document.getElementById("blue");
const red = document.getElementById("red");
const purple = document.getElementById("purple");

const message = document.getElementById("message");
const button = document.getElementById("startBtn");
const glitch = document.getElementById("glitch");

const canvas = document.getElementById("vfx");
const ctx = canvas.getContext("2d");

let particles = [];
let particleActive = false;
let lightningActive = false;

let running = false;

const wait = ms =>
    new Promise(resolve => setTimeout(resolve, ms));

/* CANVAS SIZE */

function resizeCanvas() {

    const rect = canvas.getBoundingClientRect();

    canvas.width = rect.width * devicePixelRatio;
    canvas.height = rect.height * devicePixelRatio;

    ctx.setTransform(
        devicePixelRatio,
        0,
        0,
        devicePixelRatio,
        0,
        0
    );
}

resizeCanvas();

window.addEventListener("resize", resizeCanvas);

/* PARTICLE CREATION */

function createParticles() {

    particles = [];

    const cx = canvas.clientWidth / 2;
    const cy = canvas.clientHeight / 2;

    for (let i = 0; i < 140; i++) {

        particles.push({

            x: cx,
            y: cy,

            angle: Math.random() * Math.PI * 2,

            speed: Math.random() * 4 + 1,

            size: Math.random() * 3 + 1,

            life: 100

        });
    }
}

/* LIGHTNING */

function drawLightning() {

    const cx = canvas.clientWidth / 2;
    const cy = canvas.clientHeight / 2;

    ctx.save();

    ctx.strokeStyle = "#e6a0ff";
    ctx.shadowColor = "#b000ff";
    ctx.shadowBlur = 20;

    ctx.lineWidth = 2;

    for (let j = 0; j < 5; j++) {

        ctx.beginPath();

        let x = cx;
        let y = cy;

        ctx.moveTo(x, y);

        for (let i = 0; i < 8; i++) {

            x += (Math.random() - .5) * 45;
            y += (Math.random() - .5) * 45;

            ctx.lineTo(x, y);
        }

        ctx.stroke();
    }

    ctx.restore();
}

/* SHOCKWAVE */

let shockwave = 0;

function drawShockwave() {

    const cx = canvas.clientWidth / 2;
    const cy = canvas.clientHeight / 2;

    ctx.save();

    ctx.beginPath();

    ctx.arc(cx, cy, shockwave, 0, Math.PI * 2);

    ctx.strokeStyle = "#d77aff";
    ctx.lineWidth = 5;

    ctx.shadowColor = "#b000ff";
    ctx.shadowBlur = 30;

    ctx.stroke();

    ctx.restore();

    shockwave += 12;

    if (shockwave > 350) {
        shockwave = 0;
    }
}

/* PARTICLE ANIMATION */

function animateParticles() {

    ctx.clearRect(
        0,
        0,
        canvas.clientWidth,
        canvas.clientHeight
    );

    if (particleActive) {

        particles.forEach(p => {

            p.x += Math.cos(p.angle) * p.speed;
            p.y += Math.sin(p.angle) * p.speed;

            p.angle += .015;

            p.life--;

            ctx.beginPath();

            ctx.arc(
                p.x,
                p.y,
                p.size,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = "#e4a0ff";

            ctx.shadowBlur = 20;
            ctx.shadowColor = "#b000ff";

            ctx.fill();

        });

        particles = particles.filter(p => p.life > 0);

    }

    if (lightningActive) {
        drawLightning();
    }

    requestAnimationFrame(animateParticles);
}

animateParticles();

/* HOLLOW PURPLE SEQUENCE */

button.addEventListener("click", async () => {

    if (running) return;

    running = true;
    button.disabled = true;

    blue.className = "orb blue";
    red.className = "orb red";
    purple.className = "orb purple";

    glitch.classList.remove("active");

    particleActive = false;
    lightningActive = false;

    particles = [];

    shockwave = 0;

    /* BLUE */

    message.textContent = "CURSED TECHNIQUE: BLUE";

    blue.classList.add("active", "orbit");

    await wait(1800);

    /* RED */

    message.textContent = "REVERSAL: RED";

    red.classList.add("active", "orbit");

    await wait(2000);

    /* COLLISION */

    message.textContent = "BLUE + RED";

    blue.style.transform = "translateX(100px)";
    red.style.transform = "translateX(-100px)";

    await wait(1200);

    blue.classList.remove("active");
    red.classList.remove("active");

    /* HOLLOW PURPLE */

    message.textContent = "HOLLOW PURPLE";

    purple.classList.add("active", "explode");

    glitch.classList.add("active");

    particleActive = true;
    lightningActive = true;

    createParticles();

    shockwave = 5;

    await wait(3500);

    /* FINISH */

    purple.classList.remove("active", "explode");

    glitch.classList.remove("active");

    particleActive = false;
    lightningActive = false;

    particles = [];

    blue.style.transform = "";
    red.style.transform = "";

    message.textContent = "TECHNIQUE COMPLETE";

    await wait(1500);

    message.textContent = "CURSED TECHNIQUE";

    button.disabled = false;

    running = false;

});
