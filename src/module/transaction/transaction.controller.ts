import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { ApiOkResponse } from '@nestjs/swagger';
import {
  EventNameEnum,
  type EventBalanceChangedData,
} from '../../config/kafka/kafka.interface';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { GetTransactionsFilterDto } from './dto/get-transactions-filter.dto';
import { TransactionDto, TransactionListDto } from './dto/transaction.dto';
import { TransactionService } from './transaction.service';
@Controller()
export class TransactionController {
  constructor(private readonly service: TransactionService) {}
  @Post() create(@Body() dto: CreateTransactionDto) {
    return this.service.create(dto);
  }
  @Get(':id') @ApiOkResponse({ type: TransactionDto }) getOne(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.getTransaction(id);
  }
  @Get() @ApiOkResponse({ type: TransactionListDto }) getTransactions(
    @Query() query: GetTransactionsFilterDto,
  ) {
    return this.service.getTransactions(query);
  }
  @EventPattern(EventNameEnum.BalanceChanged)
  handleBalanceChanged(@Payload() data: EventBalanceChangedData) {
    return this.service.updateStatus(data);
  }
}
