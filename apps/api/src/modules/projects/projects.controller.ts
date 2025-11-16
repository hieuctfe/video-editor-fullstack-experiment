import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Request,
} from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

// Placeholder auth guard - will be implemented in later phase
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  create(@Body() createProjectDto: CreateProjectDto, @Request() req: any) {
    // TODO: Extract userId from JWT in req.user
    const userId = req.user?.id || 'default-user-id';
    return this.projectsService.create(userId, createProjectDto);
  }

  @Get()
  findAll(@Request() req: any) {
    const userId = req.user?.id || 'default-user-id';
    return this.projectsService.findAll(userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: any) {
    const userId = req.user?.id || 'default-user-id';
    return this.projectsService.findOne(id, userId);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateProjectDto: UpdateProjectDto,
    @Request() req: any,
  ) {
    const userId = req.user?.id || 'default-user-id';
    return this.projectsService.update(id, userId, updateProjectDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: any) {
    const userId = req.user?.id || 'default-user-id';
    return this.projectsService.remove(id, userId);
  }
}
