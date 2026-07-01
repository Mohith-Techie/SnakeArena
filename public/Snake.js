class Snake {
    constructor() {
        this.x = random(-boardSize.x/2 + 1, boardSize.x/2 - 1);
        this.y = random(-boardSize.y/2 + 1, boardSize.y/2 - 1);
        this.d = playerInitD;
        this.points = [];
        for (let i = 0; i < playerInitLength; i++) {
            this.points.push(createVector(this.x - i, this.y));
        }
        this.dir = 0;
        this.speed = 2;
        this.vel = createVector(cos(this.dir), sin(this.dir)).setMag(this.speed);
        this.color = `hsl(${floor(random(360))}, 100%, 50%)`;
        this.dead = false;
        this.score = 0;
        this.len_increment = 0;
    }
    _draw() { draw_snake(this); }
    _constrain() {
        this.points[0].x = constrain(this.x, -boardSize.x/2 + this.d/2 + 2, boardSize.x/2 - this.d/2 - 2);
        this.points[0].y = constrain(this.y, -boardSize.y/2 + this.d/2 + 2, boardSize.y/2 - this.d/2 - 2);
    }
    _move() {
        let newDir;
        let dx = 0;
        let dy = 0;
        if (keyIsDown(UP_ARROW) || keyIsDown(87)) { dy -= 1; }
        if (keyIsDown(DOWN_ARROW) || keyIsDown(83)) { dy += 1; }
        if (keyIsDown(LEFT_ARROW) || keyIsDown(65)) { dx -= 1; }
        if (keyIsDown(RIGHT_ARROW) || keyIsDown(68)) { dx += 1; }

        if (dx !== 0 || dy !== 0) {
            this.lastInputMode = 'keyboard';
            this.keyboardDir = atan2(dy, dx);
        }

        if (mouseX !== pmouseX || mouseY !== pmouseY) {
            this.lastInputMode = 'mouse';
        }

        if (isTouch) {
            if (touches.length > 0) {
                for (let i = 0; i < touches.length; i++) {
                    if (!(touches[i].x >= boostButton.x && touches[i].x <= boostButton.x + boostButton.w 
                    && touches[i].y >= boostButton.y && touches[i].y <= boostButton.y + boostButton.h)) {
                        newDir = atan2(touches[i].y - height/2, touches[i].x - width/2);
                        break;
                    }
                }
            }
        } else if (this.lastInputMode === 'keyboard') {
            newDir = this.keyboardDir;
        } else {
            newDir = atan2(mouseY - height/2, mouseX - width/2);
        }
        this.speed *= unitDeltaTime;
        if (newDir === undefined || newDir === null || typeof newDir === 'undefined') {
            newDir = this.dir;
        }
        while (abs(newDir - this.dir) > PI) {
            if (newDir > this.dir) {
                newDir -= PI*2;
            }
            else if (newDir < this.dir) {
                newDir += PI*2;
            }
        }
        if (this.dir > 4 * PI || newDir > 4 * PI) {
            this.dir -= 2 * PI;
            newDir -= 2 * PI;
        }
        if (this.dir < -4 * PI || newDir < -4 * PI) {
            this.dir += 2 * PI;
            newDir += 2 * PI;
        }
        this.dir = lerp(this.dir, newDir, 0.06);
        // if (newDir > this.dir && abs(newDir - this.dir) <= PI) {
        //     this.dir += playerTurnSpeed;
        // } else if (newDir < this.dir && abs(newDir - this.dir) <= PI) {
        //     this.dir -= playerTurnSpeed;
        // }
        this.vel = createVector(cos(this.dir), sin(this.dir)).setMag(this.speed);
        this.points[0].x += this.vel.x;
        this.points[0].y += this.vel.y;
        this.x = this.points[0].x;
        this.y = this.points[0].y;
        for (let i = 1; i < this.points.length; i++) {
            let angle_ = atan2(this.points[i - 1].y - this.points[i].y, this.points[i - 1].x - this.points[i].x);
            this.points[i].x = this.points[i - 1].x - cos(angle_) * 3;
            this.points[i].y = this.points[i - 1].y - sin(angle_) * 3;
        }
        this._constrain();
    }
    _massEaten(n) { // not verified
        n = round(n);
        let newArea = PI * this.d ** 2 + n;
        this.d = sqrt(newArea/PI);
        let lastPoint = this.points[this.points.length - 1];
        for (let i = 0; i < n; i++) {
            this.points.push(createVector(lastPoint.x - cos(this.dir), lastPoint.y - sin(this.dir)));
        }
    }
    _update() {
        this._move();
        this._draw();
    }
}

function draw_snake(_snake) {
    push();
    fill(_snake.color);
    noStroke();
    for (let i = _snake.points.length - 1; i >= 0; i--) {
        let p = _snake.points[i];
        circle(p.x, p.y, _snake.d);
    }
    // _drawing eyes
    fill("white");
    circle(_snake.x + _snake.d/5 * cos(_snake.dir + PI/2 - PI/6), _snake.y + _snake.d/5 * sin(_snake.dir + PI/2 - PI/6), _snake.d/4);
    circle(_snake.x + _snake.d/5 * cos(_snake.dir + PI*3/2 + PI/6), _snake.y + _snake.d/5 * sin(_snake.dir + PI*3/2 + PI/6), _snake.d/4);
    fill("black");
    circle(_snake.x + _snake.d/5 * cos(_snake.dir + PI/2 - PI/6), _snake.y + _snake.d/5 * sin(_snake.dir + PI/2 - PI/6), _snake.d/8);
    circle(_snake.x + _snake.d/5 * cos(_snake.dir + PI*3/2 + PI/6), _snake.y + _snake.d/5 * sin(_snake.dir + PI*3/2 + PI/6), _snake.d/8);
    // _
    pop();
}