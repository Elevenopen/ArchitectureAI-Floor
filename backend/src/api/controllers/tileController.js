const TileService = require('../../services/tileService');
const { successResponse, errorResponse, paginatedResponse } = require('../../utils/response');
const { validate, schemas } = require('../../utils/validation');
const logger = require('../../utils/logger');

class TileController {
  static async optimizeTileLayout(req, res, next) {
    try {
      const { layout_id, tile_spec_id, optimization_goals } = req.body;
      const { valid, errors, value } = validate(
        schemas.tileOptimize,
        { layout_id, tile_spec_id, optimization_goals }
      );

      if (!valid) {
        throw errorResponse(JSON.stringify(errors), 'VALIDATION_ERROR', 400);
      }

      const userId = req.user?.id || 1;
      const tileLayout = await TileService.optimizeTileLayout(
        value.layout_id,
        userId,
        value.tile_spec_id,
        value.optimization_goals
      );

      res.json(successResponse(tileLayout, 'Tile layout optimization started'));
    } catch (error) {
      next(error);
    }
  }

  static async getTileLayout(req, res, next) {
    try {
      const { id } = req.params;
      const tileLayout = await TileService.getTileLayout(id);
      res.json(successResponse(tileLayout, 'Tile layout retrieved successfully'));
    } catch (error) {
      next(error);
    }
  }

  static async getTileLayoutsByLayout(req, res, next) {
    try {
      const { layout_id } = req.params;
      const { page = 1, pageSize = 10 } = req.query;
      const result = await TileService.getTileLayoutsByLayout(
        layout_id,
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

  static async getTileLayoutsByUser(req, res, next) {
    try {
      const userId = req.user?.id || 1;
      const { page = 1, pageSize = 10 } = req.query;
      const result = await TileService.getTileLayoutsByUser(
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

  static async compareTileLayouts(req, res, next) {
    try {
      const { layout_id } = req.params;
      const { page = 1, pageSize = 10 } = req.query;
      const result = await TileService.compareTileLayouts(
        layout_id,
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

  static async deleteTileLayout(req, res, next) {
    try {
      const { id } = req.params;
      await TileService.deleteTileLayout(id);
      res.json(successResponse({}, 'Tile layout deleted successfully'));
    } catch (error) {
      next(error);
    }
  }
}

module.exports = TileController;
