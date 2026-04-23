// import io from "socket.io-client";

// const socket = io("http://localhost:4000", {
//   transports: ["websocket"],
// });

// export { socket };

// src/socket/index.ts
import { io } from "socket.io-client";

export const socket =
  typeof window !== "undefined"
    ? io("http://localhost:4000", {
        transports: ["websocket"],
        autoConnect: true,
      })
    : ({} as ReturnType<typeof io>); // evita erro no SSR
