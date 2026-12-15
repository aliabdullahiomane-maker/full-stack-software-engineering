import { IsIn, IsMongoId, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateCommunityDto {
  @IsString() @MinLength(3) @MaxLength(80) name: string;
  @IsOptional() @IsString() @MaxLength(1000) description?: string;
  @IsOptional() @IsIn(['public', 'private']) type?: 'public' | 'private';
  @IsMongoId() userId: string;
}
