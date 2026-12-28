const express = require('express');
const router = express.Router();
const pengolahanController = require('../controllers/pengolahanController');
const { verifyToken, requirePemilik } = require('../middleware/authMiddleware');

router.use(verifyToken, requirePemilik);

router.get('/opsi', pengolahanController.getOpsi);
router.get('/', pengolahanController.getAll);
router.post('/', pengolahanController.create);
router.put('/:id/konfirmasi', pengolahanController.konfirmasi);
router.get('/:id', pengolahanController.getById);

module.exports = router;
