import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { TransactionEntity } from './entities/transaction.entity';
import { TransactionStatus } from './transaction.types';
import { GetTransactionsFilterDto } from './dto/get-transactions-filter.dto';
@Injectable()
export class TransactionRepository {
  constructor(
    @InjectRepository(TransactionEntity)
    private readonly transactions: Repository<TransactionEntity>,
  ) {}
  createTransaction(
    rows: Pick<TransactionEntity, 'amount' | 'userId' | 'type'>[],
  ) {
    // save(array) writes both legs in one PostgreSQL transaction.
    return this.transactions.save(rows);
  }
  findById(id: string) {
    return this.transactions.findOneBy({ id });
  }
  async findByParams({
    userIds,
    ids,
    type,
    status,
    amounts,
    take,
    skip,
  }: GetTransactionsFilterDto) {
    const [items, total] = await this.transactions.findAndCount({
      where: {
        ...(userIds && { userId: In(userIds) }),
        ...(ids && { id: In(ids) }),
        ...(amounts && { amount: In(amounts) }),
        ...(type && { type }),
        ...(status && { status }),
      },
      take,
      skip,
      order: { createdAt: 'DESC', id: 'ASC' },
    });
    return { items, total };
  }
  async updateStatus(id: string, status: TransactionStatus) {
    await this.transactions.update(
      { id, status: TransactionStatus.INPROGRESS },
      { status },
    );
  }
}
