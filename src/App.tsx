import { useState } from 'react';
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  DragOverlay,
} from '@dnd-kit/core';
import type { DragEndEvent, DragOverEvent, DragStartEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { Column } from './components/Column';
import { AddTaskModal } from './components/AddTaskModal';
import { TaskCard } from './components/TaskCard';
import type { Task, Column as ColumnType } from './types';
import './App.css';

const initialColumns: ColumnType[] = [
  {
    id: 'todo',
    title: '📋 To Do',
    tasks: [
      { id: '1', title: 'Design system setup', description: 'Create design tokens and component library', priority: 'high', createdAt: new Date() },
      { id: '2', title: 'API integration', priority: 'medium', createdAt: new Date() },
    ],
  },
  {
    id: 'in-progress',
    title: '🚀 In Progress',
    tasks: [
      { id: '3', title: 'User authentication', description: 'Implement OAuth2 flow', priority: 'high', createdAt: new Date() },
    ],
  },
  {
    id: 'done',
    title: '✅ Done',
    tasks: [
      { id: '4', title: 'Project setup', priority: 'low', createdAt: new Date() },
    ],
  },
];

function App() {
  const [columns, setColumns] = useState<ColumnType[]>(initialColumns);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const findColumnByTaskId = (taskId: string) => {
    return columns.find((col) => col.tasks.some((task) => task.id === taskId));
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const column = findColumnByTaskId(active.id as string);
    const task = column?.tasks.find((t) => t.id === active.id);
    if (task) setActiveTask(task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeColumn = findColumnByTaskId(activeId);
    const overColumn = findColumnByTaskId(overId) || columns.find((col) => col.id === overId);

    if (!activeColumn || !overColumn || activeColumn.id === overColumn.id) return;

    setColumns((prev) => {
      const activeTask = activeColumn.tasks.find((t) => t.id === activeId);
      if (!activeTask) return prev;

      return prev.map((col) => {
        if (col.id === activeColumn.id) {
          return { ...col, tasks: col.tasks.filter((t) => t.id !== activeId) };
        }
        if (col.id === overColumn.id) {
          const overTaskIndex = col.tasks.findIndex((t) => t.id === overId);
          const newTasks = [...col.tasks];
          if (overTaskIndex >= 0) {
            newTasks.splice(overTaskIndex, 0, activeTask);
          } else {
            newTasks.push(activeTask);
          }
          return { ...col, tasks: newTasks };
        }
        return col;
      });
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    if (activeId === overId) return;

    const activeColumn = findColumnByTaskId(activeId);
    if (!activeColumn) return;

    const oldIndex = activeColumn.tasks.findIndex((t) => t.id === activeId);
    const newIndex = activeColumn.tasks.findIndex((t) => t.id === overId);

    if (oldIndex !== -1 && newIndex !== -1) {
      setColumns((prev) =>
        prev.map((col) =>
          col.id === activeColumn.id
            ? { ...col, tasks: arrayMove(col.tasks, oldIndex, newIndex) }
            : col
        )
      );
    }
  };

  const handleAddTask = (task: Task) => {
    setColumns((prev) =>
      prev.map((col) =>
        col.id === 'todo' ? { ...col, tasks: [task, ...col.tasks] } : col
      )
    );
  };

  const handleDeleteTask = (taskId: string) => {
    setColumns((prev) =>
      prev.map((col) => ({
        ...col,
        tasks: col.tasks.filter((t) => t.id !== taskId),
      }))
    );
  };

  return (
    <div className="app">
      <header className="header">
        <h1>📌 Kanban Board</h1>
        <button className="add-task-btn" onClick={() => setIsModalOpen(true)}>
          + Add Task
        </button>
      </header>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="board">
          {columns.map((column) => (
            <Column
              key={column.id}
              id={column.id}
              title={column.title}
              tasks={column.tasks}
              onDeleteTask={handleDeleteTask}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTask && <TaskCard task={activeTask} onDelete={() => {}} />}
        </DragOverlay>
      </DndContext>

      <AddTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={handleAddTask}
      />
    </div>
  );
}

export default App;
