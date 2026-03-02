import React, { useState, useEffect } from 'react';
import { Task, TaskStatus, TaskPriority } from '../../types';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { useAppContext } from '../../hooks/useAppContext';
import { STATUSES, PRIORITIES } from '../../constants';

interface TaskModalProps {
  task: Task | null;
  onClose: () => void;
}

const TaskModal: React.FC<TaskModalProps> = ({ task, onClose }) => {
  const { users, projects, addTask, updateTask, deleteTask } = useAppContext();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: '',
    assigneeId: 0,
    projectId: 0,
    status: TaskStatus.BACKLOG,
    priority: TaskPriority.MEDIUM,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const isBusy = isSaving || isDeleting;

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title,
        description: task.description || '',
        dueDate: task.dueDate || '',
        assigneeId: task.assigneeId,
        projectId: task.projectId,
        status: task.status,
        priority: task.priority,
      });
    } else {
      setFormData({
        title: '',
        description: '',
        dueDate: new Date().toISOString().split('T')[0],
        assigneeId: users[0]?.id || 0,
        projectId: projects[0]?.id || 0,
        status: TaskStatus.BACKLOG,
        priority: TaskPriority.MEDIUM,
      });
    }
    setIsSaving(false);
    setSaveError(null);
    setIsDeleting(false);
    setDeleteError(null);
  }, [task, users, projects]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]:
        name === 'status'
          ? (value as TaskStatus)
          : name === 'priority'
          ? (value as TaskPriority)
          : name === 'assigneeId' || name === 'projectId'
          ? parseInt(value, 10) || 0
          : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveError(null);

    try {
      if (task) {
        await updateTask({ ...task, ...formData });
      } else {
        await addTask(formData);
      }
      onClose();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save task');
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!task || isBusy) {
      return;
    }

    const confirmed = window.confirm('Delete this task? This action cannot be undone.');
    if (!confirmed) {
      return;
    }

    setIsDeleting(true);
    setDeleteError(null);

    try {
      await deleteTask(task.id);
      onClose();
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Failed to delete task');
      setIsDeleting(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title={task ? 'Edit Task' : 'Create New Task'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-prisma-gray-700">Title</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            disabled={isBusy}
            className="mt-1 block w-full px-3 py-2 border border-prisma-gray-300 rounded-md shadow-sm focus:ring-prisma-dark-blue focus:border-prisma-dark-blue sm:text-sm"
          />
        </div>
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-prisma-gray-700">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
            disabled={isBusy}
            className="mt-1 block w-full px-3 py-2 border border-prisma-gray-300 rounded-md shadow-sm focus:ring-prisma-dark-blue focus:border-prisma-dark-blue sm:text-sm"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="assigneeId" className="block text-sm font-medium text-prisma-gray-700">Assignee</label>
            <select id="assigneeId" name="assigneeId" value={formData.assigneeId} onChange={handleChange} disabled={isBusy} className="mt-1 block w-full pl-3 pr-10 py-2 border border-prisma-gray-300 focus:outline-none focus:ring-prisma-dark-blue focus:border-prisma-dark-blue sm:text-sm rounded-md">
              {users.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="projectId" className="block text-sm font-medium text-prisma-gray-700">Project</label>
            <select id="projectId" name="projectId" value={formData.projectId} onChange={handleChange} disabled={isBusy} className="mt-1 block w-full pl-3 pr-10 py-2 border border-prisma-gray-300 focus:outline-none focus:ring-prisma-dark-blue focus:border-prisma-dark-blue sm:text-sm rounded-md">
              {projects.map(project => <option key={project.id} value={project.id}>{project.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="dueDate" className="block text-sm font-medium text-prisma-gray-700">Due Date</label>
            <input
              type="date"
              id="dueDate"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
              required
              disabled={isBusy}
              className="mt-1 block w-full px-3 py-2 border border-prisma-gray-300 rounded-md shadow-sm focus:ring-prisma-dark-blue focus:border-prisma-dark-blue sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="status" className="block text-sm font-medium text-prisma-gray-700">Status</label>
            <select id="status" name="status" value={formData.status} onChange={handleChange} disabled={isBusy} className="mt-1 block w-full pl-3 pr-10 py-2 border border-prisma-gray-300 focus:outline-none focus:ring-prisma-dark-blue focus:border-prisma-dark-blue sm:text-sm rounded-md">
              {STATUSES.map(status => <option key={status} value={status}>{status}</option>)}
            </select>
          </div>
           <div>
            <label htmlFor="priority" className="block text-sm font-medium text-prisma-gray-700">Priority</label>
            <select id="priority" name="priority" value={formData.priority} onChange={handleChange} disabled={isBusy} className="mt-1 block w-full pl-3 pr-10 py-2 border border-prisma-gray-300 focus:outline-none focus:ring-prisma-dark-blue focus:border-prisma-dark-blue sm:text-sm rounded-md">
              {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>
        {(saveError || deleteError) && (
          <div className="space-y-1">
            {saveError && <p className="text-sm text-red-600">{saveError}</p>}
            {deleteError && <p className="text-sm text-red-600">{deleteError}</p>}
          </div>
        )}
        <div className="pt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {task && (
            <Button type="button" variant="danger" onClick={handleDelete} disabled={isBusy}>
              {isDeleting ? 'Deleting…' : 'Delete Task'}
            </Button>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={onClose} disabled={isBusy}>Cancel</Button>
            <Button type="submit" disabled={isBusy}>
              {task ? (isSaving ? 'Saving…' : 'Save Changes') : (isSaving ? 'Creating…' : 'Create Task')}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
};

export default TaskModal;