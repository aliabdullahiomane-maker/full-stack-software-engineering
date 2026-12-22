import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { slugify } from '../../common/slugify';
import { MembershipsService } from '../memberships/memberships.service';
import { UsersService } from '../users/users.service';
import { Community, CommunityDocument } from './community.schema';
import { CreateCommunityDto } from './dto/create-community.dto';

@Injectable()
export class CommunitiesService {
  constructor(
    @InjectModel(Community.name) private communityModel: Model<CommunityDocument>,
    private usersService: UsersService,
    private membershipsService: MembershipsService,
  ) {}

  findAll(search?: string) {
    const filter = search ? { $text: { $search: search } } : {};
    return this.communityModel.find(filter);
  }

  async findOne(id: string) {
    const community = await this.communityModel.findById(id);
    if (!community) throw new NotFoundException(`Community with id ${id} not found`);
    return community;
  }

  async create(dto: CreateCommunityDto) {
    const { userId, ...data } = dto;
    await this.usersService.findOne(userId);
    const slug = slugify(data.name);
    if (!slug) throw new BadRequestException('Name must contain letters or numbers');

    const community = await this.communityModel.create({ ...data, slug });
    try {
      await this.membershipsService.addMember(community.id, userId, 'admin');
    } catch (err) {
      await this.communityModel.deleteOne({ _id: community._id });
      throw err;
    }
    return community;
  }
}