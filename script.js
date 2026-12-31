// HOLLOW PURPLE - ENERGY ENGINE

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let particles = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);


// ENERGY PARTICLES

function createEnergy(x, y, color) {

    for (let i = 0; i < 8; i++) {

        particles.push({
            x: x,
            y: y,

            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() - 0.5) * 10,

            size: Math.random() * 5 + 2,

            life: 1,

            color: color
        });

    }

}


// DRAW PARTICLES

function updateEnergy() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach((p, index) => {

        p.x += p.vx;
        p.y += p.vy;

        p.life -= 0.015;

        ctx.globalAlpha = Math.max(0, p.life);

        ctx.shadowBlur = 20;
        ctx.shadowColor = p.color;

        ctx.fillStyle = p.color;

        ctx.beginPath();

        ctx.arc(
            p.x,
            p.y,
            p.size,
            0,
            Math.PI * 2
        );

        ctx.fill();

        if (p.life <= 0) {
            particles.splice(index, 1);
        }

    });

    ctx.globalAlpha = 1;

    requestAnimationFrame(updateEnergy);

}

updateEnergy();


// BLUE ENERGY

function blueEnergy(x, y) {
    createEnergy(x, y, "#008cff");
}


// RED ENERGY

function redEnergy(x, y) {
    createEnergy(x, y, "#ff183c");
}


// HOLLOW PURPLE

function purpleEnergy(x, y) {

    createEnergy(x, y, "#a000ff");

    createEnergy(x, y, "#ffffff");

}
