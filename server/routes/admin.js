const express = require("express");
const router = express.Router();
const db = require("../db");

// Get all users (drivers/admins)
router.get("/users", async (req, res) => {
  try {
    const [users] = await db.query(
      "SELECT id, username, role, work_lat, work_lng, created_at FROM users",
    );
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Create User
router.post("/users", async (req, res) => {
  const { username, password, role, work_lat, work_lng } = req.body;
  try {
    const [result] = await db.query(
      "INSERT INTO users (username, password, role, work_lat, work_lng) VALUES (?, ?, ?, ?, ?)",
      [username, password, role, work_lat || null, work_lng || null],
    );
    res.json({ id: result.insertId, message: "User created" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Assign Order to Driver
router.post("/assign", async (req, res) => {
  const { orderId, driverId } = req.body;
  try {
    await db.query("UPDATE orders SET driver_id = ?, status = ? WHERE id = ?", [
      driverId,
      "pending",
      orderId,
    ]);
    res.json({ message: "Order assigned" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
