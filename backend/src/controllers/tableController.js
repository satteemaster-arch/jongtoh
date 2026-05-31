// feat: table controller — validate query params and return available tables
const tableService = require('../services/tableService');

/**
 * GET /api/tables?date=YYYY-MM-DD&party_size=N[&time_slot=HH:MM]
 *
 * date and party_size are required.
 * time_slot is optional — if omitted the service returns tables free for the entire day.
 */
function getAvailableTables(req, res, next) {
  try {
    const { date, party_size, time_slot } = req.query;

    if (!date || !party_size) {
      return res.status(400).json({ success: false, message: 'date and party_size are required query parameters' });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ success: false, message: 'date must be in YYYY-MM-DD format' });
    }

    const parsedSize = parseInt(party_size, 10);
    if (Number.isNaN(parsedSize) || parsedSize < 1 || parsedSize > 6) {
      return res.status(400).json({ success: false, message: 'party_size must be an integer between 1 and 6' });
    }

    const tables = tableService.getAvailableTables(date, parsedSize, time_slot);
    res.json({ success: true, data: tables });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAvailableTables };
