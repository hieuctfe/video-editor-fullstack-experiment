import { IsString, IsNotEmpty, IsObject, IsOptional } from 'class-validator';
import type { Project } from '@video-editor/core';

export class CreateProjectDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsObject()
  @IsOptional()
  data?: Partial<Project>;
}
