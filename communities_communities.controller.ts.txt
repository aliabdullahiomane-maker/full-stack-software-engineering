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
