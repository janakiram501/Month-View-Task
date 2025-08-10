// App.tsx
import { useState, useMemo } from 'react';
import { DndContext } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { parseISO, isWithinInterval, addWeeks } from 'date-fns';
import CalendarGrid from './components/CalendarGrid';
import TaskModal from './components/TaskModal';
import './index.css';
import styles from './App.module.css';

interface Task {
  id: string;
  name: string;
  category: 'To Do' | 'In Progress' | 'Review' | 'Completed';
  startDate: Date;
  endDate: Date;
}

const initialTasks: Task[] = [
  { id: 'task-1', name: 'Task 1', category: 'To Do', startDate: new Date(2025, 7, 12), endDate: new Date(2025, 7, 15) },
  { id: 'task-2', name: 'Task 2', category: 'To Do', startDate: new Date(2025, 7, 18), endDate: new Date(2025, 7, 20) },
  { id: 'task-3', name: 'Task 3', category: 'In Progress', startDate: new Date(2025, 7, 14), endDate: new Date(2025, 7, 16) },
  { id: 'task-4', name: 'Task 4', category: 'Review', startDate: new Date(2025, 7, 13), endDate: new Date(2025, 7, 14) },
  { id: 'task-5', name: 'Task 5', category: 'Completed', startDate: new Date(2025, 7, 6), endDate: new Date(2025, 7, 7) },
  { id: 'task-6', name: 'Task 6', category: 'To Do', startDate: new Date(2025, 7, 27), endDate: new Date(2025, 7, 28) },
];

type ActiveData = {
  id: string;
  type: 'move' | 'resize-left' | 'resize-right';
} | null;

function safeParseIsoOrDate(value: string): Date {
 
  try {
   
    const d = parseISO(value);
    if (!isNaN(d.getTime())) return d;
  } catch {}

  const t = new Date(value);
  if (!isNaN(t.getTime())) return t;

  return new Date();
}

function generateId(): string {
  return `task-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`;
}

function App() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['To Do', 'In Progress', 'Review', 'Completed']);
  const [timeFilter, setTimeFilter] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const [dragStartDay, setDragStartDay] = useState<Date | null>(null);
  const [dragEndDay, setDragEndDay] = useState<Date | null>(null);

  function handleTaskSave(task: Task) {
  
    const taskToSave: Task = { ...task, id: task.id && task.id.length ? task.id : generateId() };

    setTasks(prev => {
      const idx = prev.findIndex(t => t.id === taskToSave.id);
      if (idx !== -1) {
        const copy = [...prev];
        copy[idx] = taskToSave;
        return copy;
      }
      return [...prev, taskToSave];
    });

    setIsModalOpen(false);
    setSelectedTask(null);
    setDragStartDay(null);
    setDragEndDay(null);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
   
    const activeData = (active.data && (active.data.current as ActiveData)) || null;
    if (!activeData) return;

    const taskId = activeData.id;
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

  
    if (over && typeof over.id === 'string' && over.id.startsWith('day-')) {
      const dayIdRaw = over.id.replace(/^day-/, ''); // "2025-08-12"
      const newStartDate = safeParseIsoOrDate(dayIdRaw);
      const duration = task.endDate.getTime() - task.startDate.getTime();

      if (activeData.type === 'move') {
        const newEndDate = new Date(newStartDate.getTime() + duration);
        setTasks(prev => prev.map(t => t.id === taskId ? { ...t, startDate: newStartDate, endDate: newEndDate } : t));
      } else if (activeData.type === 'resize-left') {
        const newEnd = task.endDate;
        if (newEnd.getTime() >= newStartDate.getTime()) {
          setTasks(prev => prev.map(t => t.id === taskId ? { ...t, startDate: newStartDate } : t));
        }
      } else if (activeData.type === 'resize-right') {
        const newEnd = newStartDate;
        if (newEnd.getTime() >= task.startDate.getTime()) {
          setTasks(prev => prev.map(t => t.id === taskId ? { ...t, endDate: newEnd } : t));
        }
      }
    }
  }

  const handleDayMouseDown = (day: Date) => {
    setDragStartDay(day);
    setDragEndDay(day);
  };


  const handleDayMouseUp = (day: Date) => {
    if (!dragStartDay) return;
    const start = dragStartDay <= day ? dragStartDay : day;
    const end = dragStartDay <= day ? day : dragStartDay;

   
    setSelectedTask(null);
    setDragStartDay(start);
    setDragEndDay(end);
    setIsModalOpen(true);
  };

  const filteredTasks = useMemo(() => {
    let tempTasks = tasks.filter(task => selectedCategories.includes(task.category));
    if (timeFilter) {
      const today = new Date();
      const interval = { start: today, end: addWeeks(today, timeFilter) };
      tempTasks = tempTasks.filter(task => isWithinInterval(task.startDate, interval));
    }
    return tempTasks;
  }, [tasks, selectedCategories, timeFilter]);

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div className={styles.appContainer}>
        <div className={styles.sidebar}>
          <h2 className={styles.filterHeader}>Task Filters</h2>

          <div className={styles.filterSection}>
            <h3 className={styles.filterSubHeader}>Categories</h3>
            {['To Do', 'In Progress', 'Review', 'Completed'].map(category => (
              <label key={category} className={styles.filterLabel}>
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(category)}
                  onChange={() =>
                    setSelectedCategories(prev => prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category])
                  }
                  className={styles.filterCheckbox}
                />
                {category}
              </label>
            ))}
          </div>

          <div className={styles.filterSection}>
            <h3 className={styles.filterSubHeader}>Time-Based Filters</h3>
            <label className={styles.filterLabel}>
              <input type="radio" name="timeFilter" checked={timeFilter === null} onChange={() => setTimeFilter(null)} className={styles.filterRadio} />
              All Tasks
            </label>
            <label className={styles.filterLabel}>
              <input type="radio" name="timeFilter" checked={timeFilter === 1} onChange={() => setTimeFilter(1)} className={styles.filterRadio} />
              Tasks within 1 week
            </label>
            <label className={styles.filterLabel}>
              <input type="radio" name="timeFilter" checked={timeFilter === 2} onChange={() => setTimeFilter(2)} className={styles.filterRadio} />
              Tasks within 2 weeks
            </label>
            <label className={styles.filterLabel}>
              <input type="radio" name="timeFilter" checked={timeFilter === 3} onChange={() => setTimeFilter(3)} className={styles.filterRadio} />
              Tasks within 3 weeks
            </label>
          </div>
        </div>

        <div className={styles.calendarContainer}>
          <CalendarGrid
            tasks={filteredTasks}
            onDayMouseDown={handleDayMouseDown}
            onDayMouseUp={handleDayMouseUp}
           
            onTaskEdit={(task: Task) =>  {              
              setSelectedTask(task);
              setDragStartDay(null);
              setDragEndDay(null);
              setIsModalOpen(true);
            }}
          />
        </div>
      </div>

      {isModalOpen && (
        <TaskModal 
          task={selectedTask ?? null}
          startDate={dragStartDay ?? selectedTask?.startDate ?? new Date()}
          endDate={dragEndDay ?? selectedTask?.endDate ?? new Date()}
          onSave={handleTaskSave}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedTask(null);
            setDragStartDay(null);
            setDragEndDay(null);
          }}
        />
      )}
    </DndContext>
  );
}

export default App;
