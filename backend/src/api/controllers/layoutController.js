const LayoutService = require('../../services/layoutService');
const { successResponse, errorResponse, paginatedResponse } = require('../../utils/response');
const { validate, schemas } = require('../../utils/validation');
const logger = require('../../utils/logger');

class LayoutController {
  static async generateLayout(req, res, next) {
    try {
      const { blueprint_id, project_id, name, description, constraints } = req.body;
      const { valid, errors, value } = validate(
        schemas.layoutGenerate,
        { blueprint_id, name, constraints }
      );

      if (!valid) {
        throw errorResponse(JSON.stringify(errors), 'VALIDATION_ERROR', 400);
      }

      const layout = await LayoutService.generateLayout(
        value.blueprint_id,
        project_id,
        value.name,
        description,
        value.constraints
      );

      res.json(successResponse(layout, 'Layout generation started'));
    } catch (error) {
      next(error);
    }
  }

  static async getLayout(req, res, next) {
    try {
      const { id } = req.params;
      const layout = await LayoutService.getLayout(id);
      res.json(successResponse(layout, 'Layout retrieved successfully'));
    } catch (error) {
      next(error);
    }
  }

  static async getLayoutsByBlueprint(req, res, next) {
    try {
      const { blueprint_id } = req.params;
      const { page = 1, pageSize = 10 } = req.query;
      const result = await LayoutService.getLayoutsByBlueprint(
        blueprint_id,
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

  static async getLayoutsByProject(req, res, next) {
    try {
      const { project_id } = req.params;
      const { page = 1, pageSize = 10 } = req.query;
      const result = await LayoutService.getLayoutsByProject(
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

  static async deleteLayout(req, res, next) {
    try {
      const { id } = req.params;
      await LayoutService.deleteLayout(id);
      res.json(successResponse({}, 'Layout deleted successfully'));
    } catch (error) {
      next(error);
    }
  }
}

module.exports = LayoutController;
