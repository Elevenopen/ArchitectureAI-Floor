const db = require('../utils/database');
const { v4: uuidv4 } = require('uuid');

class Blueprint {
  static async create(projectId, userId, file, width, height, unit = 'meter') {
    const sql = `
      INSERT INTO blueprints (
        project_id, user_id, file_name, file_path, file_size, file_type,
        width, height, unit, analysis_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    `;

    const result = await db.execute(sql, [
      projectId,
      userId,
      file.originalname,
      `blueprints/${file.filename}`,
      file.size,
      file.mimetype,
      width,
      height,
      unit
    ]);

    return result.insertId;
  }

  static async getById(id) {
    const sql = 'SELECT * FROM blueprints WHERE id = ?';
    return db.queryOne(sql, [id]);
  }

  static async getByProjectId(projectId, page = 1, pageSize = 10) {
    const offset = (page - 1) * pageSize;
    const sql = 'SELECT * FROM blueprints WHERE project_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?';
    const countSql = 'SELECT COUNT(*) as count FROM blueprints WHERE project_id = ?';

    const data = await db.query(sql, [projectId, pageSize, offset]);
    const result = await db.queryOne(countSql, [projectId]);

    return {
      data,
      total: result.count
    };
  }

  static async getByUserId(userId, page = 1, pageSize = 10) {
    const offset = (page - 1) * pageSize;
    const sql = 'SELECT * FROM blueprints WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?';
    const countSql = 'SELECT COUNT(*) as count FROM blueprints WHERE user_id = ?';

    const data = await db.query(sql, [userId, pageSize, offset]);
    const result = await db.queryOne(countSql, [userId]);

    return {
      data,
      total: result.count
    };
  }

  static async updateAnalysisStatus(id, status, analysisData = null, error = null) {
    const sql = `
      UPDATE blueprints
      SET analysis_status = ?, analysis_data = ?, analysis_error = ?
      WHERE id = ?
    `;

    const analysisDataJson = analysisData ? JSON.stringify(analysisData) : null;
    await db.execute(sql, [status, analysisDataJson, error, id]);
  }

  static async delete(id) {
    const sql = 'DELETE FROM blueprints WHERE id = ?';
    return db.execute(sql, [id]);
  }

  static async getPendingAnalysis() {
    const sql = 'SELECT * FROM blueprints WHERE analysis_status = \'pending\' ORDER BY created_at ASC';
    return db.query(sql);
  }
}

module.exports = Blueprint;
