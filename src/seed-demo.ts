import { hash } from 'bcryptjs';
import dataSource from './data-source.js';
import { Role, User } from './entities.js';

const email = 'admin@example.test';
const password = process.env.DEMO_ADMIN_PASSWORD ?? 'DemoAdmin123!';

if (process.env.NODE_ENV === 'production') {
  throw new Error('Demo account seeding is disabled when NODE_ENV=production');
}

try {
  await dataSource.initialize();
  const users = dataSource.getRepository(User);
  let admin = await users.findOneBy({ email });
  if (admin && admin.role !== Role.Admin) {
    throw new Error(`${email} exists but is not an administrator; refusing to modify it`);
  }
  if (!admin) {
    admin = users.create({
      name: 'Demo Administrator',
      email,
      passwordHash: await hash(password, 12),
      role: Role.Admin,
      available: false,
      phone: null,
      licenseNumber: null,
    });
  } else {
    admin.passwordHash = await hash(password, 12);
  }
  await users.save(admin);
  process.stdout.write(`Demo admin is ready: ${email}\n`);
  process.stdout.write('Demo password is the documented example password; use only on a local demo database.\n');
} finally {
  if (dataSource.isInitialized) await dataSource.destroy();
}
