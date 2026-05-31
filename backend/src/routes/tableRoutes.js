// feat: table availability route (protected)
const { Router } = require('express');
const verifyToken      = require('../middleware/verifyToken');
const tableController  = require('../controllers/tableController');

const router = Router();

router.get('/tables', verifyToken, tableController.getAvailableTables);

module.exports = router;
