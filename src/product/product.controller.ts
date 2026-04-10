import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { ProductService } from './product.service';
import { Product } from './entities/product.entity';
import { ProductDto } from './dto/product.dto';
import { JwtAuthGaurd } from 'src/auth/gaurds/jwt.auth.gaurd';
import { RoleGaurd } from 'src/auth/gaurds/roles.gaurd';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { UserRole } from 'src/auth/entities/user.entity';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';

@Controller('product')
export class ProductController {
    constructor(private readonly productService: ProductService) { }
    @Get()
    @HttpCode(HttpStatus.OK)
    findAll() {
        return this.productService.finAll()
    }

    @UseGuards(JwtAuthGaurd, RoleGaurd)
    @Roles(UserRole.ADMIN)
    @Post()
    @HttpCode(HttpStatus.CREATED)
    create(@Body() createProduct: ProductDto, @CurrentUser() user: any) {
        return this.productService.create(createProduct, user)
    }
}
