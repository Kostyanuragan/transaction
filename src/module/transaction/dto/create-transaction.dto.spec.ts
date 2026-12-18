import { validate } from 'class-validator';
import { randomUUID } from 'node:crypto';
import { CreateTransactionDto } from './create-transaction.dto';
it('requires a recipient and positive integer kopecks for a transfer', async () => {
  const dto = Object.assign(new CreateTransactionDto(), {
    userId: randomUUID(),
    amount: '1.2',
    transactionType: 'TRANSFER',
  });
  expect((await validate(dto)).map((e) => e.property).sort()).toEqual([
    'amount',
    'recipient',
  ]);
  dto.amount = '120';
  dto.recipient = randomUUID();
  expect(await validate(dto)).toHaveLength(0);
});
