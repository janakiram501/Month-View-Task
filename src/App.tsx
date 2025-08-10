import  { useState, useMemo } from 'react';
import { DndContext } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { eachDayOfInterval, format, parseISO, isWithinInterval, addWeeks, addDays, subDays } from 'date-fns';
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

function App() {
  const [tasks, setTasks] = useState(initialTasks);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['To Do', 'In Progress', 'Review', 'Completed']);
  const [timeFilter, setTimeFilter] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  

  const [dragStartDay, setDragStartDay] = useState<Date | null>(null);
  const [dragEndDay, setDragEndDay] = useState<Date | null>(null);

  function handleTaskSave(task: Task) {
    if (task.id.startsWith('task-')) {
      const taskIndex = tasks.findIndex(t => t.id === task.id);
      if (taskIndex !== -1) {
        const updatedTasks = [...tasks];
        updatedTasks[taskIndex] = task;
        setTasks(updatedTasks);
      } else {
        setTasks([...tasks, task]);
      }
    } else {
      setTasks([...tasks, task]);
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    const activeData = active.data.current;
    const taskId = activeData.id;
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    if (over && over.id.toString().startsWith('day-')) {
      const newDayId = over.id.toString().replace('day-', '');
      const newStartDate = parseISO(newDayId);
      let newEndDate;
      const duration = (task.endDate.getTime() - task.startDate.getTime());

      if (activeData.type === 'move') {
        newEndDate = new Date(newStartDate.getTime() + duration);
        const updatedTasks = tasks.map(t => t.id === taskId ? { ...t, startDate: newStartDate, endDate: newEndDate } : t);
        setTasks(updatedTasks);
      } else if (activeData.type === 'resize-left') {
        newEndDate = task.endDate;
        const newDuration = newEndDate.getTime() - newStartDate.getTime();
        if (newDuration >= 0) {
          const updatedTasks = tasks.map(t => t.id === taskId ? { ...t, startDate: newStartDate, endDate: newEndDate } : t);
          setTasks(updatedTasks);
        }
      } else if (activeData.type === 'resize-right') {
        newEndDate = newStartDate;
        const newDuration = newEndDate.getTime() - task.startDate.getTime();
        if (newDuration >= 0) {
          const updatedTasks = tasks.map(t => t.id === taskId ? { ...t, startDate: task.startDate, endDate: newEndDate } : t);
          setTasks(updatedTasks);
        }
      }
    }
  }
  
  
  const handleDayMouseDown = (day: Date) => {
    setDragStartDay(day);
    setDragEndDay(day);
  };
  
  
  const handleDayMouseEnter = (day: Date) => {
    if (dragStartDay) {
        setDragEndDay(day);
    }
  };

 
  const handleDayMouseUp = (day: Date) => {
    if (dragStartDay) {
      const start = dragStartDay < day ? dragStartDay : day;
      const end = dragStartDay < day ? day : dragStartDay;
      
      setSelectedTask(null);
      setIsModalOpen(true);
      setDragStartDay(start); 
      setDragEndDay(end);
    }
  };


  const filteredTasks = useMemo(() => {
    let tempTasks = tasks.filter(task => selectedCategories.includes(task.category));
    
    if (timeFilter) {
      const today = new Date();
      const interval = {
        start: today,
        end: addWeeks(today, timeFilter),
      };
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
                  onChange={() => {
                    setSelectedCategories(prev =>
                      prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]
                    );
                  }}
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
            onDayMouseEnter={handleDayMouseEnter}
            onTaskEdit={(task) => {
              setSelectedTask(task);
              setIsModalOpen(true);
            }}
          />
        </div>
      </div>
      {isModalOpen && (
        <TaskModal 
          task={selectedTask}         
          startDate={dragStartDay!}
          endDate={dragEndDay!}
          onSave={handleTaskSave}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </DndContext>
  );
}

export default App;