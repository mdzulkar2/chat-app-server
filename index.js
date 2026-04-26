const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const authRoutes = require("./routes/auth.routes");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);

// Online users map
const onlineUsers = new Map();

// Socket.io
io.on("connection", (socket) => {
  console.log("🟢 User connected:", socket.id);

  // User joins
  socket.on("user_join", (userData) => {
    onlineUsers.set(socket.id, userData);
    io.emit("online_users", Array.from(onlineUsers.values()));
    console.log("👤 User joined:", userData.username);
  });

  // Send message
  socket.on("send_message", (message) => {
    io.emit("receive_message", message);
  });

  // Disconnect
  socket.on("disconnect", () => {
    onlineUsers.delete(socket.id);
    io.emit("online_users", Array.from(onlineUsers.values()));
    console.log("🔴 User disconnected:", socket.id);
  });
});

// DB + Server
mongoose
  .connect("mongodb://zulkarnainmd270_db_user:23062009@ac-6x9tpbb-shard-00-00.ogvd3k8.mongodb.net:27017,ac-6x9tpbb-shard-00-01.ogvd3k8.mongodb.net:27017,ac-6x9tpbb-shard-00-02.ogvd3k8.mongodb.net:27017/chatapp?ssl=true&replicaSet=atlas-114gpz-shard-0&authSource=admin")
  .then(() => {
    console.log("✅ MongoDB connected");
    server.listen(5000, () =>
      console.log("🚀 Server running on port 5000")
    );
  })
  .catch((err) => console.error("❌ MongoDB Error:", err.message));