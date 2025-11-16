export class ProjectEntity {
  id: string;
  name: string;
  data: any; // Project JSON
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<ProjectEntity>) {
    Object.assign(this, partial);
  }
}
