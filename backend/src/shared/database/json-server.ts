import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  renameSync,
  copyFileSync,
  constants,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import type { AddressInfo } from 'node:net';
import type { Express, RequestHandler } from 'express';

const jsonServer: { create(): Express; router(path: string): RequestHandler } = require('json-server');
const file = resolve(process.env.NUTRI_DB || join(__dirname, '../../../data/db.json'));
const token = process.env.NUTRI_KEY;
if (!token || !process.send) throw new Error('Запустите проект через npm start');
process.on('disconnect', () => process.exit(0));

function prepare() {
  mkdirSync(dirname(file), { recursive: true });
  if (!existsSync(file)) {
    writeFileSync(file, JSON.stringify({ users: [] }), { flag: 'wx' });
    return;
  }
  const data = JSON.parse(readFileSync(file, 'utf8'));
  if (Array.isArray(data)) {

    copyFileSync(file, file + '.legacy.json', constants.COPYFILE_EXCL);
    writeFileSync(file + '.tmp', JSON.stringify({ users: data }, null, 2));
    renameSync(file + '.tmp', file);
  } else if (!Array.isArray(data?.users)) throw new Error('В db.json отсутствует коллекция users');
}
prepare();
const app = jsonServer.create();
app.use((req, res, next) => {
  if (req.headers.authorization !== 'Bearer ' + token) {
    res.sendStatus(403);
    return;
  }
  next();
});
app.use(jsonServer.router(file));
const port = Number(process.env.JSON_PORT || 3001);
const server = app.listen(port, '127.0.0.1', () => {
  process.send?.((server.address() as AddressInfo).port);
});
server.once('error', (error: NodeJS.ErrnoException) => {
  console.error(error.code === 'EADDRINUSE' ? `Порт JSON Server ${port} уже занят.` : error.message);
  process.exit(1);
});
