import { ConflictException, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { TransactionType } from '@prisma/client';
import { UsersRepository } from 'src/shared/database/repositories/users.repository';
import { hash } from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async create(createUserDto: CreateUserDto) {
    const emailTaken = await this.usersRepository.findUnique({
      where: { email: createUserDto.email },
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
    const hashedPassword = await hash(createUserDto.password, 12);

    const user = await this.usersRepository.create({
      data: {
        name: createUserDto.name,
        email: createUserDto.email,
        password: hashedPassword,
        categories: {
          createMany: {
            data: defaultCategories,
          },
        },
      },
    });

    return user;
  }
}
