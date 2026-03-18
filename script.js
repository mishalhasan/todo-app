/* ====  GLOBAL STATE & DOM ELEMENTS  ==== */

// Main data array storing todos; the source of truth for the app
let todos = [];

// Current filter state; determines which todos are displayed
let currentFilter = "all";

// DOM elements queried once to avoid repeated DOM lookups
const todoForm = document.querySelector("#todo-form");
const todoInput = document.querySelector("#todo-input");
const todoInputError = document.querySelector("#error-message");
const todoList = document.querySelector("#todo-list");
const todoCount = document.querySelector("#todo-count");
const filterButtons = document.querySelectorAll(".filter-btn");
const clearCompletedBtn = document.querySelector("#clear-completed");

/* ====  EVENT HANDLERS  ==== */

/**
 * Handles adding a new todo when the user submits the form.
 * We separate adding from display to centralize state updates,
 * making future changes or testing easier.
 */
function handleFormSubmit(event) {
  event.preventDefault();

  currentFilter = "all";
  const inputText = todoInput.value.trim();

  if (validateInput(inputText)) {
    addTodo(inputText);
    synchDisplayData(); // ensures both UI and localStorage stay consistent
    todoInput.value = ""; // clear input for next todo
  }
}

/**
 * Handles when a user checks or unchecks a todo checkbox.
 * Updates the todo array first, then synchronizes UI and storage.
 * Separating logic like this ensures we maintain single source of truth.
 */
function handleCheckbox(event) {
  if (event.target.matches(".todo-checkbox")) {
    const targetId = event.target.closest(".todo-item").dataset.id;

    const isChecked = event.target.checked;
    event.target.closest(".todo-item").classList.toggle("completed", isChecked);

    updateTodo(targetId, "completed", isChecked);

    // Sync state and UI after change
    synchDisplayData();
  }
}

/**
 * Handles deleting a todo when its delete button is clicked.
 * We remove from the array first, then synchronize storage and UI.
 * This keeps our data-first approach: the array is the source of truth.
 */
function handleDelete(event) {
  if (event.target.matches(".delete-btn")) {
    const listItem = event.target.closest(".todo-item");
    const targetId = listItem.dataset.id;

    const index = todos.findIndex((todo) => todo.id === targetId);
    if (index !== -1) {
      todos.splice(index, 1); // remove todo from array
    }

    synchDisplayData(); // updates both UI and storage
  }
}

/**
 * Handles filtering todos based on which filter button was clicked.
 * Updates the currentFilter state, updates button styling, and refreshes the displayed todos.
 */
function handleFilter(event) {
  const selectedFilter = event.target.dataset.filter;
  currentFilter = selectedFilter;

  // Update button styles so user can see which filter is active

  const currentActive = document.querySelector(".filter-btn.active");
  if (currentActive) {
    currentActive.classList.remove("active");
  }

  event.target.classList.add("active");

  displayTodos(); // refresh UI with the filtered list
}

/**
 * Handles clearing all completed todos from the list.
 * We remove completed items from the array and then sync UI/storage.
 */
function handleClearCompleted() {
  todos = todos.filter((todo) => !todo.completed);
  synchDisplayData();
}

/* ===  HELPER FUNCTIONS RELATED TO TODOS  ===*/

/**
 * Validates todo input to ensure it has at least 3 characters.
 * This prevents empty or too-short todos, keeping data meaningful.
 * Returns true if valid, false otherwise to control form submission.
 */
function validateInput(inputText) {
  if (inputText.length >= 3) {
    todoInputError.classList.remove("show");
    todoInputError.textContent = "";
    return true;
  } else {
    todoInputError.textContent = "Must be at least 3 characters long";
    todoInputError.classList.add("show");
    return false;
  }
}

/**
 * Adds a new todo object to the main array.
 * Keeping this separate allows us to centralize the todo creation logic.
 */

function addTodo(inputText) {
  const todo = {
    id: Date.now().toString(), // simple unique id
    text: inputText,
    completed: false,
    createdAt: Date.now(),
  };

  todos.push(todo); // source of truth updated
}

/**
 * Updates a specific property of a todo by its id.
 * This function mutates the array directly, then display/storage is handled elsewhere.
 */
function updateTodo(targetId, key, value) {
  const todo = todos.find((todo) => todo.id === targetId);
  if (todo) {
    todo[key] = value;
  }
}

/**
 * Returns todos filtered according to currentFilter state.
 * We keep filtering logic here to separate UI concerns from data logic.
 */
function getFilteredTodos() {
  switch (currentFilter) {
    case "active":
      return todos.filter((todo) => !todo.completed);
    case "completed":
      return todos.filter((todo) => todo.completed);
    default:
      return todos; // default all
  }
}

/* === DISPLAY & DOM HELPERS  === */

/**
 * Creates a single todo list item in the DOM.
 * We separate DOM creation to keep UI concerns isolated.
 */
function createCheckBoxItem(todo) {
  const listItem = document.createElement("li");
  listItem.classList.add("todo-item");
  listItem.dataset.id = todo.id;

  listItem.innerHTML = `
    <input type="checkbox" class="todo-checkbox" ${todo.completed ? "checked" : ""}>
    <span class="todo-text">${todo.text}</span>
    <div class="todo-actions">
      <button class="delete-btn">Delete</button>
    </div>
  `;

  const checkbox = listItem.querySelector(".todo-checkbox");
  const deleteBtn = listItem.querySelector(".delete-btn");

  // Accessibility: label each interactive element
  checkbox.setAttribute("aria-label", `Mark ${todo.text} as complete`);
  deleteBtn.setAttribute("aria-label", `Delete ${todo.text}`);

  todoList.appendChild(listItem);
}

/**
 * Renders the todo list in the DOM based on current filter.
 * If no todos exist, shows an appropriate message.
 */
function displayTodos() {
  todoList.innerHTML = "";

  const filteredTodos = getFilteredTodos();

  if (todos.length === 0) {
    todoList.innerHTML =
      '<li class="empty-state">No todos yet. Add one above!</li>';
    return;
  }

  if (filteredTodos.length === 0) {
    todoList.innerHTML =
      '<li class="empty-state">No matching todos for this filter.</li>';
    return;
  }

  filteredTodos.forEach((todo) => createCheckBoxItem(todo));
}

/**
 * Updates the displayed count of active todos.
 * Separating this allows us to call it whenever the state changes.
 */
function displayTodoCount() {
  const activeTodos = todos.filter((todo) => !todo.completed).length;
  const totalTodos = todos.length;
  todoCount.textContent = `${activeTodos} of ${totalTodos} items remaining`;
}

/* ===   SYNC HELPERS  === */

/**
 * Saves the current todos array to localStorage.
 * This ensures persistence between page reloads.
 */
function saveTodos() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

/**
 * Loads todos from localStorage on page load.
 * If parsing fails or no todos exist, we fall back to an empty array.
 */
function loadStorageTodos() {
  try {
    todos = JSON.parse(localStorage.getItem("todos")) || [];
  } catch (er) {
    console.error("JSON Parse Error", er);
    todos = [];
  }
}

/**
 * Central function to synchronize data and UI after any state change.
 * Keeps our pattern consistent: update array first, then call this.
 */
function synchDisplayData() {
  saveTodos();
  displayTodos();
  displayTodoCount();
}

/* === APP INITIALIZATION  === */

document.addEventListener("DOMContentLoaded", () => {
  // Load todos from storage and render initial UI
  loadStorageTodos();
  displayTodos();
  displayTodoCount();

  // Attach all event listeners
  todoForm.addEventListener("submit", handleFormSubmit);
  todoList.addEventListener("change", handleCheckbox);
  todoList.addEventListener("click", handleDelete);

  filterButtons.forEach((button) =>
    button.addEventListener("click", handleFilter),
  );

  clearCompletedBtn.addEventListener("click", handleClearCompleted);
});

console.log("Page is Working");
