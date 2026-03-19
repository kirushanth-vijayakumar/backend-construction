const express = require("express");
const cors = require("cors");
const http = require("http"); // ✅ Add this
require("dotenv").config();
const { initSocket } = require("./socket");
const db = require("./models");
const cookieParser = require("cookie-parser");
const app = express();
const server = http.createServer(app);

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());
app.use("/uploads", express.static("uploads"));

// Routes
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/notification", require ("./routes/notification.routes"))
app.use("/api/service-request", require ("./routes/requests.routes"))
app.use("/api/tradesman", require ("./routes/tradesman.routes"))
app.use("/api/booking", require ("./routes/booking.routes"))
app.use("/api/product", require ("./routes/product.routes"))
app.use("/api/category", require ("./routes/category.routes"))
app.use("/api/message", require ("./routes/gestMessage.routes"))
app.use("/api/order", require ("./routes/order.routes"))
app.use("/api/admin", require ("./routes/admin.routes"))
app.use("/api/user", require ("./routes/user.routes"))
app.use("/api/tools", require ("./routes/tool.routes"))

// DB connection

db.sequelize
  .authenticate()
  .then(() => console.log("Database connected"))
  .catch((err) => console.error("DB error:", err));

// Socket.io init
initSocket(server);

app.get("/", (req, res) => {
  res.send("BuildConnect API Running...");
});

const PORT = process.env.PORT || 5000;

// ✅ Use server.listen instead of app.listen for Socket.io to work
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
