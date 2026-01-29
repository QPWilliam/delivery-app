const express = require("express");
const router = express.Router();
const db = require("../db");
const axios = require("axios");

// Get Order History for Driver (All statuses)
router.get("/history/:driverId", async (req, res) => {
  try {
    const { driverId } = req.params;
    const [orders] = await db.query(
      `SELECT * FROM orders 
       WHERE driver_id = ? 
       ORDER BY created_at DESC`,
      [driverId],
    );
    res.json(orders);
  } catch (error) {
    console.error("Get history error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Create Order
router.post("/", async (req, res) => {
  const { customer_name, address, lat, lng, tracking_number, products } =
    req.body;
  try {
    const [result] = await db.query(
      "INSERT INTO orders (customer_name, address, lat, lng, tracking_number, products, status) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [
        customer_name,
        address,
        lat,
        lng,
        tracking_number,
        products || "",
        "pending",
      ],
    );
    res.json({ id: result.insertId, message: "Order created" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get All Orders (for Admin Dashboard)
router.get("/all", async (req, res) => {
  try {
    const [orders] = await db.query(
      "SELECT * FROM orders ORDER BY created_at DESC",
    );
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get Assigned Orders for Driver
router.get("/assigned/:driverId", async (req, res) => {
  try {
    const { driverId } = req.params;

    // Fetch orders assigned to driver, pending or in_transit
    const [orders] = await db.query(
      `SELECT * FROM orders 
       WHERE driver_id = ? AND status IN ('pending', 'in_transit') 
       ORDER BY sequence_index ASC`,
      [driverId],
    );

    // Fetch Route Estimates if available
    const ordersWithEstimates = await Promise.all(
      orders.map(async (order) => {
        const [estimates] = await db.query(
          "SELECT * FROM route_estimates WHERE order_id = ? ORDER BY created_at DESC LIMIT 1",
          [order.id],
        );
        return { ...order, estimate: estimates[0] || null };
      }),
    );

    res.json(ordersWithEstimates);
  } catch (error) {
    console.error("Get orders error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Update Order Status (and Scan QR)
router.post("/:id/status", async (req, res) => {
  const { id } = req.params;
  const { status, qrData, deliveryProof } = req.body; // status: 'delivered' | 'failed'

  try {
    await db.query(
      "UPDATE orders SET status = ?, delivery_proof = ?, qr_code_data = ? WHERE id = ?",
      [status, deliveryProof, qrData, id],
    );
    res.json({ message: "Order updated successfully" });
  } catch (error) {
    console.error("Update status error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Google Maps Proxy (to protect API Key)
router.post("/google-maps/directions", async (req, res) => {
  const { origin, destination, waypoints } = req.body;
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ message: "API Key not configured" });
  }

  try {
    const response = await axios.get(
      "https://maps.googleapis.com/maps/api/directions/json",
      {
        params: {
          origin,
          destination,
          waypoints,
          key: apiKey,
          departure_time: "now", // For traffic info
          traffic_model: "best_guess",
        },
      },
    );
    res.json(response.data);
  } catch (error) {
    console.error("Google Maps API Error:", error.message);
    res.status(500).json({ message: "Failed to fetch directions" });
  }
});

module.exports = router;
