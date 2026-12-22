import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { AddMemberDto } from './dto/add-member.dto';
import { MembershipsService } from './memberships.service';

@Controller('communities')
export class MembershipsController {
  constructor(private readonly membershipsService: MembershipsService) {}

  @Get(':id/members')
  findMembers(@Param('id', ParseObjectIdPipe) id: string) {
    return this.membershipsService.findMembers(id);
  }

  @Post(':id/members')
  addMember(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: AddMemberDto,
  ) {
    return this.membershipsService.addMember(id, dto.userId);
  }
}