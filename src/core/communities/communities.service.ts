import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Community, CommunityType } from './community.type';

@Injectable()
export class CommunitiesService {
  private communities: Community[] = [];

  async findAll(search?: string): Promise<Community[]> {
    if (!search) return this.communities;
    const q = search.toLowerCase();
    return this.communities.filter((c) => c.name.toLowerCase().includes(q));
  }

  async findOne(id: string): Promise<Community> {
    const c = this.communities.find((x) => x.id === id);
    if (!c) throw new NotFoundException(`Community ${id} not found`);
    return c;
  }

  async create(data: { name: string; description: string; type: CommunityType }): Promise<Community> {
    const community: Community = { id: randomUUID(), ...data, createdAt: new Date() };
    this.communities.push(community);
    return community;
  }
}