import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectEntity } from './entities/project.entity';

@Injectable()
export class ProjectsService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  async create(userId: string, createProjectDto: CreateProjectDto): Promise<ProjectEntity> {
    const project = await this.prisma.project.create({
      data: {
        name: createProjectDto.name,
        data: JSON.stringify(createProjectDto.data || {}),
        ownerId: userId,
      },
    });

    return new ProjectEntity({
      ...project,
      data: JSON.parse(project.data as string),
    });
  }

  async findAll(userId: string): Promise<ProjectEntity[]> {
    const projects = await this.prisma.project.findMany({
      where: { ownerId: userId },
      orderBy: { updatedAt: 'desc' },
    });

    return projects.map((p) => new ProjectEntity({
      ...p,
      data: JSON.parse(p.data as string),
    }));
  }

  async findOne(id: string, userId: string): Promise<ProjectEntity> {
    const project = await this.prisma.project.findFirst({
      where: {
        id,
        ownerId: userId,
      },
    });

    if (!project) {
      throw new NotFoundException('Project not found or access denied');
    }

    return new ProjectEntity({
      ...project,
      data: JSON.parse(project.data as string),
    });
  }

  async update(
    id: string,
    userId: string,
    updateProjectDto: UpdateProjectDto,
  ): Promise<ProjectEntity> {
    // Verify ownership
    await this.findOne(id, userId);

    const updateData: any = { ...updateProjectDto };
    if (updateData.data) {
      updateData.data = JSON.stringify(updateData.data);
    }

    const project = await this.prisma.project.update({
      where: { id },
      data: updateData,
    });

    return new ProjectEntity({
      ...project,
      data: JSON.parse(project.data as string),
    });
  }

  async remove(id: string, userId: string): Promise<void> {
    // Verify ownership
    await this.findOne(id, userId);

    await this.prisma.project.delete({
      where: { id },
    });
  }

  async onModuleDestroy() {
    await this.prisma.$disconnect();
  }
}
