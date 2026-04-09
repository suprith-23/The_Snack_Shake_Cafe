const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" },
});

io.on("connection", (socket) => {
  socket.on("order:subscribe", ({ orderId }) => {
    if (!orderId) return;
    socket.join(`order:${orderId}`);
  });
});

app.post("/emit", (req, res) => {
  const token = process.env.REALTIME_EMIT_TOKEN || "";
  const header = req.headers["x-realtime-token"] || "";
  if (token && header !== token) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const { event, room, payload } = req.body || {};
  if (!event || !room) return res.status(400).json({ error: "event and room required" });
  io.to(room).emit(event, payload || {});
  return res.json({ ok: true });
});

const port = Number(process.env.REALTIME_PORT || 4001);
server.listen(port, () => {
  console.log(`Socket.IO server running on :${port}`);
});

