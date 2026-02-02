import { IsStrongPassword, IsString, MaxLength, MinLength } from "class-validator";

export class UpdatePasswordDto {
    @IsString()
    currentPassword: string;

    @IsStrongPassword()
    @MaxLength(24)
    @MinLength(6)
    newPassword: string;
}
