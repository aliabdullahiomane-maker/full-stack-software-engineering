import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Community, CommunityDocument } from '../communities/community.schema';
import { UsersService } from '../users/users.service';
import {
  Membership, MembershipDocument, MembershipRole,
} from './membership.schema';

@Injectable()
export class MembershipsService {
  constructor(
    @InjectModel(Membership.name) private membershipModel: Model<MembershipDocument>,
    @InjectModel(Community.name) private communityModel: Model<CommunityDocument>,
    private usersService: UsersService,
  ) {}

  async addMember(communityId: string, userId: string, role: MembershipRole = 'member') {
    await this.usersService.findOne(userId);
    const exists = await this.communityModel.exists({ _id: communityId });
    if (!exists) throw new NotFoundException(`Community ${communityId} not found`);
    return this.membershipModel.create({ communityId, userId, role });
  }

  findMembers(communityId: string) {
    return this.membershipModel.find({ communityId: String(communityId) });
  }
}