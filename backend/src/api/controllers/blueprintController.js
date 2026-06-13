const BlueprintService = require('../../services/blueprintService');
const { successResponse, errorResponse, paginatedResponse } = require('../../utils/response');
const { validate, schemas } = require('../../utils/validation');
const logger = require('../../utils/logger');

class BlueprintController {
  static async uploadBlueprint(req, res, next) {
    try {
      if (!req.file) {
        throw errorResponse('No file uploaded', 'NO_FILE', 400);
      }

      const { project_id, width, height, unit } = req.body;
      const { valid, errors, value } = validate(schemas.blueprintUpload, { project_id });

      if (!valid) {
        throw errorResponse(JSON.stringify(errors), 'VALIDATION_ERROR', 400);
      }

      const userId = req.user?.id || 1;
      const blueprint = await BlueprintService.uploadBlueprint(
        value.project_id,
        userId,
        req.file,
        parseFloat(width) || 0,
        parseFloat(height) || 0,
        unit || 'meter'
      );

      res.json(successResponse(blueprint, 'Blueprint uploaded successfully'));
    } catch (error) {
      next(error);
    }
  }

  static async getBlueprint(req, res, next) {
    try {
      const { id } = req.params;
      const blueprint = await BlueprintService.getBlueprint(id);
      res.json(successResponse(blueprint, 'Blueprint retrieved successfully'));
    } catch (error) {
      next(error);
    }
  }

  static async getBlueprintsByProject(req, res, next) {
    try {
      const { project_id } = req.params;
      const { page = 1, pageSize = 10 } = req.query;
      const result = await BlueprintService.getBlueprintsByProject(
        project_id,
        parseInt(page),
        parseInt(pageSize)
      );
      res.json(paginatedResponse(
        result.data,
        result.total,
        parseInt(page),
        parseInt(pageSize)
      ));
    } catch (error) {
      next(error);
    }
  }

  static async getBlueprintsByUser(req, res, next) {
    try {
      const userId = req.user?.id || 1;
      const { page = 1, pageSize = 10 } = req.query;
      const result = await BlueprintService.getBlueprintsByUser(
        userId,
        parseInt(page),
        parseInt(pageSize)
      );
      res.json(paginatedResponse(
        result.data,
        result.total,
        parseInt(page),
        parseInt(pageSize)
      ));
    } catch (error) {
      next(error);
    }
  }

  static async deleteBlueprint(req, res, next) {
    try {
      const { id } = req.params;
      await BlueprintService.deleteBlueprint(id);
      res.json(successResponse({}, 'Blueprint deleted successfully'));
    } catch (error) {
      next(error);
    }
  }
}

module.exports = BlueprintController;
