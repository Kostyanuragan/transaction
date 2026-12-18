import {
  IsEnum,
  IsUUID,
  Matches,
  IsInt,
  Min,
  IsOptional,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { TransactionType, TransactionStatus } from '../transaction.types';
const list = () =>
  Transform(({ value }) => (Array.isArray(value) ? value : [value]));
export class GetTransactionsFilterDto {
  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @list()
  @IsUUID('4', { each: true })
  userIds?: string[];
  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @list()
  @IsUUID('4', { each: true })
  ids?: string[];
  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @list()
  @Matches(/^-?\d+$/, { each: true })
  amounts?: string[];
  @ApiPropertyOptional({ enum: TransactionType })
  @IsOptional()
  @IsEnum(TransactionType)
  type?: TransactionType;
  @ApiPropertyOptional({ enum: TransactionStatus })
  @IsOptional()
  @IsEnum(TransactionStatus)
  status?: TransactionStatus;
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  take?: number;
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  skip?: number;
}
