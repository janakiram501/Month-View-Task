import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import styles from './DroppableCell.module.css';

interface DroppableCellProps {
  id: string;
  children?: React.ReactNode;
  day: Date;
  onDayMouseDown: (day: Date) => void;
  onDayMouseUp: (day: Date) => void;
}

export const DroppableCell: React.FC<DroppableCellProps> = ({ id, children, day, onDayMouseDown, onDayMouseUp }) => {
  const { isOver, setNodeRef } = useDroppable({
    id: `day-${id}`,
  });

  const activeStyle = isOver ? { backgroundColor: 'rgba(0, 0, 255, 0.1)' } : {};

  return (
    <div
      ref={setNodeRef}
      className={styles.cell}
      style={activeStyle}
      onMouseDown={() => onDayMouseDown(day)}
      onMouseUp={() => onDayMouseUp(day)}
    >
      {children}
    </div>
  );
};