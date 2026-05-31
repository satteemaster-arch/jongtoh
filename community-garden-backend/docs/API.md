# Community Garden API Documentation

## Base URL
```
http://localhost:3001/api
```

## Response Format (Standard)
All responses are JSON:
```json
{
  "success": true,
  "data": { /* ... */ }
}
```

Error responses:
```json
{
  "success": false,
  "message": "Human-readable error"
}
```

---

## 🔐 Authentication Endpoints (Public)

### `POST /auth/register`
Register a new user (farmer or buyer)

**Request:**
```json
{
  "name": "Alice Greens",
  "email": "alice@garden.local",
  "password": "securePassword123",
  "user_type": "farmer",
  "location": "Community Garden Plot A",
  "phone": "555-0001"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Alice Greens",
    "email": "alice@garden.local",
    "user_type": "farmer"
  }
}
```

**Errors:**
- `400` — Missing required fields
- `409` — Email already registered

---

### `POST /auth/login`
Authenticate and receive JWT token

**Request:**
```json
{
  "email": "alice@garden.local",
  "password": "securePassword123"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": 1,
      "name": "Alice Greens",
      "email": "alice@garden.local",
      "user_type": "farmer"
    }
  }
}
```

**Header:** Include token in all protected requests
```
Authorization: Bearer <token>
```

---

## 🥬 Products Endpoints

### `GET /products`
Get available products (auto-excludes expired items)

**Query Parameters:**
- `category` — Filter by category (vegetables, fruits, herbs, honey, eggs, dairy, other)
- `location` — Filter by seller location (optional)
- `maxPrice` — Filter by max price (optional)

**Example:**
```
GET /products?category=vegetables&maxPrice=5
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Organic Tomatoes",
      "seller_id": 1,
      "seller_name": "Alice Greens",
      "category": "vegetables",
      "quantity": 15,
      "price_per_unit": 3.50,
      "unit": "kg",
      "best_before_date": "2026-06-05",
      "description": "Fresh heirloom tomatoes...",
      "days_until_expiry": 5
    }
  ]
}
```

**Logic:**
- Only shows products where `best_before_date > TODAY`
- Only shows products where `is_active = 1`

---

### `GET /products/:id`
Get product details

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Organic Tomatoes",
    "seller_id": 1,
    "seller_name": "Alice Greens",
    "seller_phone": "555-0001",
    "category": "vegetables",
    "quantity": 15,
    "price_per_unit": 3.50,
    "unit": "kg",
    "best_before_date": "2026-06-05",
    "description": "Fresh heirloom tomatoes, picked fresh daily",
    "days_until_expiry": 5,
    "is_active": 1
  }
}
```

---

### `POST /products` (Protected - Farmers Only)
Create a product listing

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "name": "Organic Tomatoes",
  "description": "Fresh heirloom tomatoes...",
  "category": "vegetables",
  "quantity": 15,
  "price_per_unit": 3.50,
  "unit": "kg",
  "best_before_date": "2026-06-05",
  "image_url": "https://example.com/tomato.jpg"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "id": 1,
    "seller_id": 1,
    "name": "Organic Tomatoes",
    /* ... */
  }
}
```

**Errors:**
- `400` — Missing required fields, invalid date
- `401` — Not authenticated
- `403` — Only farmers can create products

---

### `DELETE /products/:id` (Protected - Farmers Only)
Deactivate a product

**Response:** `200 OK`
```json
{
  "success": true,
  "data": { "id": 1, "is_active": 0 }
}
```

**Errors:**
- `404` — Product not found
- `403` — Can only delete own products

---

## 📅 Pickup Windows Endpoints

### `GET /pickup-windows`
Get available pickup slots

**Query Parameters:**
- `location` — Filter by location (required)
- `day_of_week` — Filter by day (optional)

**Example:**
```
GET /pickup-windows?location=Community%20Garden%20Plot%20A
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "location": "Community Garden Plot A",
      "day_of_week": "Saturday",
      "start_time": "10:00",
      "end_time": "12:00",
      "max_capacity": 20,
      "current_bookings": 3,
      "available_slots": 17,
      "description": "Main pickup point, covered area"
    }
  ]
}
```

---

## 🛒 Bookings Endpoints

### `POST /bookings` (Protected)
Create a booking/order

**Headers:**
```
Authorization: Bearer <token>
```

**Request:**
```json
{
  "product_id": 1,
  "pickup_window_id": 1,
  "quantity": 2
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "id": 1,
    "buyer_id": 3,
    "product_id": 1,
    "product_name": "Organic Tomatoes",
    "pickup_window_id": 1,
    "pickup_location": "Community Garden Plot A",
    "pickup_day": "Saturday",
    "pickup_time": "10:00 - 12:00",
    "quantity": 2,
    "price_per_unit": 3.50,
    "total_price": 7.00,
    "status": "pending",
    "created_at": "2026-05-31T10:30:00Z"
  }
}
```

**Validation:**
- ✓ Product not expired
- ✓ Quantity in stock
- ✓ Pickup window has capacity
- ✓ User is authenticated

**Errors:**
- `404` — Product or pickup window not found
- `409` — Product expired, out of stock, or window full
- `400` — Invalid quantity

---

### `GET /bookings/my` (Protected)
Get current user's bookings

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "product_id": 1,
      "product_name": "Organic Tomatoes",
      "seller_name": "Alice Greens",
      "quantity": 2,
      "total_price": 7.00,
      "status": "pending",
      "pickup_location": "Community Garden Plot A",
      "pickup_day": "Saturday",
      "pickup_time": "10:00 - 12:00",
      "created_at": "2026-05-31T10:30:00Z",
      "confirmed_at": null
    }
  ]
}
```

---

### `PATCH /bookings/:id/confirm` (Protected - Farmer Only)
Farmer confirms a booking

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": 1,
    "status": "confirmed",
    "confirmed_at": "2026-05-31T10:35:00Z"
  }
}
```

**Errors:**
- `404` — Booking not found
- `403` — Only seller can confirm
- `409` — Already confirmed or cancelled

---

### `PATCH /bookings/:id/cancel` (Protected)
Cancel a booking

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": 1,
    "status": "cancelled"
  }
}
```

**Errors:**
- `404` — Booking not found
- `403` — Can only cancel own bookings
- `409` — Already picked up or completed

---

## ✅ Health Check

### `GET /health`
Check server status

**Response:** `200 OK`
```json
{
  "success": true,
  "data": { "status": "ok" }
}
```

---

## Authentication Token

JWT tokens expire in **24 hours**.

Decode token to see payload:
```json
{
  "userId": 1,
  "email": "alice@garden.local",
  "iat": 1717163400,
  "exp": 1717249800
}
```

---

## Status Codes

| Code | Meaning |
|---|---|
| `200` | Success (GET, PATCH) |
| `201` | Resource created (POST) |
| `400` | Bad request (validation error) |
| `401` | Unauthorized (missing/invalid token) |
| `403` | Forbidden (not allowed) |
| `404` | Resource not found |
| `409` | Conflict (business logic error) |
| `500` | Server error |

---

## Rate Limiting

None implemented yet. Production should add:
- 100 requests/minute per IP
- 1000 requests/hour per user (authenticated)
