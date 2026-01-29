const mysql = require("mysql2/promise");
const dotenv = require("dotenv");

dotenv.config();

async function seedDatabase() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME || "delivery_app_v2",
    });

    console.log("Connected to MySQL for seeding.");

    // 1. Create a Driver
    // Note: In real app, password should be hashed.
    const [userRes] = await connection.execute(
      `INSERT INTO users (username, password, role, work_lat, work_lng) 
       VALUES (?, ?, ?, ?, ?)`,
      ["driver1", "password123", "driver", 19.4294, -99.1632], // Reforma 222
    );
    const driverId = userRes.insertId;
    console.log(`Created driver with ID: ${driverId}`);

    // 2. Create Orders
    const orders = [
      {
        tracking_number: "TRK-001",
        customer_name: "Juan Pérez",
        address: "Angel de la Independencia",
        lat: 19.427,
        lng: -99.1677,
        sequence_index: 1,
      },
      {
        tracking_number: "TRK-002",
        customer_name: "Maria Garcia",
        address: "Fuente de la Cibeles",
        lat: 19.4194,
        lng: -99.1687,
        sequence_index: 2,
      },
      {
        tracking_number: "TRK-003",
        customer_name: "Carlos Lopez",
        address: "Parque España",
        lat: 19.4158,
        lng: -99.1729,
        sequence_index: 3,
      },
      {
        tracking_number: "TRK-004",
        customer_name: "Ana Torres",
        address: "Castillo de Chapultepec",
        lat: 19.4204,
        lng: -99.1818,
        sequence_index: 4,
      },
    ];

    for (const order of orders) {
      await connection.execute(
        `INSERT INTO orders (tracking_number, customer_name, address, lat, lng, status, driver_id, sequence_index, qr_code_data) 
         VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?)`,
        [
          order.tracking_number,
          order.customer_name,
          order.address,
          order.lat,
          order.lng,
          driverId,
          order.sequence_index,
          order.tracking_number,
        ],
      );
    }

    console.log("Seeded 4 orders.");

    await connection.end();
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      console.log(
        "Data likely already exists (Duplicate Entry). Skipping seed.",
      );
    } else {
      console.error("Error seeding database:", error);
    }
  }
}

seedDatabase();
