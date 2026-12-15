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
