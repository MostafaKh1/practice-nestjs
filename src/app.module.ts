import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';
import { ConfigModule } from '@nestjs/config';
import Joi, * as joi from "joi"
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductModule } from './product/product.module';
import { Product } from './product/entities/product.entity';
import { AuthModule } from './auth/auth.module';
import { User } from './auth/entities/user.entity';
import { ThrottlerModule } from '@nestjs/throttler';
import { CacheModule } from '@nestjs/cache-manager';
import { FileUploadModule } from './file-upload/file-upload.module';
import { File } from './file-upload/entities/file.entity';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 7,
      },
    ]),

    ConfigModule.forRoot({
      isGlobal: true,

    }),

    CacheModule.register({
      isGlobal: true,
      ttl: 60000,
      max: 100,
    }),
    TypeOrmModule.forRoot({
      type: "postgres",
      host: "localhost",
      port: 5433,
      username: 'postgres',
      password: '1234',
      database: 'nestjs-pro',
      entities: [Product, User, File],
      synchronize: true
    }),

    UserModule, ProductModule, AuthModule, FileUploadModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
