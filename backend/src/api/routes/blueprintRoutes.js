const express = require('express');
const BlueprintController = require('../controllers/blueprintController');
const { upload } = require('../../utils/fileUpload');

const router = express.Router();

router.post('/upload', upload.single('file'), BlueprintController.uploadBlueprint);

router.get('/:id', BlueprintController.getBlueprint);

router.delete('/:id', BlueprintController.deleteBlueprint);

router.get('/project/:project_id', BlueprintController.getBlueprintsByProject);

router.get('/user/list/all', BlueprintController.getBlueprintsByUser);

module.exports = router;
