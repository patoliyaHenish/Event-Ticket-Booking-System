import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  uri: process.env.DATABASE_URL,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

export const connectDatabase = async () => {
  try {
    const connection = await pool.getConnection();
    const [columns] = await connection.execute(
      "SELECT COUNT(*) AS count FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'events' AND COLUMN_NAME = 'image_url'"
    );

    if (Number(columns[0]?.count ?? 0) === 0) {
      await connection.execute(
        'ALTER TABLE events ADD COLUMN image_url VARCHAR(255) NULL'
      );
    }

    console.log("Database connected successfully via mysql2");
    connection.release();
  } catch (error) {
    console.error("Database connection failed:", error);
  }
};

export default pool;
