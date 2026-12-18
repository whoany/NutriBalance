import { execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';

async function portInUse(port: number) {
  const probe = createServer();
  try {
    probe.listen(port, '127.0.0.1');
    await once(probe, 'listening');
    probe.close();
    return false;
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'EADDRINUSE') return true;
    throw error;
  }
}

async function start() {
  const port = Number(process.env.PORT || 3000);
  const jsonPort = Number(process.env.JSON_PORT || 3001);
  if (port && port === jsonPort) throw new Error('Для сайта и JSON Server нужны разные порты.');
  if (port && (await portInUse(port))) {
    const url = 'http://127.0.0.1:' + port;
    const site = await fetch(url, {
      method: 'HEAD',
      redirect: 'manual',
      signal: AbortSignal.timeout(1500),
    }).catch(() => null);
    if (site?.headers.get('X-NutriBalance') === '1') {
      console.log('NutriBalance уже запущен — ' + url);
      return;
    }
    throw new Error('Порт сайта ' + port + ' занят. Измените PORT.');
  }
  if (jsonPort && (await portInUse(jsonPort))) {
    throw new Error(
      'Порт JSON Server ' + jsonPort + ' занят. Задайте JSON_PORT=0 для автоматического выбора.',
    );
  }

  execFileSync(process.execPath, [process.env.npm_execpath!, 'run', 'client'], { stdio: 'inherit' });
  require('./main');
}

start().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
