
interface Hotel {
  hotelId: string;
  name: string;
  price: number;
}

// Supplier A activity - normal
export async function fetchSupplierAHotels(): Promise<Hotel[]> {
  const response = await fetch(
    "http://localhost:5000/supplierA/hotels"
  );

  if (!response.ok) {
    throw new Error("Supplier A request failed");
  }

  return response.json() as Promise<Hotel[]>;
}

// Supplier B activity - normal
export async function fetchSupplierBHotels(): Promise<Hotel[]> {
  const response = await fetch(
    "http://localhost:5000/supplierB/hotels"
  );

  if (!response.ok) {
    throw new Error("Supplier B request failed");
  }

  return response.json() as Promise<Hotel[]>;
}
