
import { Router } from "express";
import type { Request, Response } from "express";

const router = Router();

export interface Hotel {
  hotelId: string;
  name: string;
  price: number;
}

// Supplier A hotel data
const supplierAHotels: Hotel[] = [
  { hotelId: "H101", name: "Taj Hotel", price: 4500 },
  { hotelId: "H102", name: "Radisson Blu", price: 6000 },
  { hotelId: "H103", name: "Hotel Grand", price: 3500 },
];

// Supplier B hotel data
const supplierBHotels: Hotel[] = [
  { hotelId: "H101", name: "Taj Hotel", price: 4200 },
  { hotelId: "H102", name: "Radisson Blu", price: 6500 },
  { hotelId: "H103", name: "Hotel Grand", price: 3800 },
];

const wait = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

// Reusable supplier function
export async function getSupplierHotels(
  supplier: "A" | "B",
  scenario = "normal",
  delayMs = 0
): Promise<Hotel[]> {
  if (scenario === "error") {
    throw new Error(`Supplier ${supplier} server error`);
  }

  if (scenario === "empty") {
    return [];
  }

  if (scenario === "timeout") {
    await wait(7000);
  } else if (delayMs > 0) {
    await wait(Math.min(Math.max(delayMs, 0), 10000));
  }

  return supplier === "A" ? supplierAHotels : supplierBHotels;
}

// Supplier API handler
async function handleSupplierRequest(
  req: Request,
  res: Response,
  supplier: "A" | "B"
) {
  try {
    const scenario = String(req.query.scenario || "normal");
    const delayMs = Number(req.query.delayMs) || 0;

    const hotels = await getSupplierHotels(
      supplier,
      scenario,
      delayMs
    );

    return res.json(hotels);
  } catch (error) {
    return res.status(500).json({
      error:
        error instanceof Error
          ? error.message
          : `Supplier ${supplier} failed unexpectedly`,
    });
  }
}

// Supplier A API
router.get("/supplierA/hotels", (req, res) =>
  handleSupplierRequest(req, res, "A")
);

// Supplier B API
router.get("/supplierB/hotels", (req, res) =>
  handleSupplierRequest(req, res, "B")
);

export default router;
