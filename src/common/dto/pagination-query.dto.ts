import { Type } from "class-transformer";
import { IsInt, IsOptional, Max, Min } from "class-validator";

export class PaginationQueryDto {
    @IsOptional()
    @Type(() => Number)
    @IsInt({ message: " page must be an integer" })
    @Min(1, { message: " page at least 1" })
    page?: number = 1

    @IsOptional()
    @Type(() => Number)
    @IsInt({ message: "limit must be an integer" })
    @Min(1, { message: "limit at least 1" })
    @Max(100, { message: "limit at most 100" })
    limit: number;
}