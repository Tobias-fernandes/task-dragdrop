import { ITask, ITasks } from "@/shared/types/tasks";
import { DropResult } from "@hello-pangea/dnd";
interface ITaskState {
  state: {
    tasks: ITasks;
    search: string;
  };
  actions: {
    setTasks: (tasks: ITasks) => void;
    addTask: (columnId: string, task: ITask) => void;
    reorderTasks: (result: DropResult) => void;
    setSearch: (search: string) => void;
    removeTask: (columnId: string, taskId: string) => void;
    clearTasks: () => void;
  };
}

export type { ITaskState };
