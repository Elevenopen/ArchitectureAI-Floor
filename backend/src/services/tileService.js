const TileLayout = require('../models/TileLayout');
const Layout = require('../models/Layout');
const logger = require('../utils/logger');
const axios = require('axios');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';
const ML_SERVICE_TIMEOUT = parseInt(process.env.ML_SERVICE_TIMEOUT || '300000');

class TileService {
  static async optimizeTileLayout(layoutId, userId, tileSpecId, optimizationGoals = {}) {
    try {
      const layout = await Layout.getById(layoutId);
      if (!layout) {
        const error = new Error('Layout not found');
        error.statusCode = 404;
        throw error;
      }

      if (layout.generation_status !== 'completed') {
        const error = new Error('Layout generation not completed yet');
        error.statusCode = 400;
        throw error;
      }

      const tileLayoutId = await TileLayout.create(
        layoutId,
        userId,
        tileSpecId
      );

      logger.info(`Tile layout created: ID=${tileLayoutId}`);

      this.optimizeTileLayoutAsync(tileLayoutId, layout, optimizationGoals).catch(error => {
        logger.error(`Failed to optimize tile layout ${tileLayoutId}`, error);
      });

      return {
        id: tileLayoutId,
        layout_id: layoutId,
        tile_spec_id: tileSpecId,
        optimization_status: 'pending'
      };
    } catch (error) {
      logger.error('Error optimizing tile layout', error);
      throw error;
    }
  }

  static async optimizeTileLayoutAsync(tileLayoutId, layout, optimizationGoals) {
    try {
      await TileLayout.updateOptimizationStatus(tileLayoutId, 'processing');

      logger.info(`Optimizing tile layout: ${tileLayoutId}`);

      const goals = {
        beauty: optimizationGoals.beauty || 0.33,
        economy: optimizationGoals.economy || 0.33,
        time: optimizationGoals.time || 0.34
      };

      const response = await axios.post(
        `${ML_SERVICE_URL}/tile/optimize`,
        {
          layout_id: layout.id,
          layout_data: layout.layout_data,
          optimization_goals: goals
        },
        { timeout: ML_SERVICE_TIMEOUT }
      );

      if (response.data.status === 'success') {
        const planData = response.data.data;
        const stats = response.data.stats || {};

        await TileLayout.updateOptimizationStatus(
          tileLayoutId,
          'completed',
          planData,
          null,
          stats
        );

        logger.info(`Tile layout optimization completed: ${tileLayoutId}`);
      } else {
        throw new Error(`ML service error: ${response.data.message}`);
      }
    } catch (error) {
      logger.error(`Error optimizing tile layout ${tileLayoutId}`, error);
      await TileLayout.updateOptimizationStatus(
        tileLayoutId,
        'failed',
        null,
        error.message
      );
      throw error;
    }
  }

  static async getTileLayout(id) {
    const tileLayout = await TileLayout.getById(id);
    if (!tileLayout) {
      const error = new Error('Tile layout not found');
      error.statusCode = 404;
      throw error;
    }
    return tileLayout;
  }

  static async getTileLayoutsByLayout(layoutId, page = 1, pageSize = 10) {
    const result = await TileLayout.getByLayoutId(layoutId, page, pageSize);
    return result;
  }

  static async getTileLayoutsByUser(userId, page = 1, pageSize = 10) {
    const result = await TileLayout.getByUserId(userId, page, pageSize);
    return result;
  }

  static async compareTileLayouts(layoutId, page = 1, pageSize = 10) {
    const result = await TileLayout.getByLayoutId(layoutId, page, pageSize);
    
    const comparisonData = result.data.map(item => ({
      id: item.id,
      tile_name: item.tile_name,
      total_cost: item.total_cost || 0,
      waste_percentage: item.waste_percentage || 0,
      estimated_time_days: item.estimated_time_days || 0,
      beauty_score: item.beauty_score || 0,
      economy_score: item.economy_score || 0,
      time_score: item.time_score || 0,
      overall_score: (
        (item.beauty_score || 0) * 0.33 +
        (item.economy_score || 0) * 0.33 +
        (item.time_score || 0) * 0.34
      ).toFixed(2)
    }));

    return {
      data: comparisonData,
      total: result.total
    };
  }

  static async deleteTileLayout(id) {
    const tileLayout = await TileLayout.getById(id);
    if (!tileLayout) {
      const error = new Error('Tile layout not found');
      error.statusCode = 404;
      throw error;
    }

    await TileLayout.delete(id);
    logger.info(`Tile layout deleted: ${id}`);
  }
}

module.exports = TileService;
