// feat: booking CRUD routes (all protected)
const { Router } = require('express');
const verifyToken       = require('../middleware/verifyToken');
const bookingController = require('../controllers/bookingController');

const router = Router();

router.post  ('/bookings',           verifyToken, bookingController.createBooking);
router.get   ('/bookings/my',        verifyToken, bookingController.getMyBookings);
router.patch ('/bookings/:id/cancel',verifyToken, bookingController.cancelBooking);

module.exports = router;
