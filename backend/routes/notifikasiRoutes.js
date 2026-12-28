const express = require('express');
const router = express.Router();
const notifikasiController = require('../controllers/notifikasiController');
const { verifyToken, requirePemilik } = require('../middleware/authMiddleware');

router.get('/', verifyToken, requirePemilik, notifikasiController.getAll);
router.get('/:id', verifyToken, requirePemilik, notifikasiController.getById);
router.patch('/:id/baca', verifyToken, requirePemilik, notifikasiController.tandaiDibaca);

module.exports = router;
