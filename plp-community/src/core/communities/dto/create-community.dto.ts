import { IsMongoId, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateCommunityDto {
  @IsString() @MinLength(2) @MaxLength(80) name: string;
  @IsString() @MinLength(1) @MaxLength(500) description: string;
  @IsString() @MinLength(1) @MaxLength(40) type: string;
  @IsMongoId() userId: string;
}