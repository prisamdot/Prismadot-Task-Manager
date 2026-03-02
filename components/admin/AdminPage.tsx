import React, { useState } from 'react';
import { useAppContext } from '../../hooks/useAppContext';
import { User, Project } from '../../types';
import Button from '../ui/Button';
import ProjectModal from './ProjectModal';

const UserList: React.FC<{ users: User[] }> = ({ users }) => (
    <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <div className="p-4 border-b">
            <h3 className="text-lg font-semibold text-prisma-gray-800">Manage Users</h3>
        </div>
        <ul className="divide-y divide-prisma-gray-200">
            {users.length === 0 ? (
                <li className="p-4 text-sm text-prisma-gray-500">No users found.</li>
            ) : (
                users.map(user => (
                    <li key={user.id} className="p-4 flex items-center justify-between">
                        <div className="flex items-center">
                            <img className="h-10 w-10 rounded-full mr-4" src={user.avatarUrl} alt={user.name} />
                            <div>
                                <p className="text-sm font-medium text-prisma-gray-900">{user.name}</p>
                                <p className="text-sm text-prisma-gray-500">{user.id}</p>
                            </div>
                        </div>
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.role === 'Admin' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                            {user.role}
                        </span>
                    </li>
                ))
            )}
        </ul>
    </div>
);

interface ProjectListProps {
    projects: Project[];
    onAdd: () => void;
    onEdit: (project: Project) => void;
    onDelete: (project: Project) => void;
    deletingProjectId: number | null;
}

const ProjectList: React.FC<ProjectListProps> = ({ projects, onAdd, onEdit, onDelete, deletingProjectId }) => (
    <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between gap-2">
            <h3 className="text-lg font-semibold text-prisma-gray-800">Manage Projects</h3>
            <Button onClick={onAdd} className="px-3 py-1 text-sm">Add Project</Button>
        </div>
        <ul className="divide-y divide-prisma-gray-200">
            {projects.length === 0 ? (
                <li className="p-4 text-sm text-prisma-gray-500">No projects found.</li>
            ) : (
                projects.map(project => (
                    <li key={project.id} className="p-4 flex items-center justify-between gap-4">
                        <div>
                            <p className="text-sm font-medium text-prisma-gray-900">{project.name}</p>
                            <p className="text-xs text-prisma-gray-500">{project.id}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="secondary"
                                className="px-3 py-1 text-xs"
                                onClick={() => onEdit(project)}
                            >
                                Edit
                            </Button>
                            <Button
                                type="button"
                                variant="danger"
                                className="px-3 py-1 text-xs"
                                disabled={deletingProjectId === project.id}
                                onClick={() => onDelete(project)}
                            >
                                {deletingProjectId === project.id ? 'Deleting…' : 'Delete'}
                            </Button>
                        </div>
                    </li>
                ))
            )}
        </ul>
    </div>
);


const AdminPage: React.FC = () => {
    const { users, projects, isLoading, error, deleteProject } = useAppContext();
    const [isProjectModalOpen, setProjectModalOpen] = useState(false);
    const [editingProject, setEditingProject] = useState<Project | null>(null);
    const [deletingProjectId, setDeletingProjectId] = useState<number | null>(null);

    const handleCreateProject = () => {
        setEditingProject(null);
        setProjectModalOpen(true);
    };

    const handleEditProject = (project: Project) => {
        setEditingProject(project);
        setProjectModalOpen(true);
    };

    const handleCloseModal = () => {
        setProjectModalOpen(false);
        setEditingProject(null);
    };

    const handleDeleteProject = async (project: Project) => {
        const confirmed = window.confirm(`Delete project "${project.name}"? This will also remove any associated tasks.`);
        if (!confirmed) {
            return;
        }

        setDeletingProjectId(project.id);

        try {
            await deleteProject(project.id);
        } catch (err) {
            console.error(err);
        } finally {
            setDeletingProjectId(null);
        }
    };

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-prisma-gray-800">Admin Panel</h1>
            {isLoading && (
                <div className="rounded-md border border-prisma-gray-200 bg-white p-4 text-prisma-gray-500">
                    Loading admin data...
                </div>
            )}
            {error && (
                <div className="rounded-md border border-red-200 bg-red-50 p-4 text-red-600">
                    {error}
                </div>
            )}
            {!isLoading && !error && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <UserList users={users} />
                    <ProjectList
                        projects={projects}
                        onAdd={handleCreateProject}
                        onEdit={handleEditProject}
                        onDelete={handleDeleteProject}
                        deletingProjectId={deletingProjectId}
                    />
                </div>
            )}
            <ProjectModal
                isOpen={isProjectModalOpen}
                onClose={handleCloseModal}
                project={editingProject}
            />
        </div>
    );
};

export default AdminPage;
