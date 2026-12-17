
import { useState } from 'react'
import './App.css'

interface Hotel {
  hotelId: string
  name: string
  supplierAPrice: number | null
  supplierBPrice: number | null
  cheapestPrice: number | null
  cheapestSupplier: string
}

interface ApiResponse {
  success: boolean
  message: string
  data?: Hotel[]
}

function App() {
  const [hotels, setHotels] = useState<Hotel[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [sortOrder, setSortOrder] = useState('low-to-high')

  const compareHotels = async () => {
    setLoading(true)
    setError('')
    setHotels([])

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000'

      const response = await fetch(
        `${apiUrl}/compare-hotels`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      )

      const result: ApiResponse | null = await response
        .json()
        .catch(() => null)

      if (!response.ok) {
        throw new Error(
          result?.message || `Server error: ${response.status}`
        )
      }

      if (!result?.success) {
        throw new Error(
          result?.message || 'Hotel comparison failed'
        )
      }

      setHotels(result.data ?? [])

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (price: number | null) => {
    if (price === null) return 'Unavailable'

    return `₹${price.toLocaleString('en-IN')}`
  }

  // Sort hotels according to cheapest price
  const sortedHotels = [...hotels].sort((a, b) => {
    if (a.cheapestPrice === null) return 1
    if (b.cheapestPrice === null) return -1

    if (sortOrder === 'low-to-high') {
      return a.cheapestPrice - b.cheapestPrice
    }

    return b.cheapestPrice - a.cheapestPrice
  })

  return (
    <div className="app">
      <header className="header">
        <h1>HotelRate Comparator</h1>
        <p>Compare hotel prices and find the best available deal.</p>
      </header>

      <main className="container">
        <section className="welcome-section">
          <h2>Find the Best Hotel Price</h2>
          <p>
            Compare prices from multiple suppliers in one place.
          </p>

          <button
            className="compare-btn"
            onClick={compareHotels}
            disabled={loading}
          >
            {loading ? 'Comparing Prices...' : 'Compare Hotels'}
          </button>
        </section>

        {loading && (
          <div className="loading">
            <div className="spinner"></div>
            <p>Comparing hotel prices. Please wait...</p>
          </div>
        )}

        {error && (
          <div className="error-message">
            <strong>Comparison Failed</strong>
            <p>{error}</p>
          </div>
        )}

        {hotels.length > 0 && (
          <section className="results-section">
            <h2>Hotel Price Comparison</h2>

            <div className="sort-container">
              <label htmlFor="sortOrder">Sort by price:</label>

              <select
                id="sortOrder"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              >
                <option value="low-to-high">
                  Lowest to Highest
                </option>

                <option value="high-to-low">
                  Highest to Lowest
                </option>
              </select>
            </div>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Hotel</th>
                    <th>Supplier A</th>
                    <th>Supplier B</th>
                    <th>Cheapest Price</th>
                    <th>Best Supplier</th>
                  </tr>
                </thead>

                <tbody>
                  {sortedHotels.map((hotel) => (
                    <tr key={hotel.hotelId}>
                      <td className="hotel-name">
                        {hotel.name}
                      </td>

                      <td
                        className={
                          hotel.cheapestSupplier === 'Supplier A'
                            ? 'best-price'
                            : ''
                        }
                      >
                        {formatPrice(hotel.supplierAPrice)}
                      </td>

                      <td
                        className={
                          hotel.cheapestSupplier === 'Supplier B'
                            ? 'best-price'
                            : ''
                        }
                      >
                        {formatPrice(hotel.supplierBPrice)}
                      </td>

                      <td className="cheapest-price">
                        {formatPrice(hotel.cheapestPrice)}
                      </td>

                      <td>
                        <span className="supplier-badge">
                          {hotel.cheapestSupplier}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {!loading && !error && hotels.length === 0 && (
          <p className="empty-message">
            Click "Compare Hotels" to see hotel prices.
          </p>
        )}
      </main>
    </div>
  )
}

export default App
