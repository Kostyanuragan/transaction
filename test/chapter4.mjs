import { Kafka } from 'kafkajs';
import { config } from 'dotenv';
config({ path: new URL('../.env', import.meta.url) });
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { setTimeout as wait } from 'node:timers/promises';
const users =
  (process.env.TEST_ACCOUNT || 'http://localhost:9000/api/account') +
  '/v1/user';
const tx =
  (process.env.TEST_TRANSACTION || 'http://localhost:9002/api/transaction') +
  '/v1';
async function call(
  url,
  method = 'GET',
  body,
  status = method === 'POST' ? 201 : 200,
) {
  const res = await fetch(url, {
    method,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  assert.equal(
    res.status,
    status,
    method + ' ' + url + ' ' + text.slice(0, 200),
  );
  return text && JSON.parse(text);
}
const cleanup = new Set();
async function create() {
  const login = randomUUID().slice(0, 18);
  await call(users, 'POST', {
    login,
    phone: randomUUID().slice(0, 18),
    email: login + '@example.com',
    firstName: 'Test',
    lastName: 'Test',
    middleName: 'Test',
    password: randomUUID(),
  });
  const { items } = await call(users + '?login=' + login);
  cleanup.add(items[0].userId);
  return items[0].userId;
}
async function outcome(userId, amount, status) {
  const url = tx + '?userIds=' + userId + '&amounts=' + amount;
  for (let n = 0; n < 100; n++) {
    const { items } = await call(url);
    if (items.length && items[0].status !== 'IN_PROGRESS') {
      assert.equal(items[0].status, status);
      assert.deepEqual(await call(tx + '/' + items[0].id), items[0]);
      return items[0];
    }
    await wait(150);
  }
  throw Error('Missing final status: ' + url);
}
try {
  const userId = await create(),
    recipient = await create();
  const balance = async (id) => (await call(users + '/' + id)).balance;
  assert.equal(await balance(userId), '0');
  await call(
    tx,
    'POST',
    { userId, amount: '-10', transactionType: 'DEPOSIT' },
    400,
  );
  await call(
    tx,
    'POST',
    { userId, amount: '10', transactionType: 'TRANSFER' },
    400,
  );
  await call(tx, 'POST', {
    userId,
    amount: '1000',
    transactionType: 'DEPOSIT',
  });
  const deposit = await outcome(userId, '1000', 'COMPLETED');
  const producer = new Kafka({
    brokers: process.env.KAFKA_CLIENT_BROKERS.split(','),
  }).producer();
  await producer.connect();
  try {
    // The next withdrawal in the same partition acts as a processing barrier.
    await producer.send({
      topic: 'TransactionSaved',
      messages: [
        {
          value: JSON.stringify({
            transactionId: deposit.id,
            userId,
            amount: '1000',
            transactionType: 'DEPOSIT',
          }),
        },
      ],
    });
  } finally {
    await producer.disconnect();
  }
  assert.equal(await balance(userId), '1000');
  await call(tx, 'POST', {
    userId,
    amount: '100',
    transactionType: 'WITHDRAWL',
  });
  await outcome(userId, '100', 'COMPLETED');
  assert.equal(await balance(userId), '900');
  for (const [amount, status] of [
    ['300', 'COMPLETED'],
    ['700', 'FAILED'],
  ]) {
    await call(tx, 'POST', {
      userId,
      recipient,
      amount,
      transactionType: 'TRANSFER',
    });
    await outcome(userId, '-' + amount, status);
    await outcome(recipient, amount, status);
    assert.equal(await balance(userId), '600');
    assert.equal(await balance(recipient), '300');
  }
  const filtered = await call(
    tx + '?userIds=' + userId + '&type=TRANSFER&status=FAILED&take=1&skip=0',
  );
  assert.equal(filtered.total, 1);
  assert.equal(filtered.items[0].amount, '-700');
  await call(
    users + '/balance',
    'POST',
    { userId: recipient, amount: '301', transactionType: 'WITHDRAWL' },
    409,
  );
  await call(users + '/balance', 'POST', {
    userId: recipient,
    amount: '5',
    transactionType: 'DEPOSIT',
  });
  assert.equal(await balance(recipient), '305');
  await call(users + '/' + recipient, 'DELETE');
  cleanup.delete(recipient);
  await call(users + '/' + recipient, 'GET', undefined, 404);
  await call(tx, 'POST', {
    userId,
    recipient,
    amount: '123',
    transactionType: 'TRANSFER',
  });
  await outcome(userId, '-123', 'FAILED');
  await outcome(recipient, '123', 'FAILED');
  assert.equal(await balance(userId), '600');
  assert.equal((await call(tx + '?userIds=' + recipient)).total, 3);
  console.log(
    'Chapter 4 OK: deposit, withdrawal, transfers, filters, soft delete',
  );
} finally {
  for (const id of cleanup) await call(users + '/' + id, 'DELETE');
}
