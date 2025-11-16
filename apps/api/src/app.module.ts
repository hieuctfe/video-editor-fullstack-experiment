import { Module } from '@nestjs/common';
import { ProjectsModule } from './modules/projects/projects.module';
import { ExportModule } from './modules/export/export.module';

@Module({
  imports: [ProjectsModule, ExportModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
