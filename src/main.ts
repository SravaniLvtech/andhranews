import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bodyParser: true });
  app.enableCors({ origin: '*' });
  app.setGlobalPrefix('api');
  // Increase limit for file uploads
  app.use(require('express').json({ limit: '50mb' }));
  app.use(require('express').urlencoded({ limit: '50mb', extended: true }));
  await app.listen(process.env.PORT || 3005);
  console.log(`Newspaper API running on http://localhost:${process.env.PORT || 3005}/api`);
}
bootstrap();
