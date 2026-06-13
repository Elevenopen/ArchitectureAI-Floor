const db = require('../utils/database');

class Project {
  static async create(userId, name, description = '', location = '') {
    const sql = `
      INSERT INTO projects (user_id, name, description, location, status)
      VALUES (?, ?, ?, ?, 'planning')
    `;

    const result = await db.execute(sql, [
      userId,
      name,
      description,
      location
    ]);

    return result.insertId;
  }

  static async getById(id) {
    const sql = 'SELECT * FROM projects WHERE id = ?';
    return db.queryOne(sql, [id]);
  }

  static async getByUserId(userId, page = 1, pageSize = 10) {
    const offset = (page - 1) * pageSize;
    const sql = 'SELECT * FROM projects WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?';
    const countSql = 'SELECT COUNT(*) as count FROM projects WHERE user_id = ?';

    const data = await db.query(sql, [userId, pageSize, offset]);
    const result = await db.queryOne(countSql, [userId]);

    return {
      data,
      total: result.count
    };
  }

  static async update(id, updates) {
    const allowedFields = ['name', 'description', 'location', 'status'];
    const fields = Object.keys(updates).filter(key => allowedFields.includes(key));
    
    if (fields.length === 0) {
      return;
    }

    const setClause = fields.map(field => `${field} = ?`).join(', ');
    const values = fields.map(field => updates[field]);
    values.push(id);

    const sql = `UPDATE projects SET ${setClause} WHERE id = ?`;
    await db.execute(sql, values);
  }

  static async delete(id) {
    const sql = 'DELETE FROM projects WHERE id = ?';
    return db.execute(sql, [id]);
  }
}

module.exports = Project;
