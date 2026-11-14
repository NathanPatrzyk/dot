import { injectable } from 'inversify';
import { IUserRepository } from '@core/ports/user.repository.port.js';
import { User } from '@core/entities/user.entity.js';
import { UserListQueryDto, UserListOutputDto } from '@core/dtos/user.dto.js';
import { db } from './connection.js';

@injectable()
export class SqliteUserRepository implements IUserRepository {
  private readonly tableName = 'users';

  constructor() {
    this.initTable();
  }

  private initTable(): void {
    db.exec(`
      CREATE TABLE IF NOT EXISTS ${this.tableName} (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      
      CREATE INDEX IF NOT EXISTS idx_users_email ON ${this.tableName}(email);
      CREATE INDEX IF NOT EXISTS idx_users_created_at ON ${this.tableName}(created_at);
    `);
  }

  private rowToEntity(row: UserRow): User {
    return new User({
      id: row.id,
      email: row.email,
      name: row.name,
      passwordHash: row.password_hash,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    });
  }

  async findById(id: string): Promise<User | null> {
    const row = db.prepare(`SELECT * FROM ${this.tableName} WHERE id = ?`).get(id) as UserRow | undefined;
    return row ? this.rowToEntity(row) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const row = db.prepare(`SELECT * FROM ${this.tableName} WHERE email = ?`).get(email) as UserRow | undefined;
    return row ? this.rowToEntity(row) : null;
  }

  async findAll(query: UserListQueryDto): Promise<UserListOutputDto> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const offset = (page - 1) * limit;

    let whereClause = '';
    const params: (string | number)[] = [];

    if (query.search) {
      whereClause = 'WHERE name LIKE ? OR email LIKE ?';
      const searchTerm = `%${query.search}%`;
      params.push(searchTerm, searchTerm);
    }

    const countStmt = db.prepare(`SELECT COUNT(*) as total FROM ${this.tableName} ${whereClause}`);
    const { total } = countStmt.get(...params) as { total: number };

    const selectStmt = db.prepare(
      `SELECT * FROM ${this.tableName} ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`
    );
    const rows = selectStmt.all(...params, limit, offset) as UserRow[];

    return {
      data: rows.map(this.rowToEntity).map((u: User) => u.toPublic()),
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  async create(user: User): Promise<User> {
    const stmt = db.prepare(`
      INSERT INTO ${this.tableName} (id, email, name, password_hash, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    stmt.run(
      user.id,
      user.email,
      user.name,
      user.passwordHash,
      user.createdAt.toISOString(),
      user.updatedAt.toISOString()
    );
    return user;
  }

  async update(id: string, data: Partial<User>): Promise<User | null> {
    const existing = await this.findById(id);
    if (!existing) return null;

    const fields: string[] = [];
    const values: (string | Date)[] = [];

    if (data.email !== undefined) {
      fields.push('email = ?');
      values.push(data.email);
    }
    if (data.name !== undefined) {
      fields.push('name = ?');
      values.push(data.name);
    }
    if (data.passwordHash !== undefined) {
      fields.push('password_hash = ?');
      values.push(data.passwordHash);
    }

    if (fields.length === 0) return existing;

    fields.push('updated_at = ?');
    values.push(new Date().toISOString());
    values.push(id);

    db.prepare(`UPDATE ${this.tableName} SET ${fields.join(', ')} WHERE id = ?`).run(...values);

    return this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    const result = db.prepare(`DELETE FROM ${this.tableName} WHERE id = ?`).run(id);
    return result.changes > 0;
  }

  async exists(id: string): Promise<boolean> {
    const row = db.prepare(`SELECT 1 FROM ${this.tableName} WHERE id = ?`).get(id);
    return !!row;
  }
}

interface UserRow {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  created_at: string;
  updated_at: string;
}