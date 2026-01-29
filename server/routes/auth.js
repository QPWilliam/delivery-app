const express = require("express");
const router = express.Router();
const db = require("../db");

// Login Route
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res
      .status(400)
      .json({ message: "Username and password are required" });
  }

  try {
    const [users] = await db.query("SELECT * FROM users WHERE username = ?", [
      username,
    ]);

    if (users.length === 0) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const user = users[0];

    // In a real app, use bcrypt to compare passwords. Here we use plain text as requested "basic security".
    if (password !== user.password) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Return user info (excluding password)
    res.json({
      id: user.id,
      username: user.username,
      role: user.role,
      work_lat: user.work_lat,
      work_lng: user.work_lng,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
