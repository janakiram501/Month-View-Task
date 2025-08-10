import React from 'react';
import { eachDayOfInterval, endOfMonth, startOfMonth, format, isToday, isSameDay, isBefore, isAfter } from 'date-fns';
import { DroppableCell } from './DroppableCell';
import { DraggableTask } from './DraggableTask';
import styles from './CalendarGrid.module.css';
interface Task {
  id: string;
  name: string;
  category: 'To Do' | 'In Progress' | 'Review' | 'Completed';
  startDate: Date;
  endDate: Date;
}
interface CalendarGrid {
  tasks: Task[];
  onDayMouseDown: (day: Date) => void;
  onDayMouseUp: (day: Date) => void;
  onDayMouseEnter: (day: Date) => void;
  onTaskEdit: (task: Task) => void;
}

interface CalendarGridProps {
  tasks: Task[];
  onDayMouseDown: (day: Date) => void;
  onDayMouseUp: (day: Date) => void;
  onTaskEdit: (task: Task) => void;
}

const CalendarGrid: React.FC<CalendarGridProps> = ({ tasks, onDayMouseDown, onDayMouseUp, onTaskEdit }) => {
  const currentDate = new Date();
  const startDay = startOfMonth(currentDate);
  const endDay = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: startDay, end: endDay });

  const getTasksForDay = (day: Date) => {
    return tasks.filter(task => {
        const startsOnDay = isSameDay(task.startDate, day);
        const spansToDay = isAfter(task.endDate, day) && isBefore(task.startDate, day);
        return startsOnDay || spansToDay;
    });
  };

  return (
    <div className={styles.grid}>
      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
        <div key={day} className={styles.dayHeader}>
          {day}
        </div>
      ))}
      {daysInMonth.map((day) => {
        const dayTasks = getTasksForDay(day);
        const dayId = format(day, 'yyyy-MM-dd');
        
        return (
          <DroppableCell
            key={dayId}
            id={dayId}
            day={day}
            onDayMouseDown={onDayMouseDown}
            onDayMouseUp={onDayMouseUp}
          >
            <div className={`${styles.dayNumber} ${isToday(day) ? styles.isToday : ''}`}>
              {format(day, 'd')}
            </div>
            {dayTasks.map(task => (
              <DraggableTask 
                key={task.id} 
                id={task.id} 
                name={task.name} 
                category={task.category} 
                startDate={task.startDate}
                endDate={task.endDate}
                onEdit={() => onTaskEdit(task)}
              />
            ))}
          </DroppableCell>
        );
      })}
    </div>
  );
};

export default CalendarGrid;