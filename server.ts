import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { ITasks } from "@/shared/types/tasks";
// import { initialTasksData } from "@/store/tasks/constants";
import { ESocketEvents } from "@/shared/enums/socket";

const hostname = "localhost";
const port = 4000;

const app = express();
const httpServer = createServer(app);

const tasks: ITasks = {
  create: {
    id: "create",
    title: "Create",
    tasks: [
      { id: "task-1", content: "aaaaaaaaaaaaaaa" },
      { id: "task-2", content: "vvvvvvvvvvvvvvvvvvvvvvvvv" },
      { id: "task-3", content: "xxxxxxxxxxxxxxxxxxxxxxxx" },
    ],
  },
  reorder: {
    id: "reorder",
    title: "Reorder",
    tasks: [
      { id: "task-4", content: "Develop login system" },
      { id: "task-5", content: "Adjust mobile design" },
    ],
  },
};

const io = new Server(httpServer, {
  cors: {
    origin: ["http://localhost:3000"],
    methods: ["GET", "POST"],
    credentials: true,
  },
});

io.on(ESocketEvents.CONNECTION, (socket) => {
  console.log(`New client connected: ${socket.id}`);

  socket.on(ESocketEvents.SET_TASKS, (data) => {
    console.log(`Received tasks data from ${socket.id}`);
    socket.broadcast.emit(ESocketEvents.SET_TASKS, data);
  });

  socket.on(ESocketEvents.CREATE_TASK, (newTask: string) => {
    console.log(`Received new task from ${socket.id}: ${newTask}`);
    socket.broadcast.emit(ESocketEvents.CREATE_TASK, newTask);
  });

  socket.on(ESocketEvents.PREVIOUS_ORDER, () => {
    console.log(`Sending previous order tasks to ${socket.id}`);
    socket.broadcast.emit(ESocketEvents.PREVIOUS_ORDER, tasks);
  });

  socket.on(ESocketEvents.REORDER, (newOrder: ITasks) => {
    console.log(`Received new order from ${socket.id}`);
    socket.broadcast.emit(ESocketEvents.REORDER, newOrder);
  });

  socket.on(ESocketEvents.DELETE_TASK, (taskId: string) => {
    console.log(
      `Received delete task request for task ${taskId} from ${socket.id}`
    );
    socket.broadcast.emit(ESocketEvents.DELETE_TASK, taskId);
  });

  socket.on(ESocketEvents.DISCONNECT, () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

httpServer.listen(port, () => {
  console.log(`Server ready at http://${hostname}:${port}`);
});
