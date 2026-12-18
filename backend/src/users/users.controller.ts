import { Body, Controller, Get, Post, Put, Req, Res, Header } from '@nestjs/common';
import type { Request, Response } from 'express';
import { adminEmail, newUser, setPassword, matches, demoUser } from './account';
import { check, updateGoals, Goals, validDate } from '../shared/database/models';
import { DatabaseService } from '../shared/database/database.service';
import { UsersService } from './users.service';

interface PasswordChange {
  current: string;
  password: string;
  confirm: string;
}

interface Login {
  email: string;
  password: string;
}

interface Registration extends Login {
  confirm: string;
  name: string;
}

function checkPassword(password: string, confirm: string, minimum: number) {
  check(
    typeof password === 'string' && password.length >= minimum && password.length <= 128,
    'Длина пароля должна быть от ' + minimum + ' до 128 символов',
  );
  check(password === confirm, 'Пароли не совпадают');
}

@Controller('api/users')
export class UsersController {
  constructor(
    private db: DatabaseService,
    private users: UsersService,
  ) {}

  @Get('me')
  @Header('Cache-Control', 'no-store')
  me(@Req() req: Request) {
    return this.users.me(req);
  }

  @Post('register')
  async register(
    @Body() data: Registration,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const email = data?.email;
    const name = data?.name;
    check(
      typeof email === 'string' && email.length <= 150 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
      'Проверьте адрес электронной почты',
    );
    check(email.toLowerCase() !== adminEmail, 'Этот адрес зарезервирован');
    check(typeof name === 'string' && name.trim() && name.length <= 40, 'Введите имя');
    checkPassword(data.password, data.confirm, 8);

    const user = newUser(name.trim(), email.toLowerCase());
    setPassword(user, data.password);
    await this.db.create(user);
    return this.users.start(req, res, user);
  }

  @Post('login')
  async login(@Body() data: Login, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    check(
      typeof data?.email === 'string' &&
        typeof data.password === 'string' &&
        data.password.length <= 128,
    );

    const email = data.email.toLowerCase();
    const user = await this.db.find(email);
    check(user && matches(user, data.password), 'Неверный адрес или пароль');
    return this.users.start(req, res, user);
  }

  @Put('password')
  async password(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Body() data: PasswordChange,
  ) {
    check(typeof data?.current === 'string' && data.current.length <= 128);
    checkPassword(data.password, data.confirm, 12);
    check(data.password !== data.current, 'Новый пароль должен отличаться от текущего');
    const user = await this.users.changePassword(req, data.current, data.password);
    return this.users.start(req, res, user);
  }

  @Post('demo')
  demo(@Body('date') date: string, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    check(validDate(date));
    const user = demoUser(date);
    return this.users.start(req, res, user);
  }

  @Put('goals')
  goals(@Req() req: Request, @Body() data: Goals) {
    return this.users.change(req, (user) => {
      check(data);
      updateGoals(user, data, data.preset);
    });
  }

  @Post('logout')
  logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    this.users.end(req);
    res.clearCookie('nutri', { path: '/' });
    return {};
  }
}
