import { Type } from 'class-transformer';
import {
  IsArray, IsEmail, IsOptional, IsString, MaxLength, MinLength, ValidateNested,
} from 'class-validator';

export class ProfileDto {
  @IsString() @MinLength(1) @MaxLength(80) displayName: string;
  @IsOptional() @IsString() @MaxLength(500) bio?: string;
}

export class CreateUserDto {
  @IsEmail() email: string;

  @ValidateNested() @Type(() => ProfileDto)
  profile: ProfileDto;

  @IsOptional() @IsArray() @IsString({ each: true })
  skills?: string[];
}