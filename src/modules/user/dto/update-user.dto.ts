import { IsDate, IsOptional, IsPhoneNumber, IsString, MaxLength, MinLength } from "class-validator";

export class UpdateUserDto {
    @IsString()
    @MaxLength(50)
    @MinLength(2)
    @IsOptional()
    name?: string;

    @IsDate()
    @IsOptional()
    birthdate?: Date;

    @IsPhoneNumber('TR')
    @IsOptional()
    phone?: string;

    @IsString()
    @IsOptional()
    avatar?: string;
}
