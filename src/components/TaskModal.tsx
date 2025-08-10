import React, { useState, useEffect } from 'react';
import styles from './TaskModal.module.css';

interface Task {
  id: string;
  name: string;
  category: 'To Do' | 'In Progress' | 'Review' | 'Completed';
  startDate: Date;
  endDate: Date;
}

interface TaskModalProps {
  task: Task | null;
  startDate: Date;
  endDate: Date;
  onSave: (task: Task) => void;
  onClose: () => void;
}

const TaskModal: React.FC<TaskModalProps> = ({ task, startDate, endDate, onSave, onClose }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<'To Do' | 'In Progress' | 'Review' | 'Completed'>('To Do');

  useEffect(() => {
    if (task) {
      setName(task.name);
      setCategory(task.category);
    } else {
      setName('');
      setCategory('To Do');
    }
  }, [task]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newTask = {
      id: task ? task.id : `task-${Date.now()}`,
      name,
      category,
      startDate: task ? task.startDate : startDate,
      endDate: task ? task.endDate : endDate,
    };
    onSave(newTask);
    onClose();
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <h2>{task ? 'Edit Task' : 'Create New Task'}</h2>
        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label>Task Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className={styles.formGroup}>
            <label>Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value as any)}>
              <option>To Do</option>
              <option>In Progress</option>
              <option>Review</option>
              <option>Completed</option>
            </select>
          </div>
          <div className={styles.buttonGroup}>
            <button type="submit" className={styles.saveButton}>Save</button>
            <button type="button" onClick={onClose} className={styles.cancelButton}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;