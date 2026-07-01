let boardSize = {x: 1000, y: 1000};
let player;
let zoom;
let playerInitD = 18;
let playerInitLength = 10;
let playerInitSpeed = 2;
let playerBoostSpeed = 4;
let playerTurnSpeed = Math.PI/20;
let unitDeltaTime;
let frame;

let socket;
let snakes = [];
let mass = [];
let updated_init_pos;
let isTouch;

let boostButton;

function setup() {
    createCanvas(innerWidth, innerHeight);

    unitDeltaTime = deltaTime/17;
    frame = 0;

    let para = new URLSearchParams(window.location.search);
    isTouch = para.get("td") == "true" ? true : false;

    boostButton = {
        w: (width + height)/20,
    }
    boostButton.h = boostButton.w;
    boostButton.x = width - boostButton.w * 1.2;
    boostButton.y = height - boostButton.h * 1.2;

    player = new Snake();
    zoom = 1;
    updated_init_pos = false;

    player.name = para.get("slpnm");

    socket = io();
    // socket = io.connect("https://limitless-basin-46069.herokuapp.com/");

    let data = {
        points: player.points.join("theSeparator"),
        d: player.d,
        color: player.color,
        dead: player.dead,
        score: player.score,
        name: player.name,
        len_increment: player.len_increment
    }
    socket.emit("start", data);// sending to server

    socket.on('heartbeat', (data) => {
        snakes = data;
        // _setting client's initial pos
        if (!updated_init_pos && snakes[snakes.length - 1]) {
            if (snakes[snakes.length - 1].id != socket.id) {
                let validPos;
                let _iters = 0;
                do {
                    validPos = true;
                    let _angle = atan2(snakes[snakes.length - 1].points[0].y - snakes[snakes.length - 1].points[1].y, snakes[snakes.length - 1].points[0].x - snakes[snakes.length - 1].points[1].x) + random(-PI/1.5, PI/1.5);
                    player.points[0].x = snakes[snakes.length - 1].points[0].x + cos(_angle) * 200;
                    player.points[0].y = snakes[snakes.length - 1].points[0].y + sin(_angle) * 200;
                    for (let i = 0; i < snakes.length; i++) {
                        if (snakes[i].id != socket.id) {
                            // for (let j = 0; j < snakes[i].points.length; j++) {
                                let dist = sqrt((snakes[i].points[0].x - player.points[0].x) ** 2 + (snakes[i].points[0].y - player.points[0].y) ** 2);
                                if (dist < 150) {
                                    validPos = false;
                                }
                            // }
                        }
                    }
                    if (player.points[0].x <= -boardSize.x/2 || player.points[0].x >= boardSize.x/2 
                     || player.points[0].y <= -boardSize.y/2 || player.points[0].y >= boardSize.y/2) {
                        validPos = false;
                    }
                    if (_iters >= 10) {
                        validPos = true;
                    }
                    _iters++;
                }
                while (!validPos);
            }
        }
        updated_init_pos = true;
        // _
    }); // receiving snakes array from server

    socket.on("massFlow", (data) => {
        mass = data;
    }); // receiving mass array from server

    window.onresize = function() {
        createCanvas(innerWidth, innerHeight);
    }
}

function draw() {
    if (updated_init_pos) {
        unitDeltaTime = deltaTime/17;
        frame++;
        background(0);

        push();
        translate(width/2, height/2);
        let newZoom = playerInitD * ((width + height) / 1000) / player.d ** 0.9;
        zoom = lerp(zoom, newZoom, 0.1);
        scale(zoom);
        translate(-player.x, -player.y);

        for (let i = 0; i < snakes.length; i++) {
            let sn = snakes[i];
            if (sn.id !== socket.id) {
                draw_snake(sn);
                // _rendering player name
                push();
                fill((200, 200, 200));
                noStroke();
                textAlign(CENTER);
                textSize(14);
                text(`${sn.name}`, sn.points[0].x, sn.points[0].y - sn.d/2 - 8);
                pop();
                // _
            } else {
                player.d = sn.d;
                player.len_increment = round(sn.len_increment);
                let lastPoint = player.points[player.points.length - 1];
                for (let i = 0; i < player.len_increment; i++) {
                    // player.points.push(createVector(lastPoint.x - cos(player.dir), lastPoint.y - sin(player.dir)));
                    player.points.push(createVector(lastPoint.x, lastPoint.y));
                }
                player.len_increment = 0;
                player.score = sn.score;
                if (sn.dead) {
                    socket.disconnect(true);
                    let para = new URLSearchParams();
                    let name = player.name;
                    para.append("slpnm", name);
                    para.append("td", `${isTouch}`);
                    location.href = "index.html?" + para.toString();
                }
            }
        }

        for (let i = 0; i < mass.length; i++) {
            let blob = mass[i];
            fill(blob.color);
            noStroke();
            circle(blob.x, blob.y, blob.d);
        }

        player._update();

        noFill();
        stroke("red");
        rect(-boardSize.x/2, -boardSize.y/2, boardSize.x, boardSize.y);

        pop();

        // <>implementing speed boost
        function boostSpeed() {
            if (player.points.length > playerInitLength) {
                player.speed = playerBoostSpeed;
                let newArea = Math.PI * (player.d/2) ** 2 - 1;
                player.d = Math.sqrt(newArea/Math.PI) * 2;
                if (frame % 10 == 0) {
                    setTimeout(() => {
                        player.points.splice(player.points.length - 1, 1);
                    }, 10);
                }
                if (frame % 14 == 0) {
                    let _blob = {
                        x: player.points[player.points.length - 1].x,
                        y: player.points[player.points.length - 1].y,
                        color: player.color
                    };
                    socket.emit("boostMass", _blob);
                }
            } else {
                player.speed = playerInitSpeed;
            }
        }
        push();
        if (isTouch) {
            boostButton = {
                w: (width + height)/20,
            }
            boostButton.h = boostButton.w;
            boostButton.x = width - boostButton.w * 1.2;
            boostButton.y = height - boostButton.h * 1.2;
            fill(0, 230, 0, 80);
            rect(boostButton.x, boostButton.y - boostButton.h/20, boostButton.w, boostButton.h, boostButton.w/5);
            fill(255);
            textAlign(CENTER);
            textSize((width + height)/120);
            text('BOOST', boostButton.x + boostButton.w/2, boostButton.y + boostButton.h/2);
            if (touches.length > 0) {
                for (let i = 0; i < touches.length; i++) {
                    if (touches[i].x >= boostButton.x && touches[i].x <= boostButton.x + boostButton.w 
                     && touches[i].y >= boostButton.y && touches[i].y <= boostButton.y + boostButton.h) {
                        boostSpeed();
                        break;
                    } else {
                        player.speed = playerInitSpeed;
                    }
                }
            } else {
                player.speed = playerInitSpeed;
            }
        } else {
            if (mouseIsPressed || keyIsDown(32)) {
                boostSpeed();
            } else {
                player.speed = playerInitSpeed;
            }
        }
        pop();
        // <>

        // _rendering player score
        push();
        fill("white");
        noStroke();
        textAlign(LEFT);
        textSize((width + height)/70);
        text(`Score: ${round(player.score)}`, (width + height)/70, height - (width + height)/80);
        pop();
        // _
        // >making leaderboard
        let leaderboardSize;
        let leaderboardAspect = 0.5;
        if (width > height) {
            leaderboardSize = {
                x: width/4,
                y: width/4 * leaderboardAspect
            }
        }
        if (width <= height) {
            leaderboardSize = {
                x: width/3,
                y: width/3 * leaderboardAspect
            }
            if (width <= height/2) {
                leaderboardSize = {
                    x: width/2,
                    y: width/2 * leaderboardAspect
                }
            }
        }
        push();
        fill(100, 100, 100, 128);
        rect(width - leaderboardSize.x, 0, leaderboardSize.x, leaderboardSize.y);
        let leaders = [];
        let scoreArray = [];
        for (let i = 0; i < snakes.length; i++) {
            scoreArray.push(snakes[i].score);
        }
        scoreArray.sort(function(a, b) { return b - a });

        let snakesClone = [];
        for (let i = 0; i < snakes.length; i++) {
            snakesClone.push(snakes[i]);
        }
        for (let i = 0; i < scoreArray.length; i++) {
            for (let j = 0; j < snakes.length; j++) {
                if (scoreArray[i] == snakes[j].score && snakesClone.includes(snakes[j])) {
                    leaders.push(snakes[j]);
                    snakesClone.splice(j, 1);
                }
            }
        }
        for (let i = 0; i < (leaders.length >= 3 ? 3 : leaders.length); i++) {
            textAlign(LEFT);
            fill("white");
            if (leaders[i].id == socket.id) {
                fill("yellow");
                leaders[i].name = "You";
            }
            textSize((leaderboardSize.x + leaderboardSize.y)/18);
            text(`${i + 1}.  ${leaders[i].name}`, width - leaderboardSize.x + 5, leaderboardSize.y * (i + 1)/4);
            textAlign(CENTER);
            text(`${round(leaders[i].score)}`, width - leaderboardSize.x/8, leaderboardSize.y * (i + 1)/4);
        }
        pop();
        // >

        let data = {
            points: player.points.join("theSeparator"),
            d: player.d,
            len_increment: player.len_increment
        }
        socket.emit("update", data); // sending updated player object to server
    }
}
