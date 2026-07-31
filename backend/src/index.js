const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const dotenv = require("dotenv");
const apiRoutes = require("./routes/api");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security headers
app.use(helmet());

// Rate limiting — 100 req/min per IP
app.use(rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: "Too many requests. Please try again later." },
}));

// Enable CORS for Next.js frontend & external API clients
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-api-key", "X-API-Key"],
  })
);

// JSON body parser
app.use(express.json({ limit: "10mb" }));

// Mount API routes under /api
app.use("/api", apiRoutes);

// Root Status
app.get("/", (req, res) => {
  res.send({
    name: "HiDevs Agent Builder Express Backend",
    version: "1.0.0",
    status: "online",
    healthCheck: "/api/health",
  });
});

app.listen(PORT, () => {
  console.log(`🚀 HiDevs Express Backend listening on http://localhost:${PORT}`);
});
