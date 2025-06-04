import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersRepository } from 'src/shared/database/repositories/users.repository';
import { compare, hash } from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { TransactionType } from '@prisma/client';
import { SignupDto } from './dto/signup';
import { SigninDto } from './dto/signin';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly jwtService: JwtService,
  ) {}

  async signup(signupDto: SignupDto) {
    const emailTaken = await this.usersRepository.findUnique({
      where: { email: signupDto.email },
      select: { id: true },
    });

    if (emailTaken) throw new ConflictException('Email has been taken.');

    const defaultCategories = [
      { name: 'Salário', icon: 'travel', type: TransactionType.INCOME },
      { name: 'Freelance', icon: 'freelance', type: TransactionType.INCOME },
      { name: 'Outro', icon: 'other', type: TransactionType.INCOME },
      { name: 'Casa', icon: 'home', type: TransactionType.EXPENSE },
      { name: 'Alimentação', icon: 'food', type: TransactionType.EXPENSE },
      { name: 'Educação', icon: 'education', type: TransactionType.EXPENSE },
      { name: 'Lazer', icon: 'fun', type: TransactionType.EXPENSE },
      { name: 'Mercado', icon: 'grocery', type: TransactionType.EXPENSE },
      { name: 'Roupas', icon: 'clothes', type: TransactionType.EXPENSE },
      { name: 'Transporte', icon: 'transport', type: TransactionType.EXPENSE },
      { name: 'Viagem', icon: 'travel', type: TransactionType.EXPENSE },
    ];
    const hashedPassword = await hash(signupDto.password, 12);

    const user = await this.usersRepository.create({
      data: {
        name: signupDto.name,
        email: signupDto.email,
        password: hashedPassword,
        categories: {
          createMany: {
            data: defaultCategories,
          },
        },
      },
    });

    const acessToken = await this.generateAcessToken(user.id);
    return { acessToken };
  }

  async signin(signinDto: SigninDto) {
    const { email, password } = signinDto;
    const user = await this.usersRepository.findUnique({
      where: { email },
    });
    if (!user) throw new UnauthorizedException('Invalid credentials.');

    const isPasswordValid = await compare(password, user.password);
    if (!isPasswordValid)
      throw new UnauthorizedException('Invalid credentials.');
    const acessToken = await this.generateAcessToken(user.id);
    return { acessToken };
  }

  private generateAcessToken(userId: string) {
    return this.jwtService.signAsync({ sub: userId });
  }
}
