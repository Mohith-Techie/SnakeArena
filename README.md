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

---

# Snake Arena (LAN Multiplayer)

This game has been configured to support local area network (LAN) multiplayer. You can play with anyone connected to the same Wi-Fi router.

## How to play over LAN:

1. **Find your IPv4 address**:
   - Open Command Prompt and type `ipconfig`.
   - Look for the `IPv4 Address` under your active network adapter (e.g., `192.168.1.5`).

2. **Start the server**:
   - Run the game server normally (`npm start` or `node server.js`).
   - The server listens on `0.0.0.0`, meaning it accepts connections from both localhost and external LAN IP addresses.

3. **Connect from other devices**:
   - Give your friends the IP address you found in step 1, along with the port.
   - They should open their browser and visit: `http://192.168.x.x:3000` (Replace with your actual IP address).
   - They will immediately load the game and connect to the same server!

## Troubleshooting / Windows Firewall

If your friends cannot load the page, Windows Firewall is likely blocking incoming connections to Node.js.
To fix this:

- When prompted by Windows Security Alert, check the box to allow Node.js to communicate on Private networks.
- Or, manually go to **Windows Defender Firewall > Allow an app or feature through Windows Defender Firewall** and ensure **Node.js** is checked for Private/Public networks.

---

## Screenshots

### Home Screen

![Home Screen](<screenshots/Screenshot%20(155).png>)

### Gameplay

![Gameplay](<screenshots/Screenshot%20(156).png>)

### Leaderboard

![Leaderboard](<screenshots/Screenshot%20(157).png>)

### Multiplayer

![Multiplayer](<screenshots/Screenshot%20(158).png>)
