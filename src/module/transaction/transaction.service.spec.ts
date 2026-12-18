import { Test } from '@nestjs/testing';
import { TransactionService } from './transaction.service';
import { TransactionRepository } from './transaction.repository';
import { KafkaService } from '../../config/kafka/kafka.service';
import {
  TransactionType,
  EventNameEnum,
} from '../../config/kafka/kafka.interface';

describe('TransactionService.create', () => {
  it('saves a deposit and publishes its persisted identifier', async () => {
    const row = {
      id: 'id',
      userId: 'userId',
      amount: '100',
      type: TransactionType.DEPOSIT,
    };
    const createTransaction = jest.fn().mockResolvedValue([row]);
    const produce = jest.fn().mockResolvedValue(undefined);
    const moduleRef = await Test.createTestingModule({
      providers: [
        TransactionService,
        { provide: TransactionRepository, useValue: { createTransaction } },
        { provide: KafkaService, useValue: { produce } },
      ],
    }).compile();
    const dto = {
      userId: row.userId,
      amount: row.amount,
      transactionType: row.type,
    };
    await moduleRef.get(TransactionService).create(dto);
    expect(createTransaction).toHaveBeenCalledWith([
      { userId: row.userId, amount: row.amount, type: row.type },
    ]);
    expect(produce).toHaveBeenCalledWith({
      eventName: EventNameEnum.TransactionSaved,
      data: { ...dto, transactionId: row.id },
    });
    await moduleRef.close();
  });
});
