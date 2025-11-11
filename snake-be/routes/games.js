const express = require("express");
const router = express.Router();
const Game = require("../models/Game");
const User = require("../models/User");
const mongoose = require("mongoose");

const MAP_SIZE = 20;

// --- Helper ---
const moveHead = (pos, direction) => {
  switch (direction) {
    case "up": return { x: pos.x, y: (pos.y - 1 + MAP_SIZE) % MAP_SIZE };
    case "down": return { x: pos.x, y: (pos.y + 1) % MAP_SIZE };
    case "left": return { x: (pos.x - 1 + MAP_SIZE) % MAP_SIZE, y: pos.y };
    case "right": return { x: (pos.x + 1) % MAP_SIZE, y: pos.y };
    default: return pos;
  }
};

const randomFood = (snakes) => {
  let pos;
  do {
    pos = { x: Math.floor(Math.random() * MAP_SIZE), y: Math.floor(Math.random() * MAP_SIZE) };
  } while (snakes.some(s => s.positions.some(p => p.x === pos.x && p.y === pos.y)));
  return pos;
};

// --- Room tracking for server-side game loop ---
const rooms = {}; // { roomId: { snakes, food, status } }

// --- Tạo phòng ---
router.post("/create-room", async (req, res) => {
  try {
    const { roomName, username } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(404).json({ error: "User không tồn tại" });

    const existRoom = await Game.findOne({ roomName });
    if (existRoom) return res.status(400).json({ error: "RoomName đã tồn tại" });

    const room = new Game({
      roomName,
      players: [{
        userId: user._id,
        username,
        snakeLength: 5,
        score: 0,
        status: "alive",
        position: [{ x: 5, y: 5 }],
        direction: "right"
      }],
      food: { x: 5, y: 5 },
      status: "waiting",
      maxPlayers: 2,
    });

    await room.save();

    const io = req.app.get("io");
    if (io) io.emit("newRoom", room);

    res.json(room);
  } catch (err) {
    console.error("CreateRoom error:", err);
    res.status(500).json({ error: err.message });
  }
});

// --- Lấy danh sách phòng ---
router.get("/rooms", async (req, res) => {
  try {
    const rooms = await Game.find({ status: "waiting" }).select("roomName players maxPlayers status");
    res.json(rooms);
  } catch (err) {
    console.error("GetRooms error:", err);
    res.status(500).json({ error: err.message });
  }
});

// --- Join phòng ---
router.post("/join-room/:roomId", async (req, res) => {
  try {
    const { username } = req.body;
    if (!username) return res.status(400).json({ error: "username bắt buộc" });

    const room = await Game.findById(req.params.roomId);
    if (!room) return res.status(404).json({ error: "Phòng không tồn tại" });
    if (room.players.length >= room.maxPlayers) return res.status(400).json({ error: "Phòng đầy" });
    if (room.players.find(p => p.username === username)) return res.status(400).json({ error: "Bạn đã ở trong phòng" });

    const user = await User.findOne({ username });
    if (!user) return res.status(404).json({ error: "User không tồn tại" });

    room.players.push({
      userId: user._id,
      username,
      snakeLength: 5,
      score: 0,
      status: "alive",
      position: [{ x: 15, y: 15 }],
      direction: "right"
    });
    await room.save();

    res.json(room);
  } catch (err) {
    console.error("JoinRoom error:", err);
    res.status(500).json({ error: err.message });
  }
});

// --- Bắt đầu trận ---
router.post("/start-room/:roomId", async (req, res) => {
  try {
    const room = await Game.findById(req.params.roomId);
    if (!room) return res.status(404).json({ error: "Phòng không tồn tại" });
    if (room.status === "started") return res.status(400).json({ error: "Trận đã bắt đầu" });

    room.status = "started";
    await room.save();

    // Khởi tạo server-side room
    const snakes = room.players.map(p => ({
      id: p.userId.toString(),
      username: p.username,
      positions: p.position,
      score: p.score,
      status: "alive",
      direction: p.direction || "right"
    }));

    rooms[room._id] = {
      snakes,
      food: randomFood(snakes),
      status: "started"
    };

    const io = req.app.get("io");
    if (io) io.to(room._id.toString()).emit("gameState", rooms[room._id]);

    res.json(room);
  } catch (err) {
    console.error("StartRoom error:", err);
    res.status(500).json({ error: err.message });
  }
});

// --- Leave Room ---
router.post("/leave-room/:roomId", async (req, res) => {
  try {
    const { username } = req.body;
    const room = await Game.findById(req.params.roomId);
    if (!room) return res.status(404).json({ error: "Phòng không tồn tại" });

    room.players = room.players.filter(p => p.username !== username);

    const io = req.app.get("io");
    if (room.players.length === 0) {
      await Game.findByIdAndDelete(room._id);
      if (io) io.emit("roomDeleted", room._id);
      return res.json({ message: "Room đã bị xoá" });
    }

    await room.save();
    if (io) io.to(room._id.toString()).emit("roomUpdate", room);

    res.json(room);
  } catch (err) {
    console.error("LeaveRoom error:", err);
    res.status(500).json({ error: err.message });
  }
});

// --- Cập nhật hướng đi từ FE ---
router.post("/set-direction/:roomId", async (req, res) => {
  try {
    const { direction, userId } = req.body;
    if (!direction || !userId) return res.status(400).json({ error: "direction và userId bắt buộc" });

    const room = rooms[req.params.roomId];
    if (!room) return res.status(404).json({ error: "Room chưa bắt đầu hoặc không tồn tại" });

    const snake = room.snakes.find(s => s.id === userId);
    if (!snake) return res.status(404).json({ error: "Snake không tồn tại" });

    const opposite = { up: "down", down: "up", left: "right", right: "left" };
    if (direction !== opposite[snake.direction]) {
      snake.direction = direction;

      // Cập nhật DB
      await Game.findByIdAndUpdate(req.params.roomId, {
        $set: { "players.$[elem].direction": direction }
      }, {
        arrayFilters: [{ "elem.userId": mongoose.Types.ObjectId(userId) }]
      }).catch(err => console.error("Update direction error:", err));
    }

    const io = req.app.get("io");
    if (io) io.to(req.params.roomId).emit("gameState", room);

    res.json({ ok: true });
  } catch (err) {
    console.error("SetDirection error:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
