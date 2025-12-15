import express from "express";
import cors from "cors";
import { createServer } from "http"; // Node's HTTP server
import { Server } from "socket.io";
import { randomUUID } from "crypto"; // to generate unique room IDs

const app = express();

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST"],
  })
);
app.use(express.json());
const httpServer = createServer(app);

// const nicknames = new Map<string, string>();
const userRooms = new Map<string, string>();

const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  // console.log("a user connected with socket id:", socket.id);

  socket.on("disconnect", () => {
    console.log("user disconnected");
  });

  socket.on("setNickName", (nickname) => {
    socket.data.nickname = nickname;
    // nicknames.set(socket.id, nickname);
    console.log(`User ${socket.id} set nickname to ${nickname}`);
  });

  socket.on("joinRoom", () => {
    const roomId = randomUUID();

    socket.join(roomId);

    userRooms.set(socket.id, roomId);

    socket.emit("joinedRoom", roomId);

    socket.emit(
      "message",
      `Hello ${socket.data.nickname}, please wait until the admin joins`
    );
  });

  socket.on("joinUserRoom", (roomID) => {
    socket.join(roomID);

    io.to(roomID).emit(
      "message",
      `Admin has joined the room ${roomID}. You can now chat!`
    );

    console.log(`Admin joined room ${roomID}`);
  });

  socket.on("messageRoom", (msg) => {
    const roomID =
      userRooms.get(socket.id) ||
      Array.from(socket.rooms).find((r) => r !== socket.id);
    if (!roomID) return;

    const nickname = socket.data.nickname || "Anonymous";
    io.to(roomID).emit("message", `${nickname}: ${msg}`);
  });

  // socket.on("joinRoom", (roomName) => {
  //   socket.join(roomName);

  //   console.log(`${socket.data.nickname} joined room ${roomName}`);

  //   socket.emit(
  //     "message",
  //     `Hello ${socket.data.nickname} wait till admin joins`
  //   );
  // });

  // socket.on("messageRoom", ({ roomName, msg }) => {
  //   const nickname = socket.data.nickname || "Anonymous";
  //   console.log("message sent to room: ", roomName, " msg: ", msg);
  //   io.to(roomName).emit("message", `${nickname}: ${msg}`);
  // });

  // socket.on("message", (msg) => {
  //   const nickname = socket.data.nickname || "Anonymous";

  //   console.log("message received:", msg);
  //   socket.broadcast.emit("message", `message from ${nickname}: ${msg}`);
  // });
});

// Start the server
httpServer.listen(3000, () => {
  console.log("Server started on port 3000");
});
