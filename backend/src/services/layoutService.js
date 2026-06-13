const Layout = require('../models/Layout');
const Blueprint = require('../models/Blueprint');
const logger = require('../utils/logger');
const axios = require('axios');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';
const ML_SERVICE_TIMEOUT = parseInt(process.env.ML_SERVICE_TIMEOUT || '300000');

class LayoutService {
  static async generateLayout(blueprintId, projectId, name, description, constraints = {}) {
    try {
      const blueprint = await Blueprint.getById(blueprintId);
      if (!blueprint) {
        const error = new Error('Blueprint not found');
        error.statusCode = 404;
        throw error;
      }

      if (blueprint.analysis_status !== 'completed') {
        const error = new Error('Blueprint analysis not completed yet');
        error.statusCode = 400;
        throw error;
      }

      const layoutId = await Layout.create(
        blueprintId,
        projectId,
        name || `Layout-${blueprintId}`,
        description,
        constraints
      );

      logger.info(`Layout created: ID=${layoutId}`);

      this.generateLayoutAsync(layoutId, blueprint).catch(error => {
        logger.error(`Failed to generate layout ${layoutId}`, error);
      });

      return {
        id: layoutId,
        blueprint_id: blueprintId,
        project_id: projectId,
        name: name || `Layout-${blueprintId}`,
        generation_status: 'pending'
      };
    } catch (error) {
      logger.error('Error generating layout', error);
      throw error;
    }
  }

  static async generateLayoutAsync(layoutId, blueprint) {
    try {
      await Layout.updateGenerationStatus(layoutId, 'processing');

      logger.info(`Generating layout: ${layoutId}`);

      const analysisData = JSON.parse(blueprint.analysis_data || '{}');

      const response = await axios.post(
        `${ML_SERVICE_URL}/layout/generate`,
        {
          blueprint_id: blueprint.id,
          analysis_data: analysisData,
          constraints: {}
        },
        { timeout: ML_SERVICE_TIMEOUT }
      );

      if (response.data.status === 'success') {
        const layoutData = response.data.data;
        const score = response.data.score || 0;
        await Layout.updateGenerationStatus(layoutId, 'completed', layoutData, null, score);
        logger.info(`Layout generation completed: ${layoutId}`);
      } else {
        throw new Error(`ML service error: ${response.data.message}`);
      }
    } catch (error) {
      logger.error(`Error generating layout ${layoutId}`, error);
      await Layout.updateGenerationStatus(
        layoutId,
        'failed',
        null,
        error.message
      );
      throw error;
    }
  }

  static async getLayout(id) {
    const layout = await Layout.getById(id);
    if (!layout) {
      const error = new Error('Layout not found');
      error.statusCode = 404;
      throw error;
    }
    return layout;
  }

  static async getLayoutsByBlueprint(blueprintId, page = 1, pageSize = 10) {
    const result = await Layout.getByBlueprintId(blueprintId, page, pageSize);
    return result;
  }

  static async getLayoutsByProject(projectId, page = 1, pageSize = 10) {
    const result = await Layout.getByProjectId(projectId, page, pageSize);
    return result;
  }

  static async deleteLayout(id) {
    const layout = await Layout.getById(id);
    if (!layout) {
      const error = new Error('Layout not found');
      error.statusCode = 404;
      throw error;
    }

    await Layout.delete(id);
    logger.info(`Layout deleted: ${id}`);
  }
}

module.exports = LayoutService;
