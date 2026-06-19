const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('ball-count');

const width = canvas.width = window.innerWidth;
const height = canvas.height = window.innerHeight;

function random(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Helper function to generate random RGB colors
function randomRGB() {
  return `rgb(${random(0, 255)},${random(0, 255)},${random(0, 255)})`;
}

class Shape {
  constructor(x, y, velX, velY) {
    this.x = x;
    this.y = y;
    this.velX = velX;
    this.velY = velY;
  }
}

class Ball extends Shape {
  constructor(x, y, velX, velY, color, size) {
    super(x, y, velX, velY);
    this.color = color;
    this.size = size;
    this.exists = true; // Tracks if the ball is still active
  }

  draw() {
    ctx.beginPath();
    ctx.fillStyle = this.color;
    ctx.arc(this.x, this.y, this.size, 0, 2 * Math.PI);
    ctx.fill();
  }

  update() {
    if ((this.x + this.size) >= width || (this.x - this.size) <= 0) {
      this.velX = -(this.velX);
    }
    if ((this.y + this.size) >= height || (this.y - this.size) <= 0) {
      this.velY = -(this.velY);
    }
    this.x += this.velX;
    this.y += this.velY;
  }

  collisionDetect(ballsArray) {
    for (const ball of ballsArray) {
      if (!(this === ball) && ball.exists) {
        const dx = this.x - ball.x;
        const dy = this.y - ball.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < this.size + ball.size) {
          ball.color = this.color = randomRGB();
        }
      }
    }
  }
}

class EvilCircle extends Shape {
  constructor(x, y) {
    super(x, y, 20, 20); // Static speed of 20
    this.color = 'white';
    this.size = 10;

    // Call controls listener automatically on creation
    this.setControls();
  }

  draw() {
    ctx.beginPath();
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 3;
    ctx.arc(this.x, this.y, this.size, 0, 2 * Math.PI);
    ctx.stroke();
  }

  checkBounds() {
    if ((this.x + this.size) >= width) this.x -= this.size;
    if ((this.x - this.size) <= 0) this.x += this.size;
    if ((this.y + this.size) >= height) this.y -= this.size;
    if ((this.y - this.size) <= 0) this.y += this.size;
  }

  setControls() {
    window.addEventListener('keydown', (e) => {
      switch(e.key) {
        case 'a': case 'ArrowLeft':
          this.x -= this.velX;
          break;
        case 'd': case 'ArrowRight':
          this.x += this.velX;
          break;
        case 'w': case 'ArrowUp':
          this.y -= this.velY;
          break;
        case 's': case 'ArrowDown':
          this.y += this.velY;
          break;
      }
    });
  }

  collisionDetect(ballsArray) {
    for (const ball of ballsArray) {
      if (ball.exists) {
        const dx = this.x - ball.x;
        const dy = this.y - ball.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < this.size + ball.size) {
          ball.exists = false; // "Eat" the ball
          ballsCount--;
          scoreDisplay.textContent = ballsCount; // Update DOM Score
        }
      }
    }
  }
}

const balls = [];
let ballsCount = 0;

// Generate 25 random bouncing balls
while (balls.length < 25) {
  const size = random(10, 20);
  const ball = new Ball(
    random(0 + size, width - size),
    random(0 + size, height - size),
    random(-7, 7),
    random(-7, 7),
    randomRGB(),
    size
  );
  balls.push(ball);
  ballsCount++;
}

// Update initial DOM display count
scoreDisplay.textContent = ballsCount;

// Instantiate the single EvilCircle near the center
const evilCircle = new EvilCircle(width / 2, height / 2);

function loop() {
  // Semi-transparent filling creates beautiful trailing ghost effects
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(0, 0, width, height);

  for (const ball of balls) {
    if (ball.exists) {
      ball.draw();
      ball.update();
      ball.collisionDetect(balls);
    }
  }

  // Draw, constrain, and evaluate player intersections
  evilCircle.draw();
  evilCircle.checkBounds();
  evilCircle.collisionDetect(balls);

  requestAnimationFrame(loop);
}

// Start the animation canvas loop
loop();