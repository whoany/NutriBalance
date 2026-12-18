import 'reflect-metadata';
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

  if (account && mode === 'render' && !account.temporaryPassword) return;
  if (account && mode === 'create')
    throw new Error('Администратор уже создан. Для сброса пароля выполните npm run admin -- --reset');
  if (password.trim().length < 12 || password.length > 128)
    throw new Error('Задайте NUTRI_ADMIN_PASSWORD длиной от 12 до 128 символов.');

  if (account) {
    await db.change(account.id, (user) => {
      setPassword(user, password);
      delete user.temporaryPassword;
    });
    return;
  }

  const admin = newUser('Администратор', adminEmail);
  admin.role = 'admin';
  setPassword(admin, password);
  await db.create(admin);
}

async function setupLocalAdmin() {
  const password = process.env.NUTRI_ADMIN_PASSWORD ?? '';
  delete process.env.NUTRI_ADMIN_PASSWORD;
  const db = new DatabaseService();
  try {
    await db.onModuleInit();
    await setupAdmin(db, password, process.argv.includes('--reset') ? 'reset' : 'create');
    console.log('Логин администратора — ' + adminEmail);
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
