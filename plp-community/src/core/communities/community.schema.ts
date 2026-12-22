import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ timestamps: true })
export class Community {
  @Prop({ required: true, trim: true }) name: string;
  @Prop({ required: true, unique: true }) slug: string;
  @Prop({ required: true, trim: true }) description: string;
  @Prop({ required: true, trim: true }) type: string;
}
export type CommunityDocument = HydratedDocument<Community>;
export const CommunitySchema = SchemaFactory.createForClass(Community);
CommunitySchema.index({ name: 'text', description: 'text' });