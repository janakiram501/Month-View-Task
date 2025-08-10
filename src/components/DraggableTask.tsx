import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import styles from './DraggableTask.module.css';
import { differenceInCalendarDays } from 'date-fns';

interface DraggableTaskProps {
  id: string;
  name: string;
  category: string;
  startDate: Date;
  endDate: Date;
  onEdit: () => void;
}

export const DraggableTask: React.FC<DraggableTaskProps> = ({ id, name, category, startDate, endDate, onEdit }) => {
  const { attributes, listeners: moveListeners, setNodeRef: moveNodeRef, transform: moveTransform } = useDraggable({
    id: `move-${id}`,
    data: { id, type: 'move', startDate, endDate }
  });

  const { listeners: resizeLeftListeners, setNodeRef: resizeLeftNodeRef, transform: resizeLeftTransform } = useDraggable({
    id: `resize-left-${id}`,
    data: { id, type: 'resize-left', startDate, endDate }
  });

  const { listeners: resizeRightListeners, setNodeRef: resizeRightNodeRef, transform: resizeRightTransform } = useDraggable({
    id: `resize-right-${id}`,
    data: { id, type: 'resize-right', startDate, endDate }
  });

  const duration = differenceInCalendarDays(endDate, startDate) + 1;
  const taskWidth = `calc(${duration * 100}% + ${duration - 1}px)`;

  const transform = moveTransform || resizeLeftTransform || resizeRightTransform;

  const getCategoryClass = (cat: string) => {
    switch (cat) {
      case 'To Do': return styles.todo;
      case 'In Progress': return styles.inProgress;
      case 'Review': return styles.review;
      case 'Completed': return styles.completed;
      default: return styles.default;
    }
  };

  return (
    <div
      ref={moveNodeRef}
      style={{
        transform: transform ? CSS.Translate.toString(transform) : undefined,
        width: taskWidth,
      }}
      className={`${styles.task} ${getCategoryClass(category)}`}
      onClick={onEdit}
    >
      <div ref={resizeLeftNodeRef} className={styles.handleLeft} {...resizeLeftListeners} />
      <div className={styles.taskContent} {...moveListeners} {...attributes}>
        {name}
      </div>
      <div ref={resizeRightNodeRef} className={styles.handleRight} {...resizeRightListeners} />
    </div>
  );
};