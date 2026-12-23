import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();
  await app.listen(process.env.PORT ?? 3001);
}

// Not awaited: Vercel finishes loading this file before the server can listen,
// so a top-level await here would block every request.
void bootstrap();
