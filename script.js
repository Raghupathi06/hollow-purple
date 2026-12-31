const blue = document.getElementById("blue");
const red = document.getElementById("red");
const purple = document.getElementById("purple");

const message = document.getElementById("message");
const button = document.getElementById("startBtn");
const glitch = document.querySelector(".glitch");

// ADD HERE
const canvas = document.getElementById("vfx");
const ctx = canvas.getContext("2d");

let particles = [];
let particleActive = false;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);
const wait = ms =>
    new Promise(resolve => setTimeout(resolve, ms));

let running = false;

button.addEventListener("click", async () => {

    if (running) return;

    running = true;
    button.disabled = true;

    blue.className = "orb blue";
    red.className = "orb red";
    purple.className = "orb purple";
    glitch.classList.remove("active");

    message.textContent = "CURSED ENERGY ACTIVATED";

    await wait(1000);

    // BLUE ENERGY

    message.textContent = "BLUE";

    blue.classList.add("active", "orbit");

    await wait(1500);

    // RED ENERGY

    message.textContent = "RED";

    red.classList.add("active", "orbit");

    await wait(2000);

    // ENERGY COLLISION

    message.textContent = "BLUE + RED";

    blue.style.transform = "translateX(100px)";
    red.style.transform = "translateX(-100px)";

    await wait(1200);

    blue.classList.remove("active");
    red.classList.remove("active");

    // HOLLOW PURPLE

    message.textContent = "HOLLOW PURPLE";

    purple.classList.add("active", "explode");
    glitch.classList.add("active");

    await wait(3500);

    // FINISH

    purple.classList.remove("active", "explode");
    glitch.classList.remove("active");

    blue.style.transform = "";
    red.style.transform = "";

    message.textContent = "TECHNIQUE COMPLETE";

    await wait(1500);

    message.textContent = "CURSED TECHNIQUE";

    button.disabled = false;
    running = false;

});
