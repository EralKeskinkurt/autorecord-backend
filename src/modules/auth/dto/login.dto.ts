import { IsEmail, IsStrongPassword, MaxLength, MinLength } from 'class-validator';

export class LoginDto {
   @IsEmail()
   email!: string;

   @IsStrongPassword()
   @MaxLength(24)
   @MinLength(6)
   password!: string;
}
