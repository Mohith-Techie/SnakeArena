let boardSize = {x: 1000, y: 1000};
let snakes = [];
let mass = [];
let const_mass_length = (boardSize.x + boardSize.y)/30;

class Snake_ {
    constructor (id, points, d, color, dead=false, score=0, name="", len_increment=0) {
        this.id = id;
        this.points = points;
        this.d = d;
        this.color = color;
        this.dead = dead;
        this.score = score;
        this.name = name;
        this.len_increment = len_increment;
    }
}

class Mass {
    constructor(x, y, d, color=`hsl(${Math.floor(Math.random()*360)}, 100%, 50%)`, volatile=false) {
        this.x = x;
        this.y = y;
        this.d = d;
        this.color = color;
        this.volatile = volatile;
    }
    _reset() {
        if (!this.volatile) {
            this.x = Math.random() * boardSize.x - boardSize.x/2;
            this.y = Math.random() * boardSize.y - boardSize.y/2;
            this.d = Math.random() * 6 + 6;
            this.color = `hsl(${Math.floor(Math.random()*360)}, 100%, 50%)`;
        } else {
            setTimeout(() => {
                mass.splice(mass.indexOf(this), 1);
            }, 10);
        }
    }
}
for (let i = 0; i < const_mass_length; i++) {
    mass.push(new Mass(Math.random() * (boardSize.x - 16) - (boardSize.x/2 - 8), Math.random() * (boardSize.y - 16) - (boardSize.y/2 - 8), Math.random() * 6 + 6));
}

let express = require('express');
const cors = require('cors');
let app = express();

let server = app.listen(process.env.PORT || 3000, '0.0.0.0');

app.use(express.static('public'));

// let socket = require("socket.io");
// let io = socket(server);

app.use(cors({
    origin: true, // Allows any origin dynamically (crucial for LAN play where IPs differ)
    credentials: true
}));

const io = require("socket.io")(server, {
    cors: {
        origin: true, // Reflects the incoming origin
        methods: ["GET", "POST"],
        credentials: true
    }
});

setInterval(() => {
    // _checking for dead and setting dead snake's dead variable to true
    for (let i = 0; i < snakes.length; i++) {
        let s1 = snakes[i];
        for (let j = i + 1; j < snakes.length; j++) {
            let s2 = snakes[j];
            // checking if s1's body is colliding with s2's head
            if (!s1.dead && !s2.dead) {
                for (let p1 = Math.floor(s1.d/10) + 1; p1 < s1.points.length; p1++) {
                    let dist = Math.sqrt((s1.points[p1].x - s2.points[0].x) ** 2 + (s1.points[p1].y - s2.points[0].y) ** 2);
                    if (Math.abs(dist) <= (s1.d + s2.d) / 2) {
                        s2.dead = true;
                        // s1.score += Math.round(Math.sqrt(s2.length * 2));
                        break;
                    }
                }
                // checking if s2's body is colliding with s1's head
                if (!s1.dead && !s2.dead) {
                    for (let p2 = Math.floor(s2.d/10) + 1; p2 < s2.points.length; p2++) {
                        let dist = Math.sqrt((s2.points[p2].x - s1.points[0].x) ** 2 + (s2.points[p2].y - s1.points[0].y) ** 2);
                        if (Math.abs(dist) <= (s1.d + s2.d) / 2) {
                            s1.dead = true;
                            // s2.score += Math.round(Math.sqrt(s1.length * 2));
                            break;
                        }
                    }
                }
                // checking if both's heads are colliding
                if (!s1.dead && !s2.dead) {
                    let _dist = Math.sqrt((s1.points[0].x - s2.points[0].x) ** 2 + (s1.points[0].y - s2.points[0].y) ** 2);
                    if (Math.abs(_dist) <= (s1.d + s2.d) / 2) {
                        s1.dead = true;
                        s2.dead = true;
                    }
                }
                snakes[i].dead = s1.dead;
                snakes[j].dead = s2.dead;
            // if snake already dead
            } else {
                // if (s1.dead) {
                //     setTimeout(() => {
                //         snakes.splice(i, 1);
                //     }, 10);
                // }
                // if (s2.dead) {
                //     setTimeout(() => {
                //         snakes.splice(j, 1);
                //     }, 10);
                // }
            }
        }
        // __making mass where snake dies
        if (s1.dead) {
            for (a = 0; a < s1.points.length; a += 4) {
                mass.push(new Mass(s1.points[a].x - s1.d/2 + 1 + Math.random() * (s1.d - 1), s1.points[a].y - s1.d/2 + 1 + Math.random() * (s1.d - 1), 9 + Math.random() * s1.d/3, s1.color, true));
            }
        }
        // __
    }
    // _
    // __checking for mass eaten
    for (let s = 0; s < snakes.length; s++) {
        for (b = 0; b < mass.length; b++) {
            let snk = snakes[s];
            let blob = mass[b];
            let dist = Math.sqrt((blob.x - snk.points[0].x) ** 2 + (blob.y - snk.points[0].y) ** 2);
            if (dist < snk.d / 2) {
                blob._reset();
                mass[b] = blob;
                let n = Math.round(blob.d);
                let newArea = Math.PI * (snk.d/2) ** 2 + n*1.3;
                snk.d = Math.sqrt(newArea/Math.PI) * 2;
                snk.score += n/8;
                snk.len_increment = n/10;
                snakes[s] = snk;
            }
        }
    }
    //__

    io.sockets.emit('heartbeat', snakes);
    io.sockets.emit("massFlow", mass);
}, 20); // sending arrays to clients

io.sockets.on('connection', newConn); 

function newConn(socket) {

    socket.on("start", (data) => {
        console.log("new connection " + socket.id);
        let dataPoints = parse_received_points(data);
        snakes.push(new Snake_(socket.id, dataPoints, data.d, data.color, data.dead, data.score, data.name, data.len_increment));
    }); //server receiving start message

    
    socket.on("update", (data) => {
        let snk;
        for (let i = 0; i < snakes.length; i++) {
            if (socket.id == snakes[i].id) {
                snk = snakes[i];
            }
        }
        let dataPoints = parse_received_points(data);
        snk.points = dataPoints;
        snk.d = data.d;
        snk.len_increment = data.len_increment;
    }); //server receiving update message

    socket.on("boostMass", (boostMass) => {
        mass.push(new Mass(boostMass.x, boostMass.y, Math.random() * 6 + 6, boostMass.color, true));
    });

    function parse_received_points(_data) {
        let _dataPoints = _data.points.split("theSeparator");
        for (let i = 0; i < _dataPoints.length; i++) {
            _dataPoints[i] = _dataPoints[i].replace("p5.Vector Object : ", '').split(",");
            for (let j = 0; j < _dataPoints[i].length; j++) {
                _dataPoints[i][j] = parseFloat(_dataPoints[i][j].replace("[", "").replace("]", ""));
            }
            _dataPoints[i] = {
                x: _dataPoints[i][0],
                y: _dataPoints[i][1]
            }
        }
        return _dataPoints;
    }

    socket.on("disconnect", () => {
        console.log(socket.id + " disconnected");
        for (let i = 0; i < snakes.length; i++) {
        if (snakes[i].id == socket.id) {
            setTimeout(() => {
                snakes.splice(i, 1);
            }, 10);
        }
       }
    }); // removing disconnected client from array
}

console.log("socket server running");
