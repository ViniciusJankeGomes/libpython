import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, IsOptional } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'SecurePass123!' })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiProperty({ example: 'John Doe' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'en', required: false })
  @IsOptional()
  @IsString()
  nativeLanguage?: string;

  @ApiProperty({ example: 'es', required: false })
  @IsOptional()
  @IsString()
  targetLanguage?: string;
}
