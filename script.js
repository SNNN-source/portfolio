const canvas = document.getElementById('canvas1');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let particlesArray = [];

// Mouse position
let mouse = {
    x: null,
    y: null,
    radius: 80 // Narrowed flashlight radius
}

window.addEventListener('mousemove', function (event) {
    mouse.x = event.x;
    mouse.y = event.y;
});

window.addEventListener('resize', function () {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    init();
});

window.addEventListener('mouseout', function () {
    mouse.x = undefined;
    mouse.y = undefined;
});

class Particle {
    constructor(x, y, directionX, directionY, size, color) {
        this.x = x;
        this.y = y;
        this.directionX = directionX;
        this.directionY = directionY;
        this.size = size;
        this.color = color;
        // Random upward density for antigravity drift speed
        this.density = (Math.random() * 30) + 1;
    }

    draw() {
        // Only draw if near mouse
        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < mouse.radius) {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
            // Opacity based on distance to center of flashlight (Enhanced brightness)
            let opacity = 1 - (distance / mouse.radius);
            opacity = Math.min(opacity * 2, 1); // Boost opacity
            ctx.fillStyle = `rgba(0, 255, 65, ${opacity})`;
            ctx.fill();
        }
    }

    update() {
        // Antigravity: Always drift upwards
        this.y -= 0.5; // Constant upward float
        this.x += this.directionX * 0.5; // Slight horizontal drift

        // Mouse Interaction (Repulsion)
        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < mouse.radius) {
            // Calculate repulsion vector
            const forceDirectionX = dx / distance;
            const forceDirectionY = dy / distance;
            const maxDistance = mouse.radius;
            const force = (maxDistance - distance) / maxDistance;
            const directionX = forceDirectionX * force * this.density;
            const directionY = forceDirectionY * force * this.density;

            // Push away
            this.x -= directionX;
            this.y -= directionY;
        }

        // Wrap around screen to maintain particle count
        if (this.y < 0 - this.size) this.y = canvas.height + this.size;
        if (this.x > canvas.width + this.size) this.x = 0 - this.size;
        if (this.x < 0 - this.size) this.x = canvas.width + this.size;

        this.draw();
    }
}

function init() {
    particlesArray = [];
    // High density for starfield look
    let numberOfParticles = (canvas.height * canvas.width) / 5000;

    for (let i = 0; i < numberOfParticles; i++) {
        let size = (Math.random() * 2) + 0.5;
        let x = Math.random() * innerWidth;
        let y = Math.random() * innerHeight;
        let directionX = (Math.random() * 2) - 1; // Left/Right drift
        let directionY = (Math.random() * 2) - 1; // Not used much due to antigravity override
        let color = '#00ff41';

        particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
    }
}

function animate() {
    requestAnimationFrame(animate);
    ctx.clearRect(0, 0, innerWidth, innerHeight);

    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
    }
}

init();
animate();
