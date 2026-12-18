import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { KafkaService } from '../../config/kafka/kafka.service';
import {
  EventNameEnum,
  EventBalanceChangedData,
  BalanceChangedStatus,
  EventTransactionSavedData,
} from '../../config/kafka/kafka.interface';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { GetTransactionsFilterDto } from './dto/get-transactions-filter.dto';
import { TransactionRepository } from './transaction.repository';
import { TransactionType, TransactionStatus } from './transaction.types';
@Injectable()
export class TransactionService {
  constructor(
    private readonly repo: TransactionRepository,
    private readonly kafka: KafkaService,
  ) {}
  private publish(data: EventTransactionSavedData) {
    return this.kafka.produce({
      eventName: EventNameEnum.TransactionSaved,
      data,
    });
  }
  async create(dto: CreateTransactionDto) {
    const { userId, amount, transactionType: type, recipient } = dto;
    if (type === TransactionType.TRANSFER) {
      if (!recipient || recipient.toLowerCase() === userId.toLowerCase())
        throw new BadRequestException('A different recipient is required');
      return this.createTransferTransaction(userId, recipient, amount);
    }
    if (recipient)
      throw new BadRequestException('Recipient is only valid for transfers');
    const [row] = await this.repo.createTransaction([{ userId, amount, type }]);
    await this.publish({
      transactionId: row.id,
      userId: row.userId,
      amount,
      transactionType: type,
    });
  }
  private async createTransferTransaction(
    userId: string,
    recipient: string,
    amount: string,
  ) {
    const type = TransactionType.TRANSFER;
    const [debit, credit] = await this.repo.createTransaction([
      { userId, amount: '-' + amount, type },
      { userId: recipient, amount, type },
    ]);
    await this.publish({
      transactionId: debit.id,
      userId: debit.userId,
      amount,
      transactionType: TransactionType.WITHDRAWL,
      pair: { transactionId: credit.id, userId: credit.userId },
    });
    await this.publish({
      transactionId: credit.id,
      userId: credit.userId,
      amount,
      transactionType: TransactionType.DEPOSIT,
      pair: { transactionId: debit.id, userId: debit.userId },
    });
  }
  async getTransaction(id: string) {
    const row = await this.repo.findById(id);
    if (!row) throw new NotFoundException();
    return row;
  }
  getTransactions(params: GetTransactionsFilterDto) {
    return this.repo.findByParams(params);
  }
  updateStatus({ transactionId, status }: EventBalanceChangedData) {
    return this.repo.updateStatus(
      transactionId,
      status === BalanceChangedStatus.COMPLETED
        ? TransactionStatus.COMPLETED
        : TransactionStatus.FAILED,
    );
  }
}
