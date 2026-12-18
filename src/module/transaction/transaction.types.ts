export { TransactionType } from '../../config/kafka/kafka.interface';
export enum TransactionStatus {
  INPROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}
