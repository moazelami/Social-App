import { createApp } from "./app.js";
import http from "node:http";
import mongoose from "mongoose";
import "dotenv/config";
import { initSocket } from "./lib/socket-io/socket.js";
import { connectDB } from "./lib/db/connction.js";

const app = createApp();
const server = http.createServer(app);

async function startServer() {
  try {
    await connectDB();

    server.listen(3000, () =>
        console.log("Server is running on port 3000...")
    );

    initSocket(server);
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

async function shutdown() {
  await mongoose.disconnect();
  server.close();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

startServer();