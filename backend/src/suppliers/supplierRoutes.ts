
import { Router } from "express";
import type { Request, Response } from "express";
const router = Router();

interface Hotel {
  hotelId: string;
  name: string;
  price: number;
}

// Sample hotel data from Supplier A
const supplierAHotels: Hotel[] = [
  { hotelId: "H101", name: "Taj Hotel", price: 4500 },
  { hotelId: "H102", name: "Radisson Blu", price: 6000 },
  { hotelId: "H103", name: "Hotel Grand", price: 3500 },
];

// Sample hotel data from Supplier B
const supplierBHotels: Hotel[] = [
  { hotelId: "H101", name: "Taj Hotel", price: 4200 },
  { hotelId: "H102", name: "Radisson Blu", price: 6500 },
  { hotelId: "H103", name: "Hotel Grand", price: 3800 },
];

const wait = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

async function handleSupplierRequest(
  req: Request,
  res: Response,
  supplierName: string,
  hotels: Hotel[]
) {
  try {
    const scenario = String(req.query.scenario || "normal");

    // Simulate different supplier behaviors
    if (scenario === "error") {
      return res.status(500).json({
        error: `${supplierName} server error`,
      });
    }

    if (scenario === "empty") {
      return res.json([]);
    }

    if (scenario === "timeout") {
      await wait(7000);
    } else {
      const delayMs = Math.min(
        Math.max(Number(req.query.delayMs) || 0, 0),
        10000
      );

      if (delayMs > 0) {
        await wait(delayMs);
      }
    }

    return res.json(hotels);
  } catch {
    return res.status(500).json({
      error: `${supplierName} failed unexpectedly`,
    });
  }
}

// Supplier A API
router.get("/supplierA/hotels", (req, res) => {
  return handleSupplierRequest(
    req,
    res,
    "Supplier A",
    supplierAHotels
  );
});

// Supplier B API
router.get("/supplierB/hotels", (req, res) => {
  return handleSupplierRequest(
    req,
    res,
    "Supplier B",
    supplierBHotels
  );
});

export default router;
