
export  interface Task {
  id: string;
  name: string;
  category: 'To Do' | 'In Progress' | 'Review' | 'Completed';
  startDate: Date;
  endDate: Date;
}
