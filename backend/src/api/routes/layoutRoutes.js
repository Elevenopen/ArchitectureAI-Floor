const express = require('express');
const LayoutController = require('../controllers/layoutController');

const router = express.Router();

router.post('/generate', LayoutController.generateLayout);

router.get('/:id', LayoutController.getLayout);

router.delete('/:id', LayoutController.deleteLayout);

router.get('/blueprint/:blueprint_id', LayoutController.getLayoutsByBlueprint);

router.get('/project/:project_id', LayoutController.getLayoutsByProject);

module.exports = router;
