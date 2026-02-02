import { IsString, IsOptional, MaxLength, MinLength, Matches } from 'class-validator';

export class UpdateCompanyDto {
   @IsString()
   @MaxLength(100)
   @MinLength(2)
   @IsOptional()
   name?: string;

   @IsString()
   @MaxLength(100)
   @MinLength(2)
   @Matches(/^[a-z0-9-]+$/, {
      message: 'Slug must contain only lowercase letters, numbers, and hyphens',
   })
   @IsOptional()
   slug?: string;
}
