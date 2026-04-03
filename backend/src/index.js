import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import { setupSocketHandlers } from "./sockets/socketHandlers.js";

const app = express();
const server = http.createServer(app);

const allowedOrigins = [
  "https://skribbl-game.vercel.app",
  "http://localhost:3000"
];

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
};

app.use(cors(corsOptions));


app.use(express.json());

const io = new Server(server, {
  cors: corsOptions,
});



const rooms = {};

app.get("/", (req, res) => {
  res.send("server is running");
});

app.post("/create-room", (req, res) => {
  const { username } = req.body;
  console.log('creating room for user', username);

  if (!username) {
    return res.status(400).json({ success: false, message: "Username is required to create a room." });
  }

  const roomId = Math.random().toString(36).substring(2, 9);
  const userId = Math.random().toString(36).substring(2, 9);


  rooms[roomId] = {
    players: [],
    currentDrawer: null,
    drawerIndex: -1,
    word: "",
    round: 0,
    maxRounds: 3,
    isGameStarted: false,
    timer: 60,
    timerInterval: null,
    pointsGuessed: 0
  };

  console.log('room created with id', roomId);
  res.json({ roomId, userId });
});

app.post("/join-room", (req, res) => {
  const { roomId } = req.body;
  console.log('attempting to join room', roomId);

  if (!rooms[roomId]) {
    console.log('room not found', roomId);
    return res.status(404).json({ success: false, message: "Room not found. Check your ID." });
  }

  if (rooms[roomId].isGameStarted) {
    console.log('game already started in room', roomId);
    return res.status(403).json({ success: false, message: "Game has already started." });
  }

  const userId = Math.random().toString(36).substring(2, 9);
  console.log('user authorized for room', roomId);
  res.json({ roomId, userId });
});


io.on("connection", (socket) => {
  console.log(`New connection: ${socket.id}`);

  setupSocketHandlers(io, socket, rooms);

  socket.on("disconnect", () => {
    console.log(`Disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Game server running on port ${PORT}`);
});

