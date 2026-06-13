const express = require('express');
const TileController = require('../controllers/tileController');

const router = express.Router();

router.post('/optimize', TileController.optimizeTileLayout);

router.get('/:id', TileController.getTileLayout);

router.delete('/:id', TileController.deleteTileLayout);

router.get('/layout/:layout_id', TileController.getTileLayoutsByLayout);

router.get('/layout/:layout_id/compare', TileController.compareTileLayouts);

router.get('/user/list/all', TileController.getTileLayoutsByUser);

module.exports = router;
