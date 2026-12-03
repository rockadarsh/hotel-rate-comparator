
import express from "express";
import cors from "cors";
import supplierRoutes from "./suppliers/supplierRoutes";

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Backend health check
app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "Hotel Rate Comparator Backend is running!",
  });
});

// Register supplier APIs
app.use(supplierRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`Backend server running at http://localhost:${PORT}`);
});
