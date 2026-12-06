import { proxyActivities } from "@temporalio/workflow";

interface Hotel {
  hotelId: string;
  name: string;
  price: number;
}

interface HotelComparison {
  hotelId: string;
  name: string;
  supplierAPrice: number | null;
  supplierBPrice: number | null;
  cheapestPrice: number | null;
  cheapestSupplier: string;
}

const activities = proxyActivities<{
  fetchSupplierAHotels(): Promise<Hotel[]>;
  fetchSupplierBHotels(): Promise<Hotel[]>;
}>({
  startToCloseTimeout: "30 seconds",
  retry: {
    initialInterval: "1 second",
    maximumAttempts: 3,
  },
});

export async function hotelComparisonWorkflow(): Promise<HotelComparison[]> {
  // Fetch both suppliers independently
  const [supplierAResult, supplierBResult] = await Promise.allSettled([
    activities.fetchSupplierAHotels(),
    activities.fetchSupplierBHotels(),
  ]);

  // Check whether both suppliers failed
  if (
    supplierAResult.status === "rejected" &&
    supplierBResult.status === "rejected"
  ) {
    throw new Error("Both suppliers failed. Hotel comparison unavailable.");
  }

  // Use whichever supplier returned successfully
  const supplierAHotels =
    supplierAResult.status === "fulfilled" ? supplierAResult.value : [];

  const supplierBHotels =
    supplierBResult.status === "fulfilled" ? supplierBResult.value : [];

  // Combine hotel IDs from both suppliers
  const hotelIds = new Set([
    ...supplierAHotels.map((hotel) => hotel.hotelId),
    ...supplierBHotels.map((hotel) => hotel.hotelId),
  ]);

  // Compare available prices
  return Array.from(hotelIds).map((hotelId) => {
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
}