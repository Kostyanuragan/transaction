import { EventNameEnum } from './kafka.interface';
import { KafkaOptions, Transport } from '@nestjs/microservices';
import { Kafka } from 'kafkajs';
export function kafkaOptionsFactory(): KafkaOptions {
  return {
    transport: Transport.KAFKA,
    options: {
      client: {
        clientId: process.env.KAFKA_CLIENT_ID,
        brokers: process.env.KAFKA_CLIENT_BROKERS!.split(','),
      },
      consumer: { groupId: process.env.KAFKA_CONSUMER_GROUP_ID! },
      subscribe: { fromBeginning: true },
    },
  };
}
export async function ensureTopics() {
  const admin = new Kafka(kafkaOptionsFactory().options!.client!).admin();
  await admin.connect();
  try {
    const topic = EventNameEnum.BalanceChanged;
    if (!(await admin.listTopics()).includes(topic)) {
      await admin.createTopics({
        waitForLeaders: true,
        topics: [{ topic, numPartitions: 1, replicationFactor: 1 }],
      });
    }
  } finally {
    await admin.disconnect();
  }
}
