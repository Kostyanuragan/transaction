import { MigrationInterface, QueryRunner } from 'typeorm';
export class AddTransaction1692000000000 implements MigrationInterface {
  async up(r: QueryRunner) {
    await r.query(`CREATE TYPE transaction_type_enum AS ENUM ('WITHDRAWL','DEPOSIT','TRANSFER');
CREATE TYPE transaction_status_enum AS ENUM ('IN_PROGRESS','COMPLETED','FAILED');
CREATE TABLE "transaction" (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),"userId" uuid NOT NULL,amount varchar NOT NULL,type transaction_type_enum NOT NULL,status transaction_status_enum NOT NULL DEFAULT 'IN_PROGRESS',created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now())`);
  }
  async down(r: QueryRunner) {
    await r.query(
      'DROP TABLE "transaction";DROP TYPE transaction_type_enum;DROP TYPE transaction_status_enum',
    );
  }
}
