import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { AbstractEntity } from '../../database/abstract.entity';
import { TransactionStatus, TransactionType } from '../transaction.types';
@Entity('transaction')
export class TransactionEntity extends AbstractEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column('uuid') userId: string;
  @Column('varchar') amount: string;
  @Column('enum', { enum: TransactionType }) type: TransactionType;
  @Column('enum', {
    enum: TransactionStatus,
    default: TransactionStatus.INPROGRESS,
  })
  status: TransactionStatus;
}
