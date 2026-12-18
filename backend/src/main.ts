import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'node:path';
import type { Request, Response, NextFunction } from 'express';
import { AppModule } from './app.module';
import { setupAdmin } from './admin/setup';
import { DatabaseService } from './shared/database/database.service';

async function bootstrap() {
  const render = process.env.RENDER === 'true';
  const password = process.env.NUTRI_ADMIN_PASSWORD;

  delete process.env.NUTRI_ADMIN_PASSWORD;
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.enableShutdownHooks();
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-NutriBalance', '1');
    if (req.path.startsWith('/api/')) res.setHeader('Cache-Control', 'no-store');
    next();
  });
  app.useStaticAssets(join(__dirname, '../../Angular/dist/browser'), { index: false });
  if (render) {

    await app.init();
    await setupAdmin(app.get(DatabaseService), password ?? '', 'render');
  }
  const port = Number(process.env['PORT'] || 3000);
  await app.listen(port, render ? '0.0.0.0' : '127.0.0.1');
  console.log('NutriBalance — ' + (process.env.RENDER_EXTERNAL_URL || (await app.getUrl())));
}
void bootstrap().catch((error: Error) => {
  console.error('Ошибка запуска NutriBalance. ' + error.message);
  process.exit(1);
});
