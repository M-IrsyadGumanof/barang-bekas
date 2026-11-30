const express = require('express');
const router = express.Router();
const barangController = require('../controllers/barangController');
const { verifyToken, requirePemilik } = require('../middleware/authMiddleware');
const { uploadBarang } = require('../middleware/uploadMiddleware');

router.get('/', verifyToken, barangController.getAll);
router.post('/', verifyToken, requirePemilik, uploadBarang.single('gambar'), barangController.create);
router.put('/:id', verifyToken, requirePemilik, uploadBarang.single('gambar'), barangController.update);
router.delete('/:id', verifyToken, requirePemilik, barangController.remove);

module.exports = router;

