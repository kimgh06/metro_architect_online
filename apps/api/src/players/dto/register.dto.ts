import { IsString, MinLength, MaxLength } from 'class-validator';

export class RegisterDto {
  @IsString()
  @MinLength(2)
  @MaxLength(20)
  name!: string;

  @IsString()
  @MinLength(4)
  @MaxLength(100)
  password!: string;
}
