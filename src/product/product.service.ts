import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { Repository } from 'typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { FindProductQueryDto } from './dto/find-product.dto';
import { PaginationResponse } from 'src/common/interface/pagination-response.interface';
import type { Cache } from 'cache-manager';

@Injectable()
export class ProductService {

    private productListCacheKeys: Set<string> = new Set()
    constructor(
        @InjectRepository(Product)
        private productRepositry: Repository<Product>,
        @Inject(CACHE_MANAGER) private cacheManager: Cache
    ) { }

    private generateProductListCacheKey(query: FindProductQueryDto): string {
        const { limit = 10, page = 1, title } = query

        return `product_list_page${page}_limit${limit}_title${title || 'all'}`
    }


    private async invlalidateProductListCache() {
        for (const key of this.productListCacheKeys) {
            await this.cacheManager.del(key)
        }
        this.productListCacheKeys.clear()
    }


    async finAll(query: FindProductQueryDto): Promise<PaginationResponse<Product>> {
        const cacheKey = this.generateProductListCacheKey(query)

        this.productListCacheKeys.add(cacheKey)

        const getCachedData = await this.cacheManager.get<PaginationResponse<Product>>(cacheKey);

        if (getCachedData) {
            console.log(`cache hit product ------ ${cacheKey}`)
            return getCachedData
        } else {
            console.log('cache miss product ------')
            const { limit = 10, page = 1, title } = query

            const skip = (page - 1) * limit

            const queryBuilder = await this.productRepositry.createQueryBuilder('product').select(['product.id', 'product.title', 'product.price', 'product.description']).skip(skip).take(limit)

            if (title) {
                queryBuilder.andWhere('product.title ILIKE :title', { title: `%${title}` })

            }
            const [products, totalItems] = await queryBuilder.getManyAndCount()

            const totalPages = Math.ceil(totalItems / limit)


            const responseReuslt = {
                items: products,
                meta: {
                    currentPage: page,
                    itemsPerPage: limit,
                    totalItems,
                    totalPages,
                    hasPreviousPage: page > 1,
                    hasNextPage: page < totalPages
                }
            }

            await this.cacheManager.set(cacheKey, responseReuslt, 30000)

            return responseReuslt
        }

    }

    async findById(id: number): Promise<Product> {
        const cacheKey = `product_${id}`

        const cachedProduct = await this.cacheManager.get<Product>(cacheKey)

        if (cachedProduct) {
            console.log(`cache hit product ------ ${cacheKey}`)
            return cachedProduct
        } else {
            console.log('cache miss product ------')
            const product = await this.productRepositry.findOneBy({ id })
            if (!product) {
                throw new Error("Product not found")
            }
            await this.cacheManager.set(cacheKey, product, 30000)
            return product

        }

    }

    async create(createProduct: Omit<Product, 'id' | 'createdBy'>, user: any): Promise<Product> {
        const product = this.productRepositry.create({
            ...createProduct,
            createdBy: user.id
        });
        this.invlalidateProductListCache()
        return this.productRepositry.save(product, { reload: true })
    }

    async update(id: number, updateProduct: Product): Promise<Product> {
        const product = await this.productRepositry.findOneBy({ id })
        if (!product) {
            throw new Error("Product not found")
        }

        // Remove undefined properties so we don't pass an empty object to update
        const updatedFields = Object.fromEntries(
            Object.entries({
                title: updateProduct.title,
                description: updateProduct.description,
                price: updateProduct.price,
            }).filter(([_, v]) => v !== undefined)
        );

        if (Object.keys(updatedFields).length > 0) {
            await this.cacheManager.del(`product_${id}`)
            this.invlalidateProductListCache()
            await this.productRepositry.update(id, updatedFields);
        }

        return this.findById(id);
    }

    async delete(id: number): Promise<Product> {
        const product = await this.productRepositry.findOneBy({ id })
        if (!product) {
            throw new Error("Product not found")
        }

        await this.cacheManager.del(`product_${id}`)
        this.invlalidateProductListCache()
        return this.productRepositry.remove(product)
    }


}

