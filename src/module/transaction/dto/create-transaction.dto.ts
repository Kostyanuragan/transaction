import { IsEnum, IsUUID, Matches, IsString, ValidateIf } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TransactionType } from '../transaction.types';
export class CreateTransactionDto {
  @ApiProperty() @IsUUID() userId: string;
  @ApiProperty({ example: '50000', description: 'Amount in kopecks' })
  @IsString()
  @Matches(/^[1-9]\d{0,17}$/)
  amount: string;
  @ApiProperty({ enum: TransactionType })
  @IsEnum(TransactionType)
  transactionType: TransactionType;
  @ApiPropertyOptional()
  @ValidateIf(
    (dto: CreateTransactionDto) =>
      dto.transactionType === TransactionType.TRANSFER ||
      dto.recipient !== undefined,
  )
  @IsUUID()
  recipient?: string;
}
