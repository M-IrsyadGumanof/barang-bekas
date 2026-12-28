const express = require('express');
const router = express.Router();
const stokController = require('../controllers/stokController');
const { verifyToken, requirePemilik } = require('../middleware/authMiddleware');

router.get('/', verifyToken, requirePemilik, stokController.getAllStok);
router.get('/ringkasan', verifyToken, requirePemilik, stokController.getRingkasan);
router.put('/adjust', verifyToken, requirePemilik, stokController.adjustStok);
router.put('/batas/:id_barang', verifyToken, requirePemilik, stokController.updateBatas);

module.exports = router;

