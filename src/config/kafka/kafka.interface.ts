export enum TransactionType {
  WITHDRAWL = 'WITHDRAWL',
  DEPOSIT = 'DEPOSIT',
  TRANSFER = 'TRANSFER',
}
export enum EventNameEnum {
  TransactionSaved = 'TransactionSaved',
  BalanceChanged = 'BalanceChanged',
}
export enum BalanceChangedStatus {
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}
export interface EventTransactionSavedData {
  userId: string;
  amount: string;
  transactionId: string;
  transactionType: TransactionType.DEPOSIT | TransactionType.WITHDRAWL;
  pair?: { transactionId: string; userId: string };
}
export interface EventBalanceChangedData {
  transactionId: string;
  status: BalanceChangedStatus;
}
export type KafkaEvent =
  | {
      eventName: EventNameEnum.TransactionSaved;
      data: EventTransactionSavedData;
    }
  | { eventName: EventNameEnum.BalanceChanged; data: EventBalanceChangedData };
