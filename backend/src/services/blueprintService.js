const Blueprint = require('../models/Blueprint');
const logger = require('../utils/logger');
const axios = require('axios');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';
const ML_SERVICE_TIMEOUT = parseInt(process.env.ML_SERVICE_TIMEOUT || '300000');

class BlueprintService {
  static async uploadBlueprint(projectId, userId, file, width, height, unit = 'meter') {
    try {
      const blueprintId = await Blueprint.create(
        projectId,
        userId,
        file,
        width,
        height,
        unit
      );

      logger.info(`Blueprint uploaded: ID=${blueprintId}, File=${file.originalname}`);

      this.analyzeBlueprint(blueprintId).catch(error => {
        logger.error(`Failed to analyze blueprint ${blueprintId}`, error);
      });

      return {
        id: blueprintId,
        project_id: projectId,
        file_name: file.originalname,
        file_path: `blueprints/${file.filename}`,
        analysis_status: 'pending'
      };
    } catch (error) {
      logger.error('Error uploading blueprint', error);
      throw error;
    }
  }

  static async analyzeBlueprint(blueprintId) {
    try {
      const blueprint = await Blueprint.getById(blueprintId);
      if (!blueprint) {
        throw new Error(`Blueprint not found: ${blueprintId}`);
      }

      await Blueprint.updateAnalysisStatus(blueprintId, 'processing');

      logger.info(`Analyzing blueprint: ${blueprintId}`);

      const response = await axios.post(
        `${ML_SERVICE_URL}/blueprint/analyze`,
        {
          file_path: blueprint.file_path,
          width: blueprint.width,
          height: blueprint.height,
          unit: blueprint.unit
        },
        { timeout: ML_SERVICE_TIMEOUT }
      );

      if (response.data.status === 'success') {
        const analysisData = response.data.data;
        await Blueprint.updateAnalysisStatus(blueprintId, 'completed', analysisData);
        logger.info(`Blueprint analysis completed: ${blueprintId}`);
      } else {
        throw new Error(`ML service error: ${response.data.message}`);
      }
    } catch (error) {
      logger.error(`Error analyzing blueprint ${blueprintId}`, error);
      await Blueprint.updateAnalysisStatus(
        blueprintId,
        'failed',
        null,
        error.message
      );
      throw error;
    }
  }

  static async getBlueprint(id) {
    const blueprint = await Blueprint.getById(id);
    if (!blueprint) {
      const error = new Error('Blueprint not found');
      error.statusCode = 404;
      throw error;
    }

    if (blueprint.analysis_data) {
      blueprint.analysis_data = JSON.parse(blueprint.analysis_data);
    }

    return blueprint;
  }

  static async getBlueprintsByProject(projectId, page = 1, pageSize = 10) {
    const result = await Blueprint.getByProjectId(projectId, page, pageSize);
    result.data = result.data.map(blueprint => {
      if (blueprint.analysis_data) {
        blueprint.analysis_data = JSON.parse(blueprint.analysis_data);
      }
      return blueprint;
    });
    return result;
  }

  static async getBlueprintsByUser(userId, page = 1, pageSize = 10) {
    const result = await Blueprint.getByUserId(userId, page, pageSize);
    result.data = result.data.map(blueprint => {
      if (blueprint.analysis_data) {
        blueprint.analysis_data = JSON.parse(blueprint.analysis_data);
      }
      return blueprint;
    });
    return result;
  }

  static async deleteBlueprint(id) {
    const blueprint = await Blueprint.getById(id);
    if (!blueprint) {
      const error = new Error('Blueprint not found');
      error.statusCode = 404;
      throw error;
    }

    await Blueprint.delete(id);
    logger.info(`Blueprint deleted: ${id}`);
  }
}

module.exports = BlueprintService;
