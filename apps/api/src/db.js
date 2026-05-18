const { Client } = require("pg");

const client = new Client({
  user: process.env.DB_USER || "postgres",
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_NAME || "postgres",
  password: process.env.DB_PASSWORD || "postgres",
  port: process.env.DB_PORT || 5432,
});

async function initDb() {
  try {
    await client.connect();
    console.log("Connected to PostgreSQL DB");
    // Create users table if not exists
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        is_admin BOOLEAN NOT NULL DEFAULT FALSE,
        identification_number VARCHAR(9) UNIQUE NOT NULL CHECK (identification_number ~ '^[0-9]{9}$'),
        credit_card_number VARCHAR(16) NOT NULL CHECK (credit_card_number ~ '^[0-9]{16}$'),
        credit_card_cvc VARCHAR(3) NOT NULL CHECK (credit_card_cvc ~ '^[0-9]{3}$'),
        credit_card_expiry_date VARCHAR(4) NOT NULL CHECK (credit_card_expiry_date ~ '^(0[1-9]|1[0-2])[0-9]{2}$')
      );
    `);
    // Password audit log table
    await client.query(`
      CREATE TABLE IF NOT EXISTS password_audits (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        username VARCHAR(50) NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    // Migration: add is_admin column if it doesn't exist (for existing DBs)
    await client.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS is_admin BOOLEAN NOT NULL DEFAULT FALSE;
    `);
    // Migration: add credit card and identification_number columns if they don't exist (for existing DBs)
    await client.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS identification_number VARCHAR(9) UNIQUE NOT NULL CHECK (identification_number ~ '^[0-9]{9}$');
      ALTER TABLE users ADD COLUMN IF NOT EXISTS credit_card_number VARCHAR(16) NOT NULL CHECK (credit_card_number ~ '^[0-9]{16}$');
      ALTER TABLE users ADD COLUMN IF NOT EXISTS credit_card_cvc VARCHAR(3) NOT NULL CHECK (credit_card_cvc ~ '^[0-9]{3}$');
      ALTER TABLE users ADD COLUMN IF NOT EXISTS credit_card_expiry_date VARCHAR(4) NOT NULL CHECK (credit_card_expiry_date ~ '^(0[1-9]|1[0-2])[0-9]{2}$');
    `);
    console.log("Users table ready");
  } catch (error) {
    console.error("Failed to initialize database:", error);
  }
}

module.exports = { client, initDb };
