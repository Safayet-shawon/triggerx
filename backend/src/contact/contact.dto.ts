import { IsEmail, IsOptional, IsString, Length, MaxLength } from 'class-validator';

export class ContactDto {
  @IsString() @Length(2, 80) name: string;
  @IsEmail() @MaxLength(120) email: string;
  @IsOptional() @IsString() @MaxLength(120) company?: string;
  @IsOptional() @IsString() @MaxLength(40) phone?: string;
  @IsString() @Length(10, 2000) message: string;
}
