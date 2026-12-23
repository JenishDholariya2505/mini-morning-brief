import { Injectable, Logger, OnApplicationShutdown } from '@nestjs/common';
import pg from 'pg';

@Injectable()
export class Database implements OnApplicationShutdown {
  private readonly logger = new Logger(Database.name);
  private readonly pool: pg.Pool;

  constructor() {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error('DATABASE_URL is not set');

    this.pool = new pg.Pool({ connectionString, max: 5 });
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
