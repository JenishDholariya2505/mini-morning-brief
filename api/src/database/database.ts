import { Injectable, Logger, OnApplicationShutdown } from '@nestjs/common';
import { attachDatabasePool } from '@vercel/functions';
import pg from 'pg';

@Injectable()
export class Database implements OnApplicationShutdown {
  private readonly logger = new Logger(Database.name);
  private readonly pool: pg.Pool;

  constructor() {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error('DATABASE_URL is not set');

    this.pool = new pg.Pool({
      connectionString,
      max: 5,
      // Fail with an error instead of leaving a request waiting forever.
      connectionTimeoutMillis: 5_000,
      query_timeout: 5_000,
    });
    // Vercel pauses idle servers. This closes idle connections before a pause,
    // so a later request never gets a dead one. It does nothing elsewhere.
    attachDatabasePool(this.pool);
    // Hosted databases close idle connections. Without a listener, that error
    // would stop the whole process.
    this.pool.on('error', (error) => this.logger.warn(error.message));
  }

  async query<Row extends pg.QueryResultRow>(
    sql: string,
    params: unknown[] = [],
  ): Promise<Row[]> {
    const result = await this.pool.query<Row>(sql, params);
    return result.rows;
  }

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}
