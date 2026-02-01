import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { Task } from '../types';
import { TaskCard } from './TaskCard';

interface ColumnProps {
  id: string;
  title: string;
  tasks: Task[];
  onDeleteTask: (taskId: string) => void;
}

export function Column({ id, title, tasks, onDeleteTask }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });

  const columnColors: Record<string, string> = {
    'todo': '#6366f1',
    'in-progress': '#f59e0b',
    'done': '#10b981',
  };

  return (
    <div
      className={`column ${isOver ? 'column-over' : ''}`}
      style={{ borderTopColor: columnColors[id] || '#6366f1' }}
    >
      <div className="column-header">
        <h3>{title}</h3>
        <span className="task-count">{tasks.length}</span>
      </div>
      <div ref={setNodeRef} className="tasks-container">
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onDelete={onDeleteTask} />
          ))}
        </SortableContext>
        {tasks.length === 0 && (
          <div className="empty-column">Drop tasks here</div>
        )}
      </div>
    </div>
  );
}
