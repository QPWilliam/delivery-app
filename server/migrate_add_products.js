const db = require("./db");

async function migrate() {
  try {
    const [result] = await db.query(
      "ALTER TABLE orders ADD COLUMN products TEXT",
    );
    console.log("Migration successful: Added products column to orders table.");
  } catch (error) {
    if (error.code === "ER_DUP_FIELDNAME") {
      console.log("Products column already exists.");
    } else {
      console.error("Migration failed:", error);
    }
  }
  process.exit();
}

migrate();
