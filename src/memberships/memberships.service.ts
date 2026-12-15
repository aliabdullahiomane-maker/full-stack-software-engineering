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
