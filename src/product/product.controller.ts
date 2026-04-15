import { Body, Controller, Get, HttpCode, HttpStatus, Post, Query, UseGuards } from '@nestjs/common';
import { ProductService } from './product.service';
import { Product } from './entities/product.entity';
import { ProductDto } from './dto/product.dto';
import { JwtAuthGaurd } from 'src/auth/gaurds/jwt.auth.gaurd';
import { RoleGaurd } from 'src/auth/gaurds/roles.gaurd';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { UserRole } from 'src/auth/entities/user.entity';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { FindProductQueryDto } from './dto/find-product.dto';
import { PaginationResponse } from 'src/common/interface/pagination-response.interface';

@Controller('product')
export class ProductController {
    constructor(private readonly productService: ProductService) { }
    @Get()
    @HttpCode(HttpStatus.OK)
    findAll(@Query() query: FindProductQueryDto): Promise<PaginationResponse<Product>> {
        return this.productService.finAll(query)
    }

    @UseGuards(JwtAuthGaurd, RoleGaurd)
    @Roles(UserRole.ADMIN)
    @Post()
    @HttpCode(HttpStatus.CREATED)
    create(@Body() createProduct: ProductDto, @CurrentUser() user: any) {
        return this.productService.create(createProduct, user)
    }
}
