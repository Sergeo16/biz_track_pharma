import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT', 3000);
  const apiPrefix = configService.get<string>('API_PREFIX', 'api');

  // Global prefix
  app.setGlobalPrefix(apiPrefix);

  // CORS
  // En développement, autoriser toutes les origines pour faciliter le développement mobile
  const isDevelopment = configService.get<string>('NODE_ENV', 'development') === 'development';
  app.enableCors({
    origin: isDevelopment ? true : [
      configService.get<string>('FRONTEND_URL', 'http://localhost:5173'),
      configService.get<string>('MOBILE_APP_URL', 'http://localhost:8081'),
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Device-Id'],
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('BizTrack AI API')
    .setDescription('API documentation for BizTrack AI Platform')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('auth', 'Authentication endpoints')
    .addTag('users', 'User management')
    .addTag('companies', 'Company/tenant management')
    .addTag('products', 'Product management')
    .addTag('sales', 'Sales management')
    .addTag('subscriptions', 'Subscription management')
    .addTag('payments', 'Payment processing')
    .addTag('alerts', 'Alert system')
    .addTag('reports', 'Report generation')
    .addTag('ai', 'AI engine integration')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup(`${apiPrefix}/docs`, app, document);

  // Route racine pour /api (utiliser l'instance Express directement)
  const expressApp = app.getHttpAdapter().getInstance();
  expressApp.get(`/${apiPrefix}`, (req: any, res: any) => {
    res.json({
      message: 'BizTrack AI API',
      version: '1.0.0',
      documentation: `http://${req.get('host')}/${apiPrefix}/docs`,
      endpoints: {
        auth: `/${apiPrefix}/auth`,
        users: `/${apiPrefix}/users`,
        companies: `/${apiPrefix}/companies`,
        products: `/${apiPrefix}/products`,
        sales: `/${apiPrefix}/sales`,
        subscriptions: `/${apiPrefix}/subscriptions`,
        payments: `/${apiPrefix}/payments`,
        alerts: `/${apiPrefix}/alerts`,
        reports: `/${apiPrefix}/reports`,
        ai: `/${apiPrefix}/ai`,
      },
    });
  });

  // Écouter sur toutes les interfaces réseau (0.0.0.0) pour permettre l'accès depuis le réseau local
  await app.listen(port, '0.0.0.0');
  const host = '0.0.0.0';
  console.log(`🚀 BizTrack API is running on: http://${host}:${port}/${apiPrefix}`);
  console.log(`📚 Swagger docs: http://localhost:${port}/${apiPrefix}/docs`);
  console.log(`🌐 Accessible depuis le réseau local sur: http://192.168.100.13:${port}/${apiPrefix}`);
}

bootstrap();
