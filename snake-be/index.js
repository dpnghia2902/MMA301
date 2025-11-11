const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const PORT = 3000;

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.set("io", io);

app.use(cors());
app.use(bodyParser.json());

// --- MongoDB ---
mongoose.connect("mongodb://localhost:27017/Snake", { useNewUrlParser: true, useUnifiedTopology: true });
const db = mongoose.connection;
db.on("error", console.error.bind(console, "MongoDB connection error:"));
db.once("open", () => console.log("Connected to MongoDB"));

const Game = require("./models/Game");
const User = require("./models/User");

// --- Routes ---
const userRoutes = require("./routes/users");
const gameRoutes = require("./routes/games");
app.use("/users", userRoutes);
app.use("/games", gameRoutes);

// --- Room & Online Tracking ---
const rooms = {};       // { roomId: { snakes, food, status } }
const onlineUsers = {}; // { userId: socketId }

const MAP_SIZE = 20;
const TICK_RATE = 150; // ms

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

const getSpawnPosition = (snakes) => {
  // Tránh trùng với rắn khác
  let pos;
  do {
    pos = { x: Math.floor(Math.random() * MAP_SIZE), y: Math.floor(Math.random() * MAP_SIZE) };
  } while (snakes.some(s => s.positions.some(p => p.x === pos.x && p.y === pos.y)));
  return pos;
};

// --- Socket ---
io.on("connection", socket => {
  const userId = socket.handshake.query.userId;
  if (!userId) return;

  // --- Disconnect old socket ---
  if (onlineUsers[userId]) {
    const oldSocketId = onlineUsers[userId];
    const oldSocket = io.sockets.sockets.get(oldSocketId);
    if (oldSocket) oldSocket.disconnect(true);
  }
  onlineUsers[userId] = socket.id;
  console.log("Connected:", socket.id, "userId:", userId);

  // --- Join Room ---
  socket.on("joinRoom", async ({ roomId, username }) => {
    try {
      const roomDB = await Game.findById(roomId);
      if (!roomDB) return socket.emit("error", "Room không tồn tại");

      // Khởi tạo memory nếu chưa có
      if (!rooms[roomId]) {
        rooms[roomId] = {
          snakes: roomDB.players.map(p => ({
            id: p.userId.toString(),
            positions: p.position,
            direction: p.direction || "right",
            score: p.score,
            status: p.status
          })),
          food: roomDB.food || randomFood([]),
          status: roomDB.status
        };
      }

      // Kiểm tra DB có player chưa
      const existsDB = roomDB.players.find(p => p.userId.toString() === userId);
      if (!existsDB) {
        const user = await User.findById(userId);
        if (!user) return socket.emit("error", "User không tồn tại");

        const spawnPos = getSpawnPosition(rooms[roomId].snakes);

        // Thêm vào memory
        rooms[roomId].snakes.push({
          id: userId,
          positions: [spawnPos],
          direction: "right",
          score: 0,
          status: "alive"
        });

        // Thêm vào DB
        roomDB.players.push({
          userId: user._id,
          username: user.username,
          snakeLength: 1,
          score: 0,
          status: "alive",
          position: [spawnPos],
          direction: "right"
        });
        await roomDB.save();
      }

      socket.join(roomId);
      io.in(roomId).emit("roomUpdate", rooms[roomId]);
    } catch (err) {
      console.error("joinRoom error:", err);
    }
  });

  // --- Leave Room ---
  socket.on("leaveRoom", async ({ roomId }) => {
    try {
      const roomDB = await Game.findById(roomId);
      if (!roomDB) return;

      if (rooms[roomId]) {
        rooms[roomId].snakes = rooms[roomId].snakes.filter(s => s.id !== userId);
        if (rooms[roomId].snakes.length === 0) delete rooms[roomId];
      }

      roomDB.players = roomDB.players.filter(p => p.userId.toString() !== userId);
      if (roomDB.players.length === 0) {
        await Game.findByIdAndDelete(roomId);
        io.emit("roomDeleted", roomId);
      } else {
        await roomDB.save();
        io.in(roomId).emit("roomUpdate", rooms[roomId] || roomDB);
      }

      socket.leave(roomId);
    } catch (err) {
      console.error("leaveRoom error:", err);
    }
  });

  // --- Set direction ---
  socket.on("setDirection", async ({ roomId, direction }) => {
    const room = rooms[roomId];
    if (!room) return;
    const snake = room.snakes.find(s => s.id === userId);
    if (!snake) return;

    const opposite = { up: "down", down: "up", left: "right", right: "left" };
    if (direction !== opposite[snake.direction]) {
      snake.direction = direction;

      // Update DB
      await Game.findByIdAndUpdate(roomId, {
        players: room.snakes.map(s => ({
          userId: s.id,
          position: s.positions,
          snakeLength: s.positions.length,
          score: s.score,
          status: s.status,
          direction: s.direction
        })),
        food: room.food
      }).catch(err => console.error("Update direction error:", err));
    }
  });

  // --- Start Room ---
  socket.on("startRoom", async ({ roomId }) => {
    try {
      const roomDB = await Game.findById(roomId);
      if (!roomDB) return socket.emit("error", "Room không tồn tại");

      roomDB.status = "started";
      await roomDB.save();

      rooms[roomId] = {
        snakes: roomDB.players.map(p => ({
          id: p.userId.toString(),
          username: p.username,
          positions: p.position,
          score: p.score,
          status: "alive",
          direction: p.direction || "right"
        })),
        food: randomFood(roomDB.players.map(p => ({ positions: p.position }))),
        status: "started"
      };

      io.to(roomId).emit("gameState", rooms[roomId]);
    } catch (err) {
      console.error("startRoom error:", err);
    }
  });

  socket.on("disconnect", () => {
    delete onlineUsers[userId];
    console.log("Disconnected:", socket.id, "userId:", userId);
  });
});

// --- Game loop ---
setInterval(async () => {
  for (const roomId in rooms) {
    const room = rooms[roomId];
    if (!room || room.status !== "started") continue;

    room.snakes.forEach(snake => {
      if (snake.status !== "alive") return;
      const head = moveHead(snake.positions[0], snake.direction);

      // Check collision với chính snake
      if (snake.positions.some(p => p.x === head.x && p.y === head.y)) {
        snake.status = "dead";
        return;
      }

      // Check collision với các snake khác
      room.snakes.forEach(other => {
        if (other.id !== snake.id && other.status === "alive") {
          if (other.positions.some(p => p.x === head.x && p.y === head.y)) {
            snake.status = "dead";
          }
        }
      });

      // Snake ăn food
      let grew = false;
      if (head.x === room.food.x && head.y === room.food.y) {
        grew = true;
        room.food = randomFood(room.snakes);
      }

      snake.positions = [head, ...(grew ? snake.positions : snake.positions.slice(0, -1))];
      snake.score = snake.positions.length;
    });

    // Kiểm tra game over
    const alive = room.snakes.filter(s => s.status === "alive");
    if (alive.length <= 1) room.winner = alive[0]?.id || null;

    io.to(roomId).emit("gameState", room);

    // Update DB
    await Game.findByIdAndUpdate(roomId, {
      players: room.snakes.map(s => ({
        userId: s.id,
        position: s.positions,
        snakeLength: s.positions.length,
        score: s.score,
        status: s.status,
        direction: s.direction
      })),
      food: room.food,
      winner: room.winner,
      updatedAt: new Date()
    });
  }
}, TICK_RATE);

server.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
