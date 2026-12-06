# Hotel Rate Comparator

A full-stack web application that compares hotel prices from multiple suppliers and identifies the cheapest available deal for each hotel.

The application uses **React, TypeScript, Node.js, Express, and Temporal** to coordinate independent supplier requests and display hotel price comparisons through a responsive user interface.

## Features

- Compare hotel prices from multiple suppliers.
- Display individual supplier prices.
- Identify the cheapest available price for each hotel.
- Highlight the cheapest supplier.
- Handle an individual supplier's unavailability while retaining available results.
- Sort hotels by price:
  - Lowest to Highest
  - Highest to Lowest
- Display loading indicators during comparison.
- Display error messages when comparison requests fail.
- Responsive interface for desktop and mobile devices.
- Temporal workflow orchestration for supplier activities.
- Activity retries for handling temporary supplier failures.

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend user interface |
| TypeScript | Type-safe development |
| Vite | Frontend development server |
| Node.js | Backend runtime |
| Express.js | REST API development |
| Temporal | Workflow orchestration |
| Docker | Running the Temporal development environment |
| CSS | Styling and responsive design |

## Project Architecture

The application consists of three main components:

1. **Frontend:** React application where users initiate comparisons and view results.
2. **Backend:** Express server that exposes REST APIs and communicates with Temporal.
3. **Temporal Worker:** Executes the hotel comparison workflow and supplier activities.

### Workflow

1. User clicks the Compare Hotels button.
2. React sends a POST request to the backend.
3. Express starts the Temporal hotel comparison workflow.
4. Temporal executes Supplier A and Supplier B activities independently.
5. Supplier activities fetch hotel data.
6. The workflow combines the available supplier results.
7. The backend returns the comparison results.
8. React displays the results and highlights the cheapest available price.

## Sample Hotel Data

The project uses sample supplier data for demonstration.

| Hotel | Supplier A | Supplier B | Cheapest Price |
|---|---:|---:|---:|
| Taj Hotel | ₹4,500 | ₹4,200 | ₹4,200 |
| Radisson Blu | ₹6,000 | ₹6,500 | ₹6,000 |
| Hotel Grand | ₹3,500 | ₹3,800 | ₹3,500 |

## Project Structure

```text
hotel-rate-comparator/
│
├── backend/
│   ├── src/
│   │   ├── activities/
│   │   ├── suppliers/
│   │   ├── workflows/
│   │   ├── temporalClient.ts
│   │   ├── server.ts
│   │   └── worker.ts
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.tsx
│   └── package.json
│
└── README.md
```

## Installation and Setup

### Prerequisites

Install the following:

- Node.js and npm
- Docker
- Git
- VS Code (recommended)

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd hotel-rate-comparator
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Install frontend dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### 4. Start Temporal

Start your Temporal development environment using your configured Docker setup.

The application expects:

- Temporal gRPC: `localhost:7233`
- Temporal Dashboard: `http://localhost:8233`

### 5. Start the backend server

From the backend directory:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### 6. Start the Temporal Worker

Open another terminal:

```bash
cd backend
npx tsx src/worker.ts
```

The Worker listens on the `hotel-comparison` task queue.

### 7. Start the frontend

Open another terminal:

```bash
cd frontend
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## API Endpoints

### Backend health check

```http
GET /
```

Checks whether the backend server is running.

### Supplier A

```http
GET /supplierA/hotels
```

Fetches hotel data from Supplier A.

### Supplier B

```http
GET /supplierB/hotels
```

Fetches hotel data from Supplier B.

### Compare hotels

```http
POST /compare-hotels
```

Starts the Temporal workflow and returns the hotel comparison results.

Example successful response:

```json
{
  "success": true,
  "message": "Hotel comparison completed successfully",
  "data": [
    {
      "hotelId": "H101",
      "name": "Taj Hotel",
      "supplierAPrice": 4500,
      "supplierBPrice": 4200,
      "cheapestPrice": 4200,
      "cheapestSupplier": "Supplier B"
    }
  ]
}
```

## Failure Handling

The supplier APIs support test scenarios:

- `normal` – returns normal sample data.
- `error` – simulates supplier failure.
- `empty` – returns an empty result.
- `timeout` – simulates a timeout.
- `delayMs` – simulates a delayed response.

Example:

```http
GET /supplierB/hotels?scenario=error
```

The Temporal workflow uses independent supplier activities and retries failed activities. If one supplier fails, the workflow can return results from the available supplier. If both suppliers fail, the workflow reports a comparison failure.

**Note:** Both-supplier failure handling should be verified end-to-end before treating this scenario as fully tested.

## Future Improvements

- Integrate real hotel supplier APIs.
- Add hotel search by destination and travel dates.
- Add hotel ratings and amenities.
- Improve comparison filters.
- Add persistent storage for comparison history.
- Deploy the application to a cloud platform.
- Add automated unit and integration tests.

## Author

**Adarsh Ranjan**

Computer Science and Engineering

NIT Silchar

---

*This project was developed to demonstrate full-stack application development, REST API integration, and distributed workflow orchestration using Temporal.*