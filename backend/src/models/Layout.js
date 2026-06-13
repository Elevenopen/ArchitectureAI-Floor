const db = require('../utils/database');

class Layout {
  static async create(blueprintId, projectId, name, description, layoutData) {
    const sql = `
      INSERT INTO layouts (
        blueprint_id, project_id, name, description, layout_data, generation_status
      ) VALUES (?, ?, ?, ?, ?, 'pending')
    `;

    const layoutDataJson = JSON.stringify(layoutData);
    const result = await db.execute(sql, [
      blueprintId,
      projectId,
      name,
      description,
      layoutDataJson
    ]);

    return result.insertId;
  }

  static async getById(id) {
    const sql = 'SELECT * FROM layouts WHERE id = ?';
    const layout = await db.queryOne(sql, [id]);
    if (layout && layout.layout_data) {
      layout.layout_data = JSON.parse(layout.layout_data);
    }
    return layout;
  }

  static async getByBlueprintId(blueprintId, page = 1, pageSize = 10) {
    const offset = (page - 1) * pageSize;
    const sql = 'SELECT * FROM layouts WHERE blueprint_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?';
    const countSql = 'SELECT COUNT(*) as count FROM layouts WHERE blueprint_id = ?';

    let data = await db.query(sql, [blueprintId, pageSize, offset]);
    data = data.map(item => ({
      ...item,
      layout_data: item.layout_data ? JSON.parse(item.layout_data) : {}
    }));

    const result = await db.queryOne(countSql, [blueprintId]);

    return {
      data,
      total: result.count
    };
  }

  static async getByProjectId(projectId, page = 1, pageSize = 10) {
    const offset = (page - 1) * pageSize;
    const sql = 'SELECT * FROM layouts WHERE project_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?';
    const countSql = 'SELECT COUNT(*) as count FROM layouts WHERE project_id = ?';

    let data = await db.query(sql, [projectId, pageSize, offset]);
    data = data.map(item => ({
      ...item,
      layout_data: item.layout_data ? JSON.parse(item.layout_data) : {}
    }));

    const result = await db.queryOne(countSql, [projectId]);

    return {
      data,
      total: result.count
    };
  }

  static async updateGenerationStatus(id, status, layoutData = null, error = null, score = null) {
    const sql = `
      UPDATE layouts
      SET generation_status = ?, layout_data = ?, generation_error = ?, score = ?
      WHERE id = ?
    `;

    const layoutDataJson = layoutData ? JSON.stringify(layoutData) : null;
    await db.execute(sql, [status, layoutDataJson, error, score, id]);
  }

  static async delete(id) {
    const sql = 'DELETE FROM layouts WHERE id = ?';
    return db.execute(sql, [id]);
  }

  static async getPendingGeneration() {
    const sql = `
      SELECT l.*, b.analysis_data FROM layouts l
      JOIN blueprints b ON l.blueprint_id = b.id
      WHERE l.generation_status = 'pending' AND b.analysis_status = 'completed'
      ORDER BY l.created_at ASC
    `;
    const layouts = await db.query(sql);
    return layouts.map(item => ({
      ...item,
      layout_data: item.layout_data ? JSON.parse(item.layout_data) : {},
      analysis_data: item.analysis_data ? JSON.parse(item.analysis_data) : {}
    }));
  }
}

module.exports = Layout;
