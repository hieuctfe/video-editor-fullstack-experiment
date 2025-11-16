import { IsString, IsOptional, IsObject } from 'class-validator';
import type { Project } from '@video-editor/core';

export class UpdateProjectDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsObject()
  @IsOptional()
  data?: Partial<Project>;
}
