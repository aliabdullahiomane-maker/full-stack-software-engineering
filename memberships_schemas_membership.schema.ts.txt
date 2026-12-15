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