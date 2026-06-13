const db = require('../utils/database');

class TileLayout {
  static async create(layoutId, userId, tileSpecId) {
    const sql = `
      INSERT INTO tile_layouts (
        layout_id, user_id, tile_spec_id, optimization_status
      ) VALUES (?, ?, ?, 'pending')
    `;

    const result = await db.execute(sql, [
      layoutId,
      userId,
      tileSpecId
    ]);

    return result.insertId;
  }

  static async getById(id) {
    const sql = `
      SELECT tl.*, ts.name as tile_name, ts.width, ts.height, ts.price, ts.material, ts.color
      FROM tile_layouts tl
      JOIN tile_specifications ts ON tl.tile_spec_id = ts.id
      WHERE tl.id = ?
    `;
    const layout = await db.queryOne(sql, [id]);
    if (layout && layout.plan_data) {
      layout.plan_data = JSON.parse(layout.plan_data);
    }
    return layout;
  }

  static async getByLayoutId(layoutId, page = 1, pageSize = 10) {
    const offset = (page - 1) * pageSize;
    const sql = `
      SELECT tl.*, ts.name as tile_name, ts.width, ts.height, ts.price
      FROM tile_layouts tl
      JOIN tile_specifications ts ON tl.tile_spec_id = ts.id
      WHERE tl.layout_id = ?
      ORDER BY tl.created_at DESC
      LIMIT ? OFFSET ?
    `;
    const countSql = 'SELECT COUNT(*) as count FROM tile_layouts WHERE layout_id = ?';

    let data = await db.query(sql, [layoutId, pageSize, offset]);
    data = data.map(item => ({
      ...item,
      plan_data: item.plan_data ? JSON.parse(item.plan_data) : {}
    }));

    const result = await db.queryOne(countSql, [layoutId]);

    return {
      data,
      total: result.count
    };
  }

  static async getByUserId(userId, page = 1, pageSize = 10) {
    const offset = (page - 1) * pageSize;
    const sql = `
      SELECT tl.*, ts.name as tile_name, ts.width, ts.height, ts.price
      FROM tile_layouts tl
      JOIN tile_specifications ts ON tl.tile_spec_id = ts.id
      WHERE tl.user_id = ?
      ORDER BY tl.created_at DESC
      LIMIT ? OFFSET ?
    `;
    const countSql = 'SELECT COUNT(*) as count FROM tile_layouts WHERE user_id = ?';

    let data = await db.query(sql, [userId, pageSize, offset]);
    data = data.map(item => ({
      ...item,
      plan_data: item.plan_data ? JSON.parse(item.plan_data) : {}
    }));

    const result = await db.queryOne(countSql, [userId]);

    return {
      data,
      total: result.count
    };
  }

  static async updateOptimizationStatus(
    id,
    status,
    planData = null,
    error = null,
    stats = {}
  ) {
    const sql = `
      UPDATE tile_layouts
      SET optimization_status = ?,
          plan_data = ?,
          optimization_error = ?,
          total_area = ?,
          total_tiles_count = ?,
          estimated_waste = ?,
          waste_percentage = ?,
          total_cost = ?,
          estimated_labor_hours = ?,
          estimated_time_days = ?,
          beauty_score = ?,
          economy_score = ?,
          time_score = ?
      WHERE id = ?
    `;

    const planDataJson = planData ? JSON.stringify(planData) : null;

    await db.execute(sql, [
      status,
      planDataJson,
      error,
      stats.totalArea || null,
      stats.totalTilesCount || null,
      stats.estimatedWaste || null,
      stats.wastePercentage || null,
      stats.totalCost || null,
      stats.estimatedLaborHours || null,
      stats.estimatedTimeDays || null,
      stats.beautyScore || null,
      stats.economyScore || null,
      stats.timeScore || null,
      id
    ]);
  }

  static async delete(id) {
    const sql = 'DELETE FROM tile_layouts WHERE id = ?';
    return db.execute(sql, [id]);
  }

  static async getPendingOptimization() {
    const sql = `
      SELECT tl.*, l.layout_data, ts.width, ts.height, ts.price
      FROM tile_layouts tl
      JOIN layouts l ON tl.layout_id = l.id
      JOIN tile_specifications ts ON tl.tile_spec_id = ts.id
      WHERE tl.optimization_status = 'pending' AND l.generation_status = 'completed'
      ORDER BY tl.created_at ASC
    `;
    const layouts = await db.query(sql);
    return layouts.map(item => ({
      ...item,
      layout_data: item.layout_data ? JSON.parse(item.layout_data) : {}
    }));
  }
}

module.exports = TileLayout;
