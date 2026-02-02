/**
 * Asteroid Blaster - A simple space shooter for David's Game Studio
 */

class AsteroidBlaster {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;

        this.player = {
            x: this.width / 2,
            y: this.height - 50,
            width: 40,
            height: 40,
            speed: 5,
            color: '#00ccff',
            bullets: []
        };

        this.asteroids = [];
        this.particles = [];
        this.score = 0;
        this.gameOver = false;
        this.keys = {};

        this.asteroidSpawnRate = 0.02;
        this.lastTime = 0;

        this.init();
    }

    init() {
        window.addEventListener('keydown', (e) => this.keys[e.key] = true);
        window.addEventListener('keyup', (e) => this.keys[e.key] = false);
        this.gameLoop();
    }

    reset() {
        this.player.x = this.width / 2;
        this.player.bullets = [];
        this.asteroids = [];
        this.particles = [];
        this.score = 0;
        this.gameOver = false;
        this.asteroidSpawnRate = 0.02;
    }

    update(deltaTime) {
        if (this.gameOver) return;

        // Player Movement
        if (this.keys['ArrowLeft'] || this.keys['a']) {
            this.player.x -= this.player.speed;
        }
        if (this.keys['ArrowRight'] || this.keys['d']) {
            this.player.x += this.player.speed;
        }

        // Boundary check
        this.player.x = Math.max(0, Math.min(this.width - this.player.width, this.player.x));

        // Shooting
        if (this.keys[' '] && this.player.bullets.length < 5) {
            // Throttling bullets simple way
            if (!this.lastShot || Date.now() - this.lastShot > 250) {
                this.player.bullets.push({
                    x: this.player.x + this.player.width / 2 - 2,
                    y: this.player.y,
                    width: 4,
                    height: 10,
                    speed: 7
                });
                this.lastShot = Date.now();
            }
        }

        // Update Bullets
        this.player.bullets.forEach((bullet, index) => {
            bullet.y -= bullet.speed;
            if (bullet.y < 0) this.player.bullets.splice(index, 1);
        });

        // Spawn Asteroids
        if (Math.random() < this.asteroidSpawnRate) {
            this.asteroids.push({
                x: Math.random() * (this.width - 30),
                y: -30,
                width: 30 + Math.random() * 20,
                height: 30 + Math.random() * 20,
                speed: 2 + Math.random() * 3,
                rotation: 0,
                rotSpeed: (Math.random() - 0.5) * 0.1
            });
        }

        // Update Asteroids
        this.asteroids.forEach((asteroid, aIndex) => {
            asteroid.y += asteroid.speed;
            asteroid.rotation += asteroid.rotSpeed;

            // Collision with Player
            if (this.rectIntersect(this.player.x, this.player.y, this.player.width, this.player.height,
                                  asteroid.x, asteroid.y, asteroid.width, asteroid.height)) {
                this.gameOver = true;
                this.createExplosion(this.player.x + this.player.width/2, this.player.y + this.player.height/2, '#ff3300');
            }

            // Collision with Bullets
            this.player.bullets.forEach((bullet, bIndex) => {
                if (this.rectIntersect(bullet.x, bullet.y, bullet.width, bullet.height,
                                      asteroid.x, asteroid.y, asteroid.width, asteroid.height)) {
                    this.createExplosion(asteroid.x + asteroid.width/2, asteroid.y + asteroid.height/2, '#cccccc');
                    this.asteroids.splice(aIndex, 1);
                    this.player.bullets.splice(bIndex, 1);
                    this.score += 10;
                    this.asteroidSpawnRate += 0.0001; // Increase difficulty
                }
            });

            if (asteroid.y > this.height) this.asteroids.splice(aIndex, 1);
        });

        // Update Particles
        this.particles.forEach((p, index) => {
            p.x += p.vx;
            p.y += p.vy;
            p.life -= 0.02;
            if (p.life <= 0) this.particles.splice(index, 1);
        });
    }

    rectIntersect(x1, y1, w1, h1, x2, y2, w2, h2) {
        return x2 < x1 + w1 && x2 + w2 > x1 && y2 < y1 + h1 && y2 + h2 > y1;
    }

    createExplosion(x, y, color) {
        for (let i = 0; i < 15; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                life: 1.0,
                color: color
            });
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);

        // Draw Player (Ship shape)
        if (!this.gameOver) {
            this.ctx.fillStyle = this.player.color;
            this.ctx.beginPath();
            this.ctx.moveTo(this.player.x + this.player.width / 2, this.player.y);
            this.ctx.lineTo(this.player.x, this.player.y + this.player.height);
            this.ctx.lineTo(this.player.x + this.player.width, this.player.y + this.player.height);
            this.ctx.closePath();
            this.ctx.fill();
            
            // Cockpit
            this.ctx.fillStyle = '#fff';
            this.ctx.fillRect(this.player.x + this.player.width/2 - 5, this.player.y + 15, 10, 10);
        }

        // Draw Bullets
        this.ctx.fillStyle = '#ff6600';
        this.player.bullets.forEach(bullet => {
            this.ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
        });

        // Draw Asteroids
        this.ctx.fillStyle = '#888';
        this.asteroids.forEach(asteroid => {
            this.ctx.save();
            this.ctx.translate(asteroid.x + asteroid.width / 2, asteroid.y + asteroid.height / 2);
            this.ctx.rotate(asteroid.rotation);
            this.ctx.fillRect(-asteroid.width / 2, -asteroid.height / 2, asteroid.width, asteroid.height);
            // "Smiling" rocks
            this.ctx.fillStyle = '#000';
            this.ctx.fillRect(-5, -5, 3, 3);
            this.ctx.fillRect(2, -5, 3, 3);
            this.ctx.beginPath();
            this.ctx.arc(0, 2, 5, 0, Math.PI);
            this.ctx.stroke();
            this.ctx.restore();
            this.ctx.fillStyle = '#888';
        });

        // Draw Particles
        this.particles.forEach(p => {
            this.ctx.globalAlpha = p.life;
            this.ctx.fillStyle = p.color;
            this.ctx.fillRect(p.x, p.y, 4, 4);
        });
        this.ctx.globalAlpha = 1.0;

        // Draw Score
        this.ctx.fillStyle = '#fff';
        this.ctx.font = '20px "Black Ops One", cursive';
        this.ctx.fillText(`SCORE: ${this.score}`, 20, 40);

        if (this.gameOver) {
            this.ctx.fillStyle = 'rgba(0,0,0,0.7)';
            this.ctx.fillRect(0, 0, this.width, this.height);
            this.ctx.fillStyle = '#ff3300';
            this.ctx.font = '40px "Black Ops One", cursive';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('GAME OVER', this.width / 2, this.height / 2 - 20);
            this.ctx.fillStyle = '#fff';
            this.ctx.font = '20px Poppins';
            this.ctx.fillText('Press R to RESTART', this.width / 2, this.height / 2 + 30);
            
            if (this.keys['r'] || this.keys['R']) {
                this.reset();
            }
        }
    }

    gameLoop(timestamp) {
        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;

        this.update(deltaTime);
        this.draw();

        requestAnimationFrame((t) => this.gameLoop(t));
    }
}

// Game will be instantiated by script.js when modal opens
window.AsteroidBlaster = AsteroidBlaster;
