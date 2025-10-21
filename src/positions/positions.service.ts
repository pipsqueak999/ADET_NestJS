import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RowDataPacket, OkPacket } from 'mysql2';

@Injectable()
export class PositionsService {
  constructor(private db: DatabaseService) {}

  private pool = () => this.db.getPool();

  // Create a new position
  async createPositions(position_code: string, position_name: string, id: number) {
    const [result] = await this.pool().execute<OkPacket>(
      'INSERT INTO positions (position_code, position_name, id) VALUES (?, ?, ?)',
      [position_code, position_name, id],
    );
    return { id: result.insertId, position_code, position_name, user_id: id };
  }

  // Find a position by ID
  async findById(id: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT position_id, position_code, position_name, id AS user_id, created_at FROM positions WHERE position_id = ?',   
      // Alias used to id (user_id) to avoid confusion
      [id],
    );
    if (rows.length === 0) {
      throw new NotFoundException(`Position with ID ${id} not found`);
    }
    return rows[0];
  }

  // Get all positions
  async getAll() {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT position_id, position_code, position_name, id AS user_id, created_at FROM positions',
      // Alias used to id (user_id) to avoid confusion
    );
    return rows;
  }

  // Update a position
  async updatePositions(id: number, partial: { position_code?: string; position_name?: string }) {
    const fields: string[] = [];
    const values: string[] = [];
    if (partial.position_code) {
      fields.push('position_code = ?');
      values.push(partial.position_code);
    }
    if (partial.position_name) {
      fields.push('position_name = ?');
      values.push(partial.position_name);
    }
    if (values.length === 0) return await this.findById(id);
    values.push(id.toString());
    const sql = `UPDATE positions SET ${fields.join(', ')} WHERE position_id = ?`;
    await this.pool().execute(sql, values);
    return this.findById(id);
  }

  // Delete a position
  async deletePositions(id: number) {
    const [res] = await this.pool().execute<OkPacket>('DELETE FROM positions WHERE position_id = ?', [id]);
    if (res.affectedRows === 0) {
      throw new NotFoundException(`Position with ID ${id} not found`);
    }
    return true;
  }
}