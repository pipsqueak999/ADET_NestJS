/* 
  Age Restrition: User trying to create an account that has an age under 13 will be restricted and will receive a warning.
*/

import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RowDataPacket, OkPacket } from 'mysql2';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(private db: DatabaseService) {}

  private pool = () => this.db.getPool();

  async createUser(
    username: string, 
    password: string, 
    fullname: string,
    age: number,
    role = 'user') {
    // Restriction for users under 13
    if (age < 13) {
      throw new BadRequestException('Users under 13 are not allowed to create an account.');
    }
    const hashed = await bcrypt.hash(password, 10);
    const [result] = await this.pool().execute<OkPacket>(
      'INSERT INTO users (username, password, fullname, age, role) VALUES (?, ?, ?, ?, ?)',
      [username, hashed, fullname, age, role],
    );
    return { id: result.insertId, username, fullname, age, role };
  }

  async findByUsername(username: string) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT id, username, password, fullname, age, role, refresh_token FROM users WHERE username = ?',
      [username],
    );
    return rows[0];
  }

  async findById(id: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT id, username, fullname, age, role, created_at FROM users WHERE id = ?',
      [id],
    );
    return rows[0];
  }

  async getAll() {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT id, username, fullname, age, role, created_at FROM users',
    );
    return rows;
  }

  async updateUser(id: number, partial: { username?: string; password?: string; fullname: string; age: number; role?: string }) {
    const fields: string[] = [];
    const values: string[] = [];
    if (partial.username) {
      fields.push('username = ?');
      values.push(partial.username);
    }
    if (partial.password) {
      const hashed = await bcrypt.hash(partial.password, 10);
      fields.push('password = ?');
      values.push(hashed);
    }
    if (partial.fullname) {
      fields.push('fullname = ?');
      values.push(partial.fullname);
    }
    if (partial.age) {
      fields.push('age = ?');
      values.push(partial.age.toString());
    }
    if (partial.role) {
      fields.push('role = ?');
      values.push(partial.role);
    }
    if (values.length === 0) return await this.findById(id);
    values.push(id.toString());
    const sql = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
    await this.pool().execute(sql, values);
    return this.findById(id);
  }

  async deleteUser(id: number) {
    const [res] = await this.pool().execute<OkPacket>('DELETE FROM users WHERE id = ?', [id]);
    return res.affectedRows > 0;
  }

  async setRefreshToken(id: number, refreshToken: string | null) {
    await this.pool().execute('UPDATE users SET refresh_token = ? WHERE id = ?', [refreshToken, id]);
  }

  async findByRefreshToken(refreshToken: string) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT id, username, fullname, age, role FROM users WHERE refresh_token = ?',
      [refreshToken],
    );
    return rows[0];
  }
}