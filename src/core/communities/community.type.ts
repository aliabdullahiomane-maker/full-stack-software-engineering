export type CommunityType = 'public' | 'private';

export interface Community {
  id: string;
  name: string;
  description: string;
  type: CommunityType;
  createdAt: Date;
}