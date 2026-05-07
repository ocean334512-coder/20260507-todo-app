import {
  subscribeTodos,
  createTodo,
  updateTodoFields,
  deleteTodoById,
} from "./storage.js";

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const emptyState = document.getElementById("empty-state");
const remainingCount = document.getElementById("remaining-count");
const filterButtons = document.querySelectorAll(".filter");

let todos = [];
let filter = "all";
let editingId = null;
let isLoading = true;

async function handleAdd(text) {
  const trimmed = text.trim();
  if (!trimmed) return;
  try {
    await createTodo(trimmed);
  } catch (err) {
    console.error("할 일 추가 실패:", err);
    alert("할 일을 추가하지 못했습니다. 콘솔을 확인하세요.");
  }
}

async function toggleDone(id, currentDone) {
  try {
    await updateTodoFields(id, { done: !currentDone });
  } catch (err) {
    console.error("완료 상태 변경 실패:", err);
  }
}

async function removeTodo(id) {
  if (editingId === id) editingId = null;
  try {
    await deleteTodoById(id);
  } catch (err) {
    console.error("삭제 실패:", err);
  }
}

async function updateText(id, nextText) {
  const trimmed = nextText.trim();
  editingId = null;
  if (!trimmed) {
    await removeTodo(id);
    return;
  }
  try {
    await updateTodoFields(id, { text: trimmed });
  } catch (err) {
    console.error("수정 실패:", err);
    render();
  }
}

function startEdit(id) {
  editingId = id;
  render();
  const editInput = list.querySelector(".todo-item__edit");
  if (editInput) {
    editInput.focus();
    editInput.setSelectionRange(editInput.value.length, editInput.value.length);
  }
}

function cancelEdit() {
  editingId = null;
  render();
}

function setFilter(next) {
  filter = next;
  filterButtons.forEach((btn) => {
    const isActive = btn.dataset.filter === filter;
    btn.classList.toggle("is-active", isActive);
    btn.setAttribute("aria-selected", String(isActive));
  });
  render();
}

function getVisibleTodos() {
  if (filter === "active") return todos.filter((t) => !t.done);
  if (filter === "done") return todos.filter((t) => t.done);
  return todos;
}

function createTodoElement(todo) {
  const li = document.createElement("li");
  li.className = "todo-item" + (todo.done ? " is-done" : "");
  li.dataset.id = todo.id;

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "todo-item__checkbox";
  checkbox.checked = todo.done;
  checkbox.setAttribute("aria-label", `"${todo.text}" 완료 표시`);
  checkbox.addEventListener("change", () => toggleDone(todo.id, todo.done));
  li.appendChild(checkbox);

  if (editingId === todo.id) {
    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.className = "todo-item__edit";
    editInput.value = todo.text;
    editInput.maxLength = 200;
    editInput.setAttribute("aria-label", "할 일 수정");

    const commit = () => updateText(todo.id, editInput.value);

    editInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        commit();
      } else if (e.key === "Escape") {
        e.preventDefault();
        cancelEdit();
      }
    });
    editInput.addEventListener("blur", () => {
      if (editingId === todo.id) commit();
    });

    li.appendChild(editInput);
  } else {
    const text = document.createElement("span");
    text.className = "todo-item__text";
    text.textContent = todo.text;
    text.title = "더블클릭하여 수정";
    text.addEventListener("dblclick", () => startEdit(todo.id));
    li.appendChild(text);
  }

  const actions = document.createElement("div");
  actions.className = "todo-item__actions";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "icon-btn";
  editBtn.setAttribute("aria-label", "수정");
  editBtn.textContent = "수정";
  editBtn.addEventListener("click", () => {
    if (editingId === todo.id) {
      cancelEdit();
    } else {
      startEdit(todo.id);
    }
  });
  actions.appendChild(editBtn);

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "icon-btn icon-btn--danger";
  deleteBtn.setAttribute("aria-label", "삭제");
  deleteBtn.textContent = "삭제";
  deleteBtn.addEventListener("click", () => removeTodo(todo.id));
  actions.appendChild(deleteBtn);

  li.appendChild(actions);
  return li;
}

function render() {
  const visible = getVisibleTodos();
  list.replaceChildren(...visible.map(createTodoElement));

  const isEmpty = visible.length === 0;
  emptyState.hidden = !isEmpty;
  if (isEmpty) {
    if (isLoading) {
      emptyState.textContent = "불러오는 중...";
    } else if (filter === "active") {
      emptyState.textContent = "진행 중인 할 일이 없습니다.";
    } else if (filter === "done") {
      emptyState.textContent = "완료된 할 일이 없습니다.";
    } else {
      emptyState.textContent =
        "할 일이 없습니다. 위에서 새 할 일을 추가해보세요.";
    }
  }

  const remaining = todos.filter((t) => !t.done).length;
  remainingCount.textContent = `남은 할 일 ${remaining}개`;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const value = input.value;
  input.value = "";
  input.focus();
  handleAdd(value);
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => setFilter(btn.dataset.filter));
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && editingId) {
    cancelEdit();
  }
});

subscribeTodos(
  (next) => {
    todos = next;
    isLoading = false;
    render();
  },
  () => {
    isLoading = false;
    emptyState.textContent =
      "Firestore에 연결할 수 없습니다. 보안 규칙과 네트워크를 확인하세요.";
    emptyState.hidden = false;
  }
);

render();
