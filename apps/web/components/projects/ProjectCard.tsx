import Link from 'next/link';
import { useDeleteProject } from '../../services/api/projects';

interface ProjectCardProps {
  project: {
    id: string;
    name: string;
    updatedAt: string;
  };
}

export function ProjectCard({ project }: ProjectCardProps) {
  const deleteProject = useDeleteProject();

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (confirm('Are you sure you want to delete this project?')) {
      await deleteProject.mutateAsync(project.id);
    }
  };

  return (
    <Link
      href={'/editor/' + project.id}
      className="block border border-gray-200 rounded-lg p-6 hover:border-blue-500 hover:shadow-lg transition-all"
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-xl font-semibold">{project.name}</h3>
        <button
          onClick={handleDelete}
          className="text-red-600 hover:text-red-800 text-sm"
        >
          Delete
        </button>
      </div>
      <p className="text-sm text-gray-500">
        Updated {new Date(project.updatedAt).toLocaleDateString()}
      </p>
    </Link>
  );
}
