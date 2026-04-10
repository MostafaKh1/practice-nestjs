import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn, OneToMany } from "typeorm";
import { Product } from "../../product/entities/product.entity";



export enum UserRole {
    USER = 'user',
    ADMIN = 'admin',
}


@Entity()
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 50 })
    name: string;

    @Column({ unique: true })
    email: string;

    @Column()
    password: string;

    @Column({ enum: UserRole, default: UserRole.USER })
    role: UserRole;


    @CreateDateColumn()
    createdAt: Date;

    @OneToMany(() => Product, (product) => product.createdBy)
    products: Product[];

    @UpdateDateColumn()
    updatedAt: Date;
}   