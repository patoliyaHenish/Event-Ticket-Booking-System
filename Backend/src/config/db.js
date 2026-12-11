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
    console.log("Database connected successfully via mysql2");
    connection.release();
  } catch (error) {
    console.error("Database connection failed:", error);
  }
};

export default pool;
