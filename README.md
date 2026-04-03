# Real-Time Multiplayer Drawing Game (Skribbl Clone)

## Project Overview

This is a real-time multiplayer drawing and guessing game where multiple users join the same room.

In each round:

- one player draws
- other players guess the word
- scores are updated
- the game runs on rounds and a timer

---

## Tech Stack

### Frontend
- React + Vite (TypeScript)
- Zustand
- Socket.IO Client
- Fabric.js
- Tailwind CSS

### Backend
- Node.js
- Express.js
- Socket.IO
- In-memory room state

---

## Complet Flow

### 1. User Entry
The user enters a name and either:

- creates a room
- joins an existing room

The backend generates:

- `roomId`
- `userId`

The frontend stores:

- `username`
- `roomId`
- `userId`

Socket connection:

```js
socket.emit("join_room", { roomId, name })
```

---

### 2. Lobby System
All players join the room lobby.

Backend maintains:

```js
players: [
  { id, name, score, isHost }
]
```

When a player joins, all users are notified.

The host can start the game.

---

### 3. Game Start

Host starts the game:

```js
socket.emit("start_game")
```

Backend validates:

- minimum 2 players
- host authorization

Then initializes:

- round count
- drawer index
- game state

---

### 4. Round System

For every round:

- next drawer is selected
- random word is chosen
- round number increases

Drawer receives the actual word.

Other players receive only the word length.

---

### 5. Timer System

Each round starts with a timer (example: 60 seconds).

Backend emits timer updates every second.

Frontend updates timer in real time.

When time ends, the round is completed.

---

### 6. Drawing System

The drawer draws using mouse events:

- `mousedown` → start
- `mousemove` → draw
- `mouseup` → stop

```js
socket.emit("draw_data", { type, x, y })
```

Backend validates that only the current drawer can draw.

Then it relays drawing data to other users.

Other players render the drawing using Fabric.js.

---

### 7. Guess System

Players send guesses:

```js
socket.emit("guess", { text })
```

Backend checks whether the guess matches the selected word.

If correct:

- guesser gets points
- drawer gets bonus points

If all players guess correctly, the round ends early.

---

### 8. Chat System

Incorrect guesses are displayed as normal chat messages.

This keeps the chat active during gameplay.

---

### 9. Round End

A round ends when:

- timer expires
- all players guess correctly

Backend emits round end event.

Frontend updates:

- scores
- round status
- next round UI

---

### 10. Game Over

When max rounds are completed:

- winner is calculated
- final leaderboard is shown

---

## Zustand Global State

Global store manages:

- user info
- socket instance
- players
- round
- timer
- chat messages
- scores
- winner

This helps avoid prop drilling and keeps state centralized.

---

## Socket Events

### Frontend → Backend

- `join_room`
- `start_game`
- `draw_data`
- `guess`
- `clear_canvas`

### Backend → Frontend

- `player_joined`
- `game_started_broadcast`
- `round_start`
- `timer_tick`
- `draw_data_relay`
- `chat_message`
- `guess_result`
- `round_end`
- `game_over`

---

## Design Decisions

### In-Memory Rooms
Used for fast and simple room state management.

### Socket.IO
Used for real-time bidirectional communication.

### Fabric.js
Used for smooth and synchronized canvas drawing.

### Zustand
Used for lightweight global state management.

---

## Features

- real-time multiplayer rooms
- live drawing sync
- live guessing
- scoring system
- round timer
- host controls
- leaderboard
- game over state
