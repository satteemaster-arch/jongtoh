// feat: table availability queries
const { getDatabase } = require('../db/database');

/**
 * Returns active tables whose capacity fits the requested party size and
 * that have no pending/confirmed booking that conflicts with the requested
 * date (and optional time slot).
 *
 * Passing time_slot narrows the availability check to that specific slot;
 * omitting it excludes any table booked at all on that day — useful for
 * a date-level availability overview before the user picks a time.
 *
 * All values are bound as parameters — no string interpolation.
 *
 * @param {string} date      - YYYY-MM-DD
 * @param {number} partySize - Minimum required table capacity
 * @param {string} [timeSlot] - Optional e.g. '18:00'
 * @returns {Array<{ id: number, table_number: string, capacity: number }>}
 */
function getAvailableTables(date, partySize, timeSlot) {
  const db = getDatabase();

  if (timeSlot) {
    return db.prepare(`
      SELECT t.id, t.table_number, t.capacity
      FROM   tables t
      WHERE  t.is_active = 1
        AND  t.capacity >= ?
        AND  t.id NOT IN (
               SELECT b.table_id
               FROM   bookings b
               WHERE  b.booking_date = ?
                 AND  b.time_slot    = ?
                 AND  b.status IN ('pending', 'confirmed')
             )
      ORDER BY t.capacity ASC, t.table_number ASC
    `).all(partySize, date, timeSlot);
  }

  return db.prepare(`
    SELECT t.id, t.table_number, t.capacity
    FROM   tables t
    WHERE  t.is_active = 1
      AND  t.capacity >= ?
      AND  t.id NOT IN (
             SELECT b.table_id
             FROM   bookings b
             WHERE  b.booking_date = ?
               AND  b.status IN ('pending', 'confirmed')
           )
    ORDER BY t.capacity ASC, t.table_number ASC
  `).all(partySize, date);
}

module.exports = { getAvailableTables };
