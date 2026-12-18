import { ApiProperty } from '@nestjs/swagger';
import { TransactionType, TransactionStatus } from '../transaction.types';
export class TransactionDto {
  @ApiProperty() id: string;
  @ApiProperty() userId: string;
  @ApiProperty() amount: string;
  @ApiProperty({ enum: TransactionType }) type: TransactionType;
  @ApiProperty({ enum: TransactionStatus }) status: TransactionStatus;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}
export class TransactionListDto {
  @ApiProperty({ type: [TransactionDto] }) items: TransactionDto[];
  @ApiProperty() total: number;
}
