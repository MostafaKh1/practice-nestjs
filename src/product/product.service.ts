import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ProductService {
    constructor(@InjectRepository(Product) private productRepositry: Repository<Product>) { }

    async finAll(): Promise<Product[]> {
        return this.productRepositry.find()
    }

    async findById(id: number): Promise<Product> {
        const product = await this.productRepositry.findOneBy({ id })
        if (!product) {
            throw new Error("Product not found")
        }
        return product
    }

    async create(createProduct: Omit<Product, 'id' | 'createdBy'>, user: any): Promise<Product> {
        const product = this.productRepositry.create({
            ...createProduct,
            createdBy: user.id
        });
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
            await this.productRepositry.update(id, updatedFields);
        }

        return this.findById(id);
    }

    async delete(id: number): Promise<Product> {
        const product = await this.productRepositry.findOneBy({ id })
        if (!product) {
            throw new Error("Product not found")
        }
        return this.productRepositry.remove(product)
    }
}

