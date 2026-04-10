import { IsNotEmpty, IsNumber, IsString, Min } from "class-validator";


export class ProductDto {
    @IsString()
    @IsNotEmpty()
    title: string;

    @IsNumber()
    @IsNotEmpty()
    @Min(1)
    price: number;

    @IsString()
    @IsNotEmpty()
    description: string;
}