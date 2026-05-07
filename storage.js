import { initializeApp } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-app.js";
import {
  getDatabase,
  ref,
  push,
  update,
  remove,
  onValue,
  query,
  orderByChild,
} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyD1mmuzPClimbeIW8sTxNQoL35H0-Y3Zu0",
  authDomain: "noona-todo-backend-ddecf.firebaseapp.com",
  databaseURL: "https://noona-todo-backend-ddecf-default-rtdb.firebaseio.com",
  projectId: "noona-todo-backend-ddecf",
  storageBucket: "noona-todo-backend-ddecf.firebasestorage.app",
  messagingSenderId: "813054276020",
  appId: "1:813054276020:web:ecf8e6d523bd38eaa782e1",
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const todosRef = ref(db, "todos");

export function subscribeTodos(onChange, onError) {
  const q = query(todosRef, orderByChild("createdAt"));
  return onValue(
    q,
    (snapshot) => {
      const todos = [];
      snapshot.forEach((child) => {
        const data = child.val() || {};
        todos.push({
          id: child.key,
          text: typeof data.text === "string" ? data.text : "",
          done: Boolean(data.done),
          createdAt: typeof data.createdAt === "number" ? data.createdAt : 0,
        });
      });
      todos.reverse();
      onChange(todos);
    },
    (err) => {
      console.error("Realtime Database 구독 실패:", err);
      if (onError) onError(err);
    }
  );
}

export async function createTodo(text) {
  return push(todosRef, {
    text,
    done: false,
    createdAt: Date.now(),
  });
}

export async function updateTodoFields(id, fields) {
  return update(ref(db, `todos/${id}`), fields);
}

export async function deleteTodoById(id) {
  return remove(ref(db, `todos/${id}`));
}
