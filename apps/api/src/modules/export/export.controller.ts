import { Controller, Post, Get, Param, Body } from '@nestjs/common';
import { ExportService } from './export.service';

@Controller('export')
export class ExportController {
  constructor(private readonly exportService: ExportService) {}

  @Post()
  async createExport(@Body() body: { projectId: string; settings?: any }) {
    return this.exportService.createExportJob(body.projectId, body.settings);
  }

  @Get(':id')
  async getExportStatus(@Param('id') id: string) {
    return this.exportService.getExportStatus(id);
  }

  @Get(':id/download')
  async downloadExport(@Param('id') id: string) {
    return this.exportService.getDownloadPath(id);
  }
}
