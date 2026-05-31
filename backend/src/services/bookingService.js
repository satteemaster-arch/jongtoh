// feat: booking lifecycle — create, list, cancel
const { getDatabase } = require('../db/database');

// Allowed reservation slots; validated server-side so clients cannot invent arbitrary times
const VALID_TIME_SLOTS = [
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00',
];

/**
 * Creates a new booking and records the initial status in booking_status_log.
 * Both inserts are wrapped in a transaction so the log never drifts out of sync.
 *
 * Checks (in order):
 *  1. time_slot is in the allowed list
 *  2. Table exists and is active
 *  3. party_size does not exceed the table's physical capacity
 *  4. No active booking already occupies that table/date/time combination
 *
 * @param {number} userId
 * @param {number} tableId
 * @param {string} bookingDate - YYYY-MM-DD
 * @param {string} timeSlot    - Must be in VALID_TIME_SLOTS
 * @param {number} partySize
 * @returns {object} The newly created booking row
 * @throws {Error} 400 invalid slot | 404 table not found | 409 capacity/conflict
 */
function createBooking(userId, tableId, bookingDate, timeSlot, partySize) {
  const db = getDatabase();

  if (!VALID_TIME_SLOTS.includes(timeSlot)) {
    const err = new Error(`Invalid time_slot. Allowed values: ${VALID_TIME_SLOTS.join(', ')}`);
    err.statusCode = 400;
    throw err;
  }

  const table = db.prepare('SELECT * FROM tables WHERE id = ? AND is_active = 1').get(tableId);
  if (!table) {
    const err = new Error('Table not found or inactive');
    err.statusCode = 404;
    throw err;
  }

  // Re-validate capacity server-side — never trust client-supplied party_size alone
  if (partySize > table.capacity) {
    const err = new Error(`Party size (${partySize}) exceeds table capacity (${table.capacity})`);
    err.statusCode = 409;
    throw err;
  }

  const conflict = db.prepare(`
    SELECT id FROM bookings
    WHERE  table_id     = ?
      AND  booking_date = ?
      AND  time_slot    = ?
      AND  status IN ('pending', 'confirmed')
  `).get(tableId, bookingDate, timeSlot);

  if (conflict) {
    const err = new Error('Table is already booked for this date and time slot');
    err.statusCode = 409;
    throw err;
  }

  const stmtInsertBooking = db.prepare(`
    INSERT INTO bookings (user_id, table_id, booking_date, time_slot, party_size, status)
    VALUES (?, ?, ?, ?, ?, 'pending')
  `);

  const stmtInsertLog = db.prepare(`
    INSERT INTO booking_status_log (booking_id, old_status, new_status)
    VALUES (?, NULL, 'pending')
  `);

  const bookingId = db.transaction(() => {
    const { lastInsertRowid } = stmtInsertBooking.run(userId, tableId, bookingDate, timeSlot, partySize);
    stmtInsertLog.run(lastInsertRowid);
    return lastInsertRowid;
  })();

  return db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
}

/**
 * Returns all bookings for a given user, joined with table info, newest first.
 * Only returns the requesting user's own records — no cross-user data exposure.
 *
 * @param {number} userId
 * @returns {Array} Booking rows enriched with table_number and capacity
 */
function getBookingsByUser(userId) {
  return getDatabase().prepare(`
    SELECT b.*, t.table_number, t.capacity
    FROM   bookings b
    JOIN   tables   t ON b.table_id = t.id
    WHERE  b.user_id = ?
    ORDER BY b.booking_date DESC, b.time_slot DESC
  `).all(userId);
}

/**
 * Cancels a booking and appends a log entry for the status transition.
 * Enforces ownership — users cannot cancel each other's bookings.
 * Idempotency guard: cancelling an already-cancelled booking returns 409
 * rather than silently succeeding (important for audit trail integrity).
 *
 * @param {number} bookingId
 * @param {number} userId - Must match booking.user_id
 * @returns {object} The updated booking row
 * @throws {Error} 404 not found | 403 forbidden | 409 already cancelled
 */
function cancelBooking(bookingId, userId) {
  const db = getDatabase();

  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);

  if (!booking) {
    const err = new Error('Booking not found');
    err.statusCode = 404;
    throw err;
  }

  if (booking.user_id !== userId) {
    const err = new Error('Forbidden: you do not own this booking');
    err.statusCode = 403;
    throw err;
  }

  if (booking.status === 'cancelled') {
    const err = new Error('Booking is already cancelled');
    err.statusCode = 409;
    throw err;
  }

  const stmtUpdate = db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?");
  const stmtLog    = db.prepare(`
    INSERT INTO booking_status_log (booking_id, old_status, new_status)
    VALUES (?, ?, 'cancelled')
  `);

  db.transaction(() => {
    stmtUpdate.run(bookingId);
    stmtLog.run(bookingId, booking.status);
  })();

  return db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
}

module.exports = { createBooking, getBookingsByUser, cancelBooking, VALID_TIME_SLOTS };
