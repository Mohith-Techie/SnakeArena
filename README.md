# Snake Arena

A real-time multiplayer Snake game built with Node.js, Express, Socket.IO, and p5.js. Players can compete over a Local Area Network (LAN) with synchronized gameplay, collision detection, and live score updates.

## Features

- Real-time multiplayer gameplay
- LAN multiplayer support
- Live game synchronization using Socket.IO
- Classic Snake mechanics
- Score tracking
- Cross-device gameplay through a web browser

## Tech Stack

- Node.js
- Express.js
- Socket.IO
- JavaScript
- HTML5
- CSS3
- p5.js

## Installation

Clone the repository:

```bash
git clone https://github.com/Mohith-Techie/SnakeArena.git
```

Navigate to the project directory:

```bash
cd SnakeArena
```

Install dependencies:

```bash
npm install
```

Start the server:

```bash
npm start
```

or

```bash
node server.js
```

## LAN Multiplayer Setup

### Step 1: Find your IPv4 Address

Open Command Prompt and run:

```bash
ipconfig
```

Copy your IPv4 address (for example, `192.168.1.5`).

### Step 2: Start the Server

Run:

```bash
npm start
```

The server listens on:

```
0.0.0.0:3000
```

### Step 3: Connect from Another Device

Connect both devices to the same Wi-Fi network.

Open the following URL in a browser:

```
http://YOUR-IP:3000
```

Example:

```
http://192.168.1.5:3000
```

## Windows Firewall

If other devices cannot connect:

- Allow Node.js through Windows Defender Firewall.
- Enable access on Private Networks.

## Project Structure

```
SnakeArena/
│
├── public/
│   ├── index.html
│   ├── game.html
│   ├── Snake.js
│   ├── sketch.js
│   └── style.css
│
├── server.js
├── package.json
├── package-lock.json
└── README.md
```

## Future Improvements

- Online multiplayer
- Matchmaking system
- Power-ups
- Global leaderboard
- Mobile controls

## License

This project is licensed under the MIT License.
