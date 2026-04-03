const wordsList = [
  "apple",
  "banana",
  "camera",
  "dragon",
  "eagle",
  "forest",
  "guitar",
  "house",
  "island",
  "jungle",
  "koala",
  "lemon",
  "mountain",
  "ocean",
  "piano",
  "queen",
  "robot",
  "sun",
  "tiger",
  "umbrella",
  "volcano",
  "water",
  "xylophone",
  "yacht",
  "zebra",
];

export const setupSocketHandlers = (io, socket, rooms) => {
  const startTimer = (roomId) => {
    const room = rooms[roomId];
    if (!room) return;
    console.log("timer for room", roomId);

    if (room.timerInterval) clearInterval(room.timerInterval);

    room.timer = 60;
    io.to(roomId).emit("timer_tick", { time: room.timer });

    room.timerInterval = setInterval(() => {
      room.timer -= 1;
      io.to(roomId).emit("timer_tick", { time: room.timer });

      if (room.timer <= 0) {
        clearInterval(room.timerInterval);
        endRound(roomId, "Time's up!");
      }
    }, 1000);
  };

  const endRound = (roomId, message) => {
    const room = rooms[roomId];
    if (!room) return;
    console.log(`ending round for room ${roomId}, reason: ${message}`);

    clearInterval(room.timerInterval);

    const revealedWord = room.word;

    io.to(roomId).emit("round_end", {
      word: revealedWord,
      scores: room.players,
      reason: message,
    });

    setTimeout(() => {
      startNextRound(roomId);
    }, 3000);
  };

  const startNextRound = (roomId) => {
    const room = rooms[roomId];
    if (!room) return;
    console.log("next round for room", roomId);

    room.drawerIndex = (room.drawerIndex + 1) % room.players.length;
    room.currentDrawer = room.players[room.drawerIndex];

    room.word = wordsList[Math.floor(Math.random() * wordsList.length)];
    room.round += 1;
    room.pointsGuessed = 0;

    if (room.round > room.maxRounds) {
      const winner = [...room.players].sort((a, b) => b.score - a.score)[0];
      io.to(roomId).emit("game_over", {
        winner,
        leaderboard: room.players.sort((a, b) => b.score - a.score),
      });
      room.isGameStarted = false;
      return;
    }

    io.to(roomId).emit("round_start", {
      drawerId: room.currentDrawer.id,
      drawerName: room.currentDrawer.name,
      round: room.round,
      wordLength: room.word.length,
    });

    io.to(room.currentDrawer.id).emit("your_word", { word: room.word });

    startTimer(roomId);
  };

  socket.on("join_room", ({ roomId, name }) => {
    if (!rooms[roomId])
      return socket.emit("error", { message: "Room not found." });
    console.log(`player ${name} joined room ${roomId}`);

    const player = {
      id: socket.id,
      name,
      score: 0,
      isHost: rooms[roomId].players.length === 0,
    };

    rooms[roomId].players.push(player);
    socket.join(roomId);

    io.to(roomId).emit("player_joined", {
      player,
      players: rooms[roomId].players,
    });
  });

  socket.on("start_game", ({ roomId }) => {
    const room = rooms[roomId];
    console.log("attempt to start game in room", roomId);

    if (!room || room.players.length < 2) {
      return socket.emit("error", { message: "Min 2 players needed." });
    }

    const sender = room.players.find((p) => p.id === socket.id);
    if (!sender || !sender.isHost) {
      return socket.emit("error", { message: "Only Host can start." });
    }

    room.isGameStarted = true;
    room.round = 0;
    room.drawerIndex = -1;

    io.to(roomId).emit("game_started_broadcast");
    startNextRound(roomId);
  });

  socket.on("draw_data", (data) => {
    const { roomId, type, x, y, color, size } = data;
    if (!rooms[roomId]) return;

    if (socket.id !== rooms[roomId].currentDrawer.id) return;

    socket.to(roomId).emit("draw_data_relay", { type, x, y, color, size });
  });

  socket.on("clear_canvas", ({ roomId }) => {
    if (!rooms[roomId] || socket.id !== rooms[roomId].currentDrawer.id) return;
    io.to(roomId).emit("clear_canvas_relay");
  });

  socket.on("guess", ({ roomId, text }) => {
    const room = rooms[roomId];
    if (!room || !room.isGameStarted) return;

    if (socket.id === room.currentDrawer.id) return;

    const player = room.players.find((p) => p.id === socket.id);
    if (!player) return;

    const guess = text.trim().toLowerCase();
    const actual = room.word.toLowerCase();

    if (guess === actual) {
      console.log(`player ${player.name} guessed the word correctly`);

      player.score += 10;
      const drawer = room.players.find((p) => p.id === room.currentDrawer.id);
      if (drawer) drawer.score += 5;

      io.to(roomId).emit("guess_result", {
        correct: true,
        playerId: socket.id,
        playerName: player.name,
        points: 10,
      });

      room.pointsGuessed += 1;

      if (room.pointsGuessed >= room.players.length - 1) {
        endRound(roomId, "Everyone guessed it!");
      }
    } else {
      io.to(roomId).emit("chat_message", {
        playerName: player.name,
        text: text,
      });
    }
  });

  socket.on("disconnect", () => {
    for (const rid in rooms) {
      const room = rooms[rid];
      const pIndex = room.players.findIndex((p) => p.id === socket.id);
      if (pIndex !== -1) {
        const player = room.players[pIndex];
        console.log(`debug: player ${player.name} left the room ${rid}`);

        room.players.splice(pIndex, 1);
        io.to(rid).emit("player_left", {
          playerId: socket.id,
          players: room.players,
        });

        if (player.isHost && room.players.length > 0) {
          room.players[0].isHost = true;
          io.to(rid).emit("new_host", { playerId: room.players[0].id });
        }

        if (room.players.length === 0) {
          clearInterval(room.timerInterval);
          delete rooms[rid];
        } else if (room.currentDrawer && socket.id === room.currentDrawer.id) {
          endRound(rid, "Drawer left the game!");
        }
      }
    }
  });
};
