import { Type } from 'class-transformer';
import {
   IsDate,
   IsEmail,
   IsOptional,
   IsPhoneNumber,
   IsString,
   IsStrongPassword,
   MaxDate,
   MaxLength,
   MinDate,
   MinLength,
} from 'class-validator';

export class RegisterDto {
   @IsEmail()
   email!: string;

   @IsStrongPassword()
   @MaxLength(24)
   @MinLength(6)
   password!: string;

   @IsString()
   @MaxLength(50)
   @MinLength(2)
   name!: string;

   @Type(() => Date)
   @IsDate({ message: 'Please enter a valid date.' })
   @MinDate(new Date('1930-01-01'), { message: 'The date of birth cannot be earlier than 1930.' })
   @MaxDate(new Date('2015-12-31'), { message: 'The date of birth cannot be later than 2015.' })
   birthdate!: Date;

   @IsPhoneNumber('TR')
   @IsOptional()
   phone!: string;
}
