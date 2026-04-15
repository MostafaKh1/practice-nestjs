import { IsOptional, IsString } from "class-validator";
import { PaginationQueryDto } from "src/common/dto/pagination-query.dto";

export class FindProductQueryDto extends PaginationQueryDto {
    @IsOptional()
    @IsString({ message: "title must be a string" })
    title?: string;
}
