import { db } from './connection.js';
import { User } from '@core/entities/user.entity.js';

export function seedDatabase(): void {
  console.log('Seeding database...');

  const users: User[] = [
    User.create({
      email: 'admin@example.com',
      name: 'Admin User',
      passwordHash: '$2b$10$hashedpassword1',
    }),
    User.create({
      email: 'john@example.com',
      name: 'John Doe',
      passwordHash: '$2b$10$hashedpassword2',
    }),
    User.create({
      email: 'jane@example.com',
      name: 'Jane Smith',
      passwordHash: '$2b$10$hashedpassword3',
    }),
  ];

  const stmt = db.prepare(`
    INSERT OR IGNORE INTO users (id, email, name, password_hash, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const insertMany = db.transaction((users: User[]) => {
    for (const user of users) {
      stmt.run(
        user.id,
        user.email,
        user.name,
        user.passwordHash,
        user.createdAt.toISOString(),
        user.updatedAt.toISOString()
      );
    }
  });

  insertMany(users);

  console.log(`Seeded ${users.length} users`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase();
}