import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Project } from '@video-editor/core';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

interface CreateProjectData {
  name: string;
  data?: Partial<Project>;
}

interface UpdateProjectData {
  name?: string;
  data?: Partial<Project>;
}

interface ProjectResponse {
  id: string;
  name: string;
  data: any;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

// Fetch all projects
async function fetchProjects(): Promise<ProjectResponse[]> {
  const response = await fetch(API_URL + '/projects', {
    credentials: 'include',
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch projects');
  }
  
  return response.json();
}

// Fetch single project
async function fetchProject(id: string): Promise<ProjectResponse> {
  const response = await fetch(API_URL + '/projects/' + id, {
    credentials: 'include',
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch project');
  }
  
  return response.json();
}

// Create project
async function createProject(data: CreateProjectData): Promise<ProjectResponse> {
  const response = await fetch(API_URL + '/projects', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    throw new Error('Failed to create project');
  }
  
  return response.json();
}

// Update project
async function updateProject(id: string, data: UpdateProjectData): Promise<ProjectResponse> {
  const response = await fetch(API_URL + '/projects/' + id, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    throw new Error('Failed to update project');
  }
  
  return response.json();
}

// Delete project
async function deleteProject(id: string): Promise<void> {
  const response = await fetch(API_URL + '/projects/' + id, {
    method: 'DELETE',
    credentials: 'include',
  });
  
  if (!response.ok) {
    throw new Error('Failed to delete project');
  }
}

// React Query hooks
export function useProjects() {
  return useQuery({
    queryKey: ['projects'],
    queryFn: fetchProjects,
  });
}

export function useProject(id: string) {
  return useQuery({
    queryKey: ['projects', id],
    queryFn: () => fetchProject(id),
    enabled: Boolean(id),
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: createProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateProjectData }) =>
      updateProject(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['projects', variables.id] });
    },
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: deleteProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}
