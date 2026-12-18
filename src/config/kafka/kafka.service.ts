import { Inject, Injectable } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { lastValueFrom } from 'rxjs';
import { KAFKA_CLIENT } from './kafka.constant';
import { KafkaEvent } from './kafka.interface';
@Injectable()
export class KafkaService {
  constructor(@Inject(KAFKA_CLIENT) private readonly client: ClientKafka) {}
  async produce({ eventName, data }: KafkaEvent) {
    await lastValueFrom(this.client.emit(eventName, data));
  }
}
