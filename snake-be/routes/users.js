const express = require("express");
const router = express.Router();
const User = require("../models/User");

// Register user
router.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ error: "Username và password bắt buộc" });

    // Kiểm tra trùng username
    const exist = await User.findOne({ username });
    if (exist) return res.status(400).json({ error: "Username đã tồn tại" });

    const user = new User({
      username,
      passwordHash: password, // lưu trực tiếp, không mã hóa
      createdAt: new Date(),
      updatedAt: new Date(),
      __v: 0,
    });

    await user.save();
    res.json({ message: "User created", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login user
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(404).json({ error: "User không tồn tại" });

    if (user.passwordHash !== password)
      return res.status(400).json({ error: "Sai mật khẩu" });

    res.json({ message: "Đăng nhập thành công", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Lấy tất cả users
router.get("/", async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
