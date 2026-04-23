"use client";

import { ChangeEvent, useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "@hello-pangea/dnd";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { GripVertical, Search, PlusCircle, X } from "lucide-react";

import { formatText } from "@/shared/utils/formatText";

import { ITask, ITasks } from "@/shared/types/tasks";

import { useTaskStore } from "@/store/tasks";
import { ESocketEvents } from "@/shared/enums/socket";
import { socket } from "@/socket";
import { useLayoutEffect } from "react";
import { Spinner } from "@/components/ui/spinner";

const CreateTasksColumn: React.FC = () => {
  const {
    state: { search, tasks },
    actions: { addTask, removeTask },
  } = useTaskStore();

  const [newTaskContent, setNewTaskContent] = useState<string>("");

  const handleNewTaskContentChange = (e: ChangeEvent<HTMLInputElement>) =>
    setNewTaskContent(e.target.value);

  const handleCreateTask = () => {
    try {
      if (!newTaskContent.trim())
        throw new Error("Task content cannot be empty");

      const newTask = {
        id: `task-${Date.now()}`,
        content: newTaskContent.trim(),
      };

      addTask("create", newTask);

      setNewTaskContent("");
      toast.success("Task has been created");
    } catch (err) {
      toast.error(`Something went wrong: ${err}`);
    }
  };

  const getCreateTasks = () => {
    if (search) {
      return tasks.create.tasks.filter((task: ITask) =>
        task.content.toLowerCase().includes(search.toLowerCase())
      );
    }
    return tasks.create.tasks;
  };

  return (
    <Droppable droppableId="create">
      {(provided) => (
        <Card
          className="w-full sm:w-72 md:w-80 lg:w-96 transition-all h-96"
          ref={provided.innerRef}
          {...provided.droppableProps}
        >
          <CardHeader>
            <CardTitle>Create Tasks</CardTitle>
            <div className="mt-4 flex items-center gap-2">
              <Input
                placeholder="Task title"
                value={newTaskContent}
                onChange={handleNewTaskContentChange}
              />
              <Button variant="outline" onClick={handleCreateTask}>
                <PlusCircle />
                Create Task
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="mt-4 flex flex-col gap-2">
              {!getCreateTasks().length && <p>No tasks found.</p>}

              {getCreateTasks().map((item, index) => (
                <Draggable key={item.id} draggableId={item.id} index={index}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      className={`group relative p-3 mb-2 rounded-md text-sm border transition-colors ${
                        snapshot.isDragging
                          ? "bg-primary/20 border-primary"
                          : "bg-muted"
                      }`}
                    >
                      <div {...provided.dragHandleProps}>
                        <GripVertical
                          className="absolute left-2 top-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing border rounded"
                          size={20}
                          color="gray"
                        />
                      </div>

                      <span className="font-medium pl-5">
                        {formatText(item.content)}
                      </span>
                      <Button
                        variant="ghost"
                        onClick={() => removeTask("create", item.id)}
                        className="absolute md:hidden md:group-hover:flex right-0 -translate-y-1/2 top-1/2 p-0 max-md:text-red-500 md:hover:text-red-500"
                      >
                        <X />
                      </Button>
                    </div>
                  )}
                </Draggable>
              ))}
            </div>
            {provided.placeholder}
          </CardContent>
        </Card>
      )}
    </Droppable>
  );
};

const ReorderTasksColumn: React.FC = () => {
  const {
    state: { search, tasks },
    actions: { removeTask },
  } = useTaskStore();

  const getReorderTasks = () => {
    if (search) {
      return tasks.reorder.tasks.filter((task: ITask) =>
        task.content.toLowerCase().includes(search.toLowerCase())
      );
    }
    return tasks.reorder.tasks;
  };

  return (
    <Droppable droppableId="reorder">
      {(provided) => (
        <Card
          className="w-full sm:w-72 md:w-80 lg:w-96"
          ref={provided.innerRef}
          {...provided.droppableProps}
        >
          <CardHeader>Reorder Tasks</CardHeader>
          <CardContent>
            <div className="mt-4 flex flex-col gap-2">
              {!getReorderTasks().length && <p>No tasks found.</p>}

              {getReorderTasks().map((item, index) => (
                <Draggable key={item.id} draggableId={item.id} index={index}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      className={`group relative p-3 mb-2 rounded-md text-sm border transition-colors ${
                        snapshot.isDragging
                          ? "bg-primary/20 border-primary"
                          : "bg-muted"
                      }`}
                    >
                      <div {...provided.dragHandleProps}>
                        <GripVertical
                          className="absolute left-2 top-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing border rounded"
                          size={20}
                          color="gray"
                        />
                      </div>

                      <span className="font-medium pl-5">
                        {formatText(item.content)}
                      </span>
                      <Button
                        variant="ghost"
                        onClick={() => removeTask("reorder", item.id)}
                        className="absolute md:hidden md:group-hover:flex right-0 -translate-y-1/2 top-1/2 p-0 max-md:text-red-500 md:hover:text-red-500"
                      >
                        <X />
                      </Button>
                    </div>
                  )}
                </Draggable>
              ))}
            </div>
            {provided.placeholder}
          </CardContent>
        </Card>
      )}
    </Droppable>
  );
};

const DashboardTasks: React.FC = () => {
  const {
    state: { search, tasks },
    actions: { setSearch, reorderTasks },
  } = useTaskStore();

  const handleSearch = (e: ChangeEvent<HTMLInputElement>) =>
    setSearch(e.target.value.toLowerCase());

  const handleDragEnd = useCallback(
    (result: DropResult) => {
      reorderTasks(result);
    },
    [reorderTasks]
  );

  const [tasksState, setTasksState] = useState<ITasks>(tasks);
  const [isConnected, setIsConnected] = useState(false);
  const [transport, setTransport] = useState("N/A");
  const [hasRequestedHistory, setHasRequestedHistory] = useState(false);

  const hasConnectedRef = useRef(false);

  const handleConnect = useCallback(() => {
    if (hasConnectedRef.current) return;
    hasConnectedRef.current = true;

    console.log("Connected to server");

    setIsConnected(true);
    setTransport(socket.io.engine.transport.name);

    if (!hasRequestedHistory) {
      setTimeout(() => {
        socket.emit(ESocketEvents.PREVIOUS_ORDER);
      }, 200);
      setHasRequestedHistory(true);
    }

    socket.io.engine.on(ESocketEvents.UPGRADE, (t) => {
      setTransport(t.name);
    });
  }, [hasRequestedHistory]);

  const handleDisconnect = () => {
    console.log("Disconnected from server");
    setIsConnected(false);
    setTransport("N/A");
  };

  useEffect(() => {
    console.log("Initializing socket...");

    const alreadyConnected = socket.connected;

    if (alreadyConnected) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      handleConnect();
    }
    if (!alreadyConnected) {
      socket.on(ESocketEvents.CONNECTION, handleConnect);
    }

    socket.on(ESocketEvents.CONNECTION, handleConnect);
    socket.on(ESocketEvents.DISCONNECT, handleDisconnect);

    return () => {
      socket.off(ESocketEvents.CONNECTION, handleConnect);
      socket.off(ESocketEvents.DISCONNECT, handleDisconnect);
    };
  }, [handleConnect]);

  useEffect(() => {
    const handleSetTasks = (newTasks: ITasks) => {
      console.log("Received updated tasks from server:", newTasks);
      setTasksState(newTasks);
    };

    socket.on(ESocketEvents.SET_TASKS, handleSetTasks);

    return () => {
      socket.off(ESocketEvents.SET_TASKS, handleSetTasks);
    };
  }, [tasksState, setTasksState]);

  return (
    <section className="flex flex-col items-center justify-center gap-6 p-4 bg-background sm:min-h-screen max-sm:mt-20">
      <div className="w-full sm:max-w-3xl">
        <div>
          <h2 className="text-2xl font-bold mb-4 text-center">
            Task Drag & Drop
          </h2>
          <p className="text-sm text-center mb-6">
            Socket Status:{" "}
            <span
              className={
                isConnected
                  ? "text-green-500 font-medium"
                  : "text-red-500 font-medium"
              }
            >
              {isConnected ? "Connected" : "Disconnected"}
            </span>
            {" | "}Transport: <span className="font-medium">{transport}</span>
          </p>
        </div>

        {!isConnected && (
          <p className="text-center">
            <Spinner className="w-16 h-16 mx-auto" />
          </p>
        )}
        {isConnected && (
          <>
            <div className="relative w-full mb-4">
              <Input
                type="text"
                value={search}
                onChange={handleSearch}
                placeholder="Search tasks..."
                className="text-sm pl-8 py-4"
              />
              <Search className="absolute h-4 w-4 text-muted-foreground right-5 left-2 top-1/2 -translate-y-1/2" />
            </div>
            <DragDropContext onDragEnd={handleDragEnd}>
              <div className="flex gap-5 w-full justify-center max-sm:flex-col">
                <CreateTasksColumn />
                <ReorderTasksColumn />
              </div>
            </DragDropContext>
          </>
        )}
      </div>
    </section>
  );
};

export default DashboardTasks;
