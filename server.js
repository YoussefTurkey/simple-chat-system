import e from "express";
import http from "http";
import { Server } from "socket.io";

const app = e();
const server = http.createServer(app);
const io = new Server(server);
const port = 7000;

app.use(e.static("public"));

// socketId -> Nickname
const users = {};

io.on("connection", (socket) => {
  console.log("Socket is running on Id: ", socket.id);

  // Room Join
  socket.on("join", (nickName) => {
    // Nickname for one user
    users[socket.id] = nickName;
    // Tell everyone this users is online
    socket.broadcast.emit("user:connect", nickName);
    // Set All users that are online
    io.emit("users:list", Object.values(users));
  });

  // Send Messages
  socket.on("chat:message", (msg) => {
    // Send Message to all users unless me
    socket.broadcast.emit("chat:message", {
      user: users[socket.id],
      message: msg,
    });
  });

  // Showing Typing Indcators
  socket.on("typing", () => {
    socket.broadcast.emit("typing", users[socket.id]);
  });

  // Stop Typing Indcators
  socket.on("stopTyping", () => {
    socket.broadcast.emit("stopTyping");
  });

  // Send Private Message
  socket.on("private:message", ({ to, message }) => {
    const targetSocketId = Object.keys(users).find((key) => users[key] === to);
    if (targetSocketId) {
      io.to(targetSocketId).emit("private:message", {
        from: users[socket.id],
        message,
      });
    }
  });

  // Disconnetion
  socket.on("disconnect", () => {
    console.log("Socket is disconnectd");
    const nickName = users[socket.id];
    delete users[socket.id];
    socket.broadcast.emit("user:disconnect", nickName);
    io.emit("users:list", Object.values(users));
  });
});

server.listen(port, () => console.log(`Server is running on ${port} port`));
