// feat: booking controller — validate request payload and delegate to bookingService
const bookingService = require('../services/bookingService');

/**
 * POST /api/bookings
 * Creates a new booking for the authenticated user.
 * All integer fields are coerced server-side — never trust the content-type alone.
 */
function createBooking(req, res, next) {
  try {
    const { table_id, booking_date, time_slot, party_size } = req.body;
    const userId = req.user.userId;

    if (!table_id || !booking_date || !time_slot || !party_size) {
      return res.status(400).json({
        success: false,
        message: 'table_id, booking_date, time_slot, and party_size are required',
      });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(booking_date)) {
      return res.status(400).json({ success: false, message: 'booking_date must be in YYYY-MM-DD format' });
    }

    const parsedTableId  = parseInt(table_id, 10);
    const parsedPartySize = parseInt(party_size, 10);

    if (Number.isNaN(parsedTableId) || parsedTableId < 1) {
      return res.status(400).json({ success: false, message: 'table_id must be a positive integer' });
    }
    if (Number.isNaN(parsedPartySize) || parsedPartySize < 1) {
      return res.status(400).json({ success: false, message: 'party_size must be a positive integer' });
    }

    const booking = bookingService.createBooking(userId, parsedTableId, booking_date, time_slot, parsedPartySize);
    res.status(201).json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/bookings/my
 * Returns the authenticated user's own bookings only.
 */
function getMyBookings(req, res, next) {
  try {
    const bookings = bookingService.getBookingsByUser(req.user.userId);
    res.json({ success: true, data: bookings });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/bookings/:id/cancel
 * Cancels a specific booking. The service enforces that the caller owns it.
 */
function cancelBooking(req, res, next) {
  try {
    const bookingId = parseInt(req.params.id, 10);

    if (Number.isNaN(bookingId) || bookingId < 1) {
      return res.status(400).json({ success: false, message: 'Invalid booking id' });
    }

    const booking = bookingService.cancelBooking(bookingId, req.user.userId);
    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
}

module.exports = { createBooking, getMyBookings, cancelBooking };
