import 'reflect-metadata';
import { randomBytes } from 'node:crypto';
import { DatabaseService } from '../shared/database/database.service';
import { adminEmail, newUser, setPassword } from '../users/account';

export async function setupAdmin(
  db: DatabaseService,
  password: string,
  mode: 'create' | 'reset' | 'render',
) {
  const account = await db.find(adminEmail);
  if (account && account.role !== 'admin')
    throw new Error('Адрес уже занят обычным аккаунтом. Права не изменены.');

  if (account) {

    if (mode === 'render') return;
    if (mode === 'create')
      throw new Error('Администратор уже создан. Для сброса пароля выполните npm run admin -- --reset');
    await db.change(account.id, (user) => {
      setPassword(user, password);
      user.temporaryPassword = true;
    });
    return;
  }

  if (password.trim().length < 12 || password.length > 128)
    throw new Error('Задайте NUTRI_ADMIN_PASSWORD длиной от 12 до 128 символов в Render.');
  const admin = newUser('Администратор', adminEmail);
  admin.role = 'admin';
  admin.temporaryPassword = mode !== 'render';
  setPassword(admin, password);
  await db.create(admin);
}

async function setupLocalAdmin() {
  const db = new DatabaseService();
  try {
    await db.onModuleInit();
    const password = randomBytes(18).toString('base64url');
    await setupAdmin(db, password, process.argv.includes('--reset') ? 'reset' : 'create');
    console.log('Логин     ' + adminEmail);
    console.log('Временный пароль     ' + password);
    console.log('После входа задайте постоянный пароль.');
  } finally {
    db.onModuleDestroy();
  }
}

if (require.main === module) {
  void setupLocalAdmin().catch((error: Error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
