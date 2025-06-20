import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateBankAccountDto } from './dto/create-bank-account.dto';
import { UpdateBankAccountDto } from './dto/update-bank-account.dto';
import { BankAccountsRepository } from 'src/shared/database/repositories/bank-accounts.repository';

@Injectable()
export class BankAccountsService {
  constructor(
    private readonly bankAcocuntsRepository: BankAccountsRepository,
  ) {}

  async create(userId: string, createBankAccountDto: CreateBankAccountDto) {
    const { color, initialBalance, type, name } = createBankAccountDto;
    return this.bankAcocuntsRepository.create({
      data: {
        color,
        initialBalance,
        type,
        name,
        userId,
      },
    });
  }

  async findAllByUserId(userId: string) {
    return this.bankAcocuntsRepository.findMany({ where: { userId } });
  }

  async update(
    userId: string,
    bankAccountId: string,
    updateBankAccountDto: UpdateBankAccountDto,
  ) {
    const bankAccount = await this.bankAcocuntsRepository.findFirst({
      where: {
        id: bankAccountId,
        userId,
      },
    });

    if (!bankAccount) throw new NotFoundException('Bank account not found.');

    const { color, initialBalance, name, type } = updateBankAccountDto;
    return this.bankAcocuntsRepository.update({
      where: {
        id: bankAccountId,
      },
      data: {
        color,
        initialBalance,
        name,
        type,
      },
    });
  }

  remove(id: number) {
    return `This action removes a #${id} bankAccount`;
  }
}
