let io = null;

const initSocket = (server) => {
  io = require("socket.io")(server, {
    cors: { origin: "*" } // change to frontend URL in production
  });

  io.on("connection", (socket) => {
    console.log("A client connected:", socket.id);

    // Optional: admin join room
    socket.on("joinAdminRoom", () => {
      socket.join("adminRoom");
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  return io;
};

const getIo = () => {
  if (!io) throw new Error("Socket.io not initialized!");
  return io;
};

module.exports = { initSocket, getIo };
