import "dotenv/config";
import express from "express";

import cors from "cors";
import pool, { connectDatabase } from "./src/config/db.js";
import { uploadsDir } from "./src/middleware/upload.middleware.js";
import routes from "./src/routes/index.js";

const app = express();

connectDatabase();

const corsOptions = {
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json({ limit: "10mb" }));
app.use("/uploads", express.static(uploadsDir));

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.use("/api", routes);


const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

const gracefulShutdown = async () => {
  console.log('Shutting down server and releasing database connections...');
  await pool.end();
  server.close(() => {
    process.exit(0);
  });
};

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);
