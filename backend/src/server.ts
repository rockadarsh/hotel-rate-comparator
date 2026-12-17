
import express from "express";
import cors from "cors";
import supplierRoutes, {
  getSupplierHotels,
} from "./suppliers/supplierRoutes";

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());

// Health check
app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "Hotel Rate Comparator Backend is running!",
  });
});

// Supplier APIs
app.use(supplierRoutes);

// Hotel comparison API
app.post("/compare-hotels", async (req, res) => {
  try {
    console.log("Received hotel comparison request");

    const scenarioA = String(req.query.scenarioA || "normal");
    const scenarioB = String(req.query.scenarioB || "normal");

    const delayMsA = Number(req.query.delayMsA) || 0;
    const delayMsB = Number(req.query.delayMsB) || 0;

    // Fetch both suppliers independently
    const [supplierAResult, supplierBResult] =
      await Promise.allSettled([
        getSupplierHotels("A", scenarioA, delayMsA),
        getSupplierHotels("B", scenarioB, delayMsB),
      ]);

    const supplierAHotels =
      supplierAResult.status === "fulfilled"
        ? supplierAResult.value
        : [];

    const supplierBHotels =
      supplierBResult.status === "fulfilled"
        ? supplierBResult.value
        : [];

    // Both suppliers failed
    if (
      supplierAResult.status === "rejected" &&
      supplierBResult.status === "rejected"
    ) {
      return res.status(500).json({
        success: false,
        message: "Both suppliers failed. Hotel comparison unavailable.",
      });
    }

    // Combine hotel IDs
    const hotelIds = new Set([
      ...supplierAHotels.map((hotel) => hotel.hotelId),
      ...supplierBHotels.map((hotel) => hotel.hotelId),
    ]);

    // Compare prices
    const result = Array.from(hotelIds).map((hotelId) => {
      const hotelA = supplierAHotels.find(
        (hotel) => hotel.hotelId === hotelId
      );

      const hotelB = supplierBHotels.find(
        (hotel) => hotel.hotelId === hotelId
      );

      const priceA = hotelA?.price ?? null;
      const priceB = hotelB?.price ?? null;

      let cheapestPrice: number | null = null;
      let cheapestSupplier = "Unavailable";

      if (priceA !== null && priceB !== null) {
        if (priceA <= priceB) {
          cheapestPrice = priceA;
          cheapestSupplier = "Supplier A";
        } else {
          cheapestPrice = priceB;
          cheapestSupplier = "Supplier B";
        }
      } else if (priceA !== null) {
        cheapestPrice = priceA;
        cheapestSupplier = "Supplier A";
      } else if (priceB !== null) {
        cheapestPrice = priceB;
        cheapestSupplier = "Supplier B";
      }

      return {
        hotelId,
        name: hotelA?.name ?? hotelB?.name ?? "Unknown Hotel",
        supplierAPrice: priceA,
        supplierBPrice: priceB,
        cheapestPrice,
        cheapestSupplier,
      };
    });

    return res.json({
      success: true,
      message: "Hotel comparison completed successfully",
      data: result,
    });
  } catch (error) {
    console.error("Hotel comparison failed:", error);

    return res.status(500).json({
      success: false,
      message: "Hotel comparison failed",
    });
  }
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Backend server running on port ${PORT}`);
});
