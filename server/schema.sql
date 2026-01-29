CREATE DATABASE IF NOT EXISTS delivery_app_v2;
USE delivery_app_v2;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'driver') NOT NULL DEFAULT 'driver',
  work_lat DECIMAL(10, 8),
  work_lng DECIMAL(11, 8),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tracking_number VARCHAR(50) UNIQUE NOT NULL,
  customer_name VARCHAR(255) NOT NULL,
  address VARCHAR(255) NOT NULL,
  lat DECIMAL(10, 8) NOT NULL,
  lng DECIMAL(11, 8) NOT NULL,
  status ENUM('pending', 'in_transit', 'delivered', 'failed') DEFAULT 'pending',
  driver_id INT,
  sequence_index INT, -- Order in the route (1, 2, 3...)
  delivery_proof TEXT, -- Path to image or signature?
  qr_code_data TEXT, -- Expected content of QR
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (driver_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS route_estimates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  estimated_arrival_time DATETIME,
  traffic_model_duration INT, -- in seconds
  google_response_json JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id)
);
