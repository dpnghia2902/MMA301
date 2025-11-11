const mongoose = require("mongoose");

const GameSchema = new mongoose.Schema({
  roomName: { type: String, required: true, unique: true },
  mode: { type: String, enum: ["online"], default: "online" },
  players: [
    {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "Users" },
      username: String,
      snakeLength: Number,
      score: Number,
      status: String, // alive / dead
      position: [{ x: Number, y: Number }],
      direction: { type: String, enum: ["up","down","left","right"], default: "right" } // thêm hướng đi
    },
  ],
  food: { x: Number, y: Number },
  winner: { type: mongoose.Schema.Types.ObjectId, ref: "Users", default: null },
  status: { type: String, enum: ["waiting", "started"], default: "waiting" },
  maxPlayers: { type: Number, default: 2 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Games", GameSchema);
