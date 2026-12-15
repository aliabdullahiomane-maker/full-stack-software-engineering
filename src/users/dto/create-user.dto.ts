import { Type } from 'class-transformer';
import { IsArray, IsEmail, IsEnum, IsOptional, IsString, MaxLength, MinLength, ValidateNested } from 'class-validator';

export class ProfileDto {
  @IsString() @MinLength(1) @MaxLength(80) displayName: string;
  @IsOptional() @IsString() @MaxLength(500) bio?: string;
  @IsOptional() @IsString() @MaxLength(100) location?: string;
}

export class SkillDto {
  @IsString() @MinLength(1) @MaxLength(50) name: string;
  @IsOptional() @IsEnum(['beginner', 'intermediate', 'expert']) level?: string;
}

export class CreateUserDto {
  @IsEmail() email: string;
  @ValidateNested() @Type(() => ProfileDto) profile: ProfileDto;
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => SkillDto) skills?: SkillDto[];
}
