export interface Task {
  id: number;
  userEmail: string;
  title: string;
  category: string;
  priority: 'Baja' | 'Media' | 'Alta';
  completed: boolean;
  points: number;
}
