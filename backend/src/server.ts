
import express from "express";
import cors from "cors";
import supplierRoutes from "./suppliers/supplierRoutes";
import { getTemporalClient } from "./temporalClient";
import { hotelComparisonWorkflow } from "./workflows/hotelWorkflow";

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

// Existing supplier APIs (preserved)
app.use(supplierRoutes);

// Temporal hotel comparison API
app.post("/compare-hotels", async (_req, res) => {
  try {
    console.log("1. Received comparison request");

    const client = await getTemporalClient();

    console.log("2. Temporal client connected");

    const result = await client.workflow.execute(
      hotelComparisonWorkflow,
      {
        taskQueue: "hotel-comparison",
        workflowId: `hotel-comparison-${Date.now()}`,
      }
    );

    console.log("3. Workflow completed successfully");

    return res.json({
      success: true,
      message: "Hotel comparison completed successfully",
      data: result,
    });
  } catch (error) {
    console.error("4. Hotel comparison failed:", error);

    return res.status(500).json({
      success: false,
      message: "Hotel comparison failed",
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Backend server running at http://localhost:${PORT}`);
});
