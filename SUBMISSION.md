=================== src/app.controller.ts ===================
import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}

=================== src/app.module.ts ===================
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { CommunitiesModule } from './communities/communities.module';
import { MembershipsModule } from './memberships/memberships.module';

@Module({
  imports: [
    MongooseModule.forRoot(process.env.MONGO_URI ?? 'mongodb://localhost:27017/community'),
    UsersModule,
    CommunitiesModule,
    MembershipsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
=================== src/app.service.ts ===================
import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }
}

=================== src/common/mongo-exception.filter.ts ===================
import { ArgumentsHost, Catch, ConflictException, ExceptionFilter } from '@nestjs/common';
import { MongoServerError } from 'mongodb';

@Catch(MongoServerError)
export class MongoExceptionFilter implements ExceptionFilter {
  catch(err: MongoServerError, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse();
    if (err.code === 11000) {
      const fields = Object.keys(err.keyValue ?? {}).join(', ');
      const ex = new ConflictException(`Duplicate value for: ${fields}`);
      return res.status(409).json(ex.getResponse());
    }
    res.status(500).json({ statusCode: 500, message: 'Internal server error' });
  }
}

=================== src/common/parse-object-id.pipe.ts ===================
import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { isValidObjectId } from 'mongoose';

@Injectable()
export class ParseObjectIdPipe implements PipeTransform<string, string> {
  transform(value: string) {
    if (!isValidObjectId(value) || !/^[a-f\d]{24}$/i.test(value))
      throw new BadRequestException(`"${value}" is not a valid ObjectId`);
    return value;
  }
}

=================== src/common/slugify.ts ===================
export const slugify = (s: string) =>
  s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
   .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

=================== src/communities/communities.controller.ts ===================
import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { CommunitiesService } from './communities.service';
import { CreateCommunityDto } from './dto/create-community.dto';
import { AddMemberDto } from './dto/add-member.dto';
import { ParseObjectIdPipe } from '../common/parse-object-id.pipe';

@Controller('communities')
export class CommunitiesController {
  constructor(private svc: CommunitiesService) {}

  @Post()
  create(@Body() dto: CreateCommunityDto) {
    return this.svc.create(dto);
  }

  @Get()
  findAll(@Query('search') search?: string) {
    return this.svc.findAll(search);
  }

  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.svc.findOne(id);
  }

  @Post(':id/members')
  addMember(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: AddMemberDto) {
    return this.svc.addMember(id, dto.userId);
  }
}

=================== src/communities/communities.module.ts ===================
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Community, CommunitySchema } from './schemas/community.schema';
import { CommunitiesController } from './communities.controller';
import { CommunitiesService } from './communities.service';
import { UsersModule } from '../users/users.module';
import { MembershipsModule } from '../memberships/memberships.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Community.name, schema: CommunitySchema }]),
    UsersModule,
    MembershipsModule,
  ],
  controllers: [CommunitiesController],
  providers: [CommunitiesService],
})
export class CommunitiesModule {}

=================== src/communities/communities.service.ts ===================
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Community } from './schemas/community.schema';
import { CreateCommunityDto } from './dto/create-community.dto';
import { UsersService } from '../users/users.service';
import { MembershipsService } from '../memberships/memberships.service';
import { slugify } from '../common/slugify';

@Injectable()
export class CommunitiesService {
  constructor(
    @InjectModel(Community.name) private model: Model<Community>,
    private users: UsersService,
    private memberships: MembershipsService,
  ) {}

  async create(dto: CreateCommunityDto) {
    const slug = slugify(dto.name);
    if (!slug) throw new BadRequestException('Name must contain letters or numbers');
    await this.users.assertExists(dto.userId);

    const community = await this.model.create({
      name: dto.name,
      description: dto.description,
      slug,
      type: dto.type,
      createdBy: dto.userId,
    });
    try {
      await this.memberships.add(community.id, dto.userId, 'admin');
    } catch (e) {
      await this.model.deleteOne({ _id: community._id });
      throw e;
    }
    return community;
  }

  async findAll(search?: string) {
    const filter = search ? { $text: { $search: search } } : {};
    return this.model.find(filter).lean();
  }

  async findOne(id: string) {
    const c = await this.model.findById(id).lean();
    if (!c) throw new NotFoundException('Community not found');
    return c;
  }

  async addMember(communityId: string, userId: string) {
    await this.findOne(communityId);
    await this.users.assertExists(userId);
    return this.memberships.add(communityId, userId, 'member');
  }
}

=================== src/communities/dto/add-member.dto.ts ===================
import { IsMongoId } from 'class-validator';

export class AddMemberDto {
  @IsMongoId() userId: string;
}

=================== src/communities/dto/create-community.dto.ts ===================
import { IsIn, IsMongoId, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateCommunityDto {
  @IsString() @MinLength(3) @MaxLength(80) name: string;
  @IsOptional() @IsString() @MaxLength(1000) description?: string;
  @IsOptional() @IsIn(['public', 'private']) type?: 'public' | 'private';
  @IsMongoId() userId: string;
}

=================== src/communities/schemas/community.schema.ts ===================
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Community {
  @Prop({ required: true, trim: true }) name: string;
  @Prop({ trim: true, default: '' }) description: string;
  @Prop({ required: true, unique: true, lowercase: true }) slug: string;
  @Prop({ type: String, enum: ['public', 'private'], default: 'public' }) type: string;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true }) createdBy: Types.ObjectId;
}
export type CommunityDocument = HydratedDocument<Community>;
export const CommunitySchema = SchemaFactory.createForClass(Community);
CommunitySchema.index({ name: 'text', description: 'text' });

=================== src/main.ts ===================
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { MongoExceptionFilter } from './common/mongo-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  app.useGlobalFilters(new MongoExceptionFilter());
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
=================== src/memberships/memberships.module.ts ===================
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Membership, MembershipSchema } from './schemas/membership.schema';
import { MembershipsService } from './memberships.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: Membership.name, schema: MembershipSchema }])],
  providers: [MembershipsService],
  exports: [MembershipsService],
})
export class MembershipsModule {}

=================== src/memberships/memberships.service.ts ===================
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { MemberRole, Membership } from './schemas/membership.schema';

@Injectable()
export class MembershipsService {
  constructor(@InjectModel(Membership.name) private model: Model<Membership>) {}

  add(communityId: string, userId: string, role: 'admin' | 'member') {
    return this.model.create({ communityId, userId, role: role as MemberRole });
  }
}

=================== src/memberships/schemas/membership.schema.ts ===================
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';

export enum MemberRole {
  Admin = 'admin',
  Member = 'member',
}

@Schema({ timestamps: true })
export class Membership {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Community', required: true })
  communityId: Types.ObjectId;

  @Prop({ type: String, enum: MemberRole, default: MemberRole.Member })
  role: MemberRole;
}

export const MembershipSchema = SchemaFactory.createForClass(Membership);
MembershipSchema.index({ userId: 1, communityId: 1 }, { unique: true });
MembershipSchema.index({ communityId: 1 });
=================== src/users/dto/create-user.dto.ts ===================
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

=================== src/users/schemas/user.schema.ts ===================
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ _id: false })
export class Profile {
  @Prop({ required: true, trim: true }) displayName: string;
  @Prop({ trim: true }) bio?: string;
  @Prop({ trim: true }) location?: string;
}
export const ProfileSchema = SchemaFactory.createForClass(Profile);

@Schema({ _id: false })
export class Skill {
  @Prop({ required: true, trim: true, lowercase: true }) name: string;
  @Prop({ enum: ['beginner', 'intermediate', 'expert'], default: 'beginner' }) level: string;
}
export const SkillSchema = SchemaFactory.createForClass(Skill);

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true, lowercase: true, trim: true }) email: string;
  @Prop({ type: ProfileSchema, required: true }) profile: Profile;
  @Prop({ type: [SkillSchema], default: [] }) skills: Skill[];
}
export type UserDocument = HydratedDocument<User>;
export const UserSchema = SchemaFactory.createForClass(User);

=================== src/users/users.controller.ts ===================
import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { ParseObjectIdPipe } from '../common/parse-object-id.pipe';

@Controller('users')
export class UsersController {
  constructor(private users: UsersService) {}

  @Post()
  create(@Body() dto: CreateUserDto) {
    return this.users.create(dto);
  }

  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.users.findOne(id);
  }
}

=================== src/users/users.module.ts ===================
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from './schemas/user.schema';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: User.name, schema: UserSchema }])],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}

=================== src/users/users.service.ts ===================
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private model: Model<User>) {}

  create(dto: CreateUserDto) {
    return this.model.create(dto);
  }

  async findOne(id: string) {
    const user = await this.model.findById(id).lean();
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async assertExists(id: string) {
    if (!(await this.model.exists({ _id: id }))) throw new NotFoundException('User not found');
  }
}

