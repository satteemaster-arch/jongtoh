# Entity Relationship Diagram (ERD)
## Community Garden Share Database

```
┌─────────────────┐
│     USERS       │
├─────────────────┤
│ id (PK)         │
│ name            │
│ email (UNIQUE)  │
│ password_hash   │
│ user_type       │◄─────┐ (farmer | buyer)
│ location        │      │
│ phone           │      │
│ created_at      │      │
└─────────────────┘      │
       △                  │
       │                  │
   ┌───┴──┬───────────────┤
   │1     N               │
   │      │               │
┌──┴──────┴──┐      ┌─────┴──────────┐
│  PRODUCTS  │      │   BOOKINGS     │
├───────────┤      ├────────────────┤
│ id (PK)   │      │ id (PK)        │
│ seller_id │─────►│ buyer_id ──────┼────►USERS
│ name      │  1:N │ product_id ───┐
│ category  │      │ pickup_win_id  │
│ quantity  │      │ quantity       │
│ price     │      │ total_price    │
│ best_b_date      │ status         │
│ is_active │      │ created_at     │
│ created_at       │ confirmed_at   │
└───────────┘      │ picked_up_at   │
       △            │ completed_at   │
       │            └────────────────┘
       │ 1:N                │
       │                    │ N:1
       │             ┌──────▼────────┐
       └─────────────┤ BOOKING_      │
                     │ STATUS_LOG    │
                     ├───────────────┤
                     │ id (PK)       │
                     │ booking_id ───┼──►BOOKINGS
                     │ old_status    │
                     │ new_status    │
                     │ changed_by ───┼──►USERS
                     │ changed_at    │
                     └───────────────┘

┌──────────────────────┐
│ PICKUP_WINDOWS       │
├──────────────────────┤
│ id (PK)              │
│ location             │
│ day_of_week          │
│ start_time           │
│ end_time             │
│ max_capacity         │
│ description          │
│ is_active            │
│ created_at           │
└──────────────────────┘
    △ 1:N
    │
    └─────BOOKINGS (pickup_window_id)
```

## Relationships

| Relationship | Parent | Child | Rule |
|---|---|---|---|
| **Seller** | USERS (farmer) | PRODUCTS | One farmer has many products |
| **Buyer** | USERS (buyer) | BOOKINGS | One buyer has many bookings |
| **Product Booking** | PRODUCTS | BOOKINGS | One product has many bookings |
| **Pickup Window** | PICKUP_WINDOWS | BOOKINGS | One time slot has many bookings |
| **Status Audit** | BOOKINGS | BOOKING_STATUS_LOG | One booking has many status changes |
| **Status Changer** | USERS | BOOKING_STATUS_LOG | One user can change many statuses |

## Key Constraints

- **Foreign Keys:** All enabled with `PRAGMA foreign_keys = ON`
- **Unique:** email (no duplicate accounts)
- **Check:** user_type ∈ {farmer, buyer}
- **Check:** category ∈ {vegetables, fruits, herbs, honey, eggs, dairy, other}
- **Check:** status ∈ {pending, confirmed, picked_up, cancelled, completed}
- **Check:** quantity > 0, price > 0

## Indexes

- `products.seller_id` → find farmer's products
- `products.best_before_date` → filter expired items
- `bookings.buyer_id` → find user's orders
- `bookings.product_id` → find orders for product
- `bookings.status` → find pending/confirmed bookings
- `pickup_windows.location` → find slots by location
