interface Task {
  id: string;
  content: string;
}

interface Column {
  id: string;
  title: string;
  tasks: Task[];
}

// type Columns = Record<string, Column>;

type Tasks = {
  create: Column;
  reorder: Column;
};

type ITask = Task;
type IColumn = Column;
type ITasks = Tasks;

export type { ITask, IColumn, ITasks };
