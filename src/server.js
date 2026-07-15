require("dotenv").config();
const app = require("./app");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const logger = require("./utils/logger");

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

const io = new Server(server, { cors: { origin: "*" } });
io.on("connection", (socket) => {
  logger.info(`Socket connected: ${socket.id}`);
  socket.on("join", (userId) => socket.join(`user:${userId}`));
});
app.set("io", io);

async function start() {
  await mongoose.connect(process.env.MONGO_URI);
  logger.info("MongoDB connected");
  server.listen(PORT, () => logger.info(`API on :${PORT}`));
}

if (require.main === module) start().catch((e) => { logger.error(e); process.exit(1); });

module.exports = { server, io };
