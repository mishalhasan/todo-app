/*GLOBAL Variables*/

//State Trackers: keeps track of all added todos, added as a single object for easier maintainence/tracking
let todos = [];
let currentFilter = "all"; //default filter all

//DOM ELEMENTS: declared/queried outside of event listener to avoid out of scope issue
const todoForm = document.querySelector("#todo-form");
const todoInput = document.querySelector("#todo-input");
const todoInputError = document.querySelector("#error-message");
const todoList = document.querySelector("#todo-list");
const addBttn = document.querySelector(".add-btn");
const todoCount = document.querySelector("#todo-count");
const filterButtons = document.querySelectorAll(".filter-btn");
const clearCompletedBtn = document.querySelector("#clear-completed");

/*HELPER Functions*/

//Prevents page load and updates page to show user new todo added
//Only updates page with a single todo item based on data management
function handleFormSubmit(event) {
  event.preventDefault();

  const inputText = todoInput.value.trim();
  if (validateInput(inputText)) {
    //Adds todo to data
    addTodo(inputText);
    //Update Local storage & display checkboxes with updated count
    synchDisplayData();
    todoInput.value = "";
  }
}
//Save todos array in local storage for data persistence and grab last todo in todos to display it on page
//Only 1 todo created based on data flow setup to ensure consistency and maintain array as main source of data
//Data Flow: User sends data -> added to to todo array -> saved into localStorage & displayed on page, rendered based on state change
function saveTodos() {
  localStorage.setItem("todos", JSON.stringify(todos));
}
//Displays todos as list items, if no todos: displays nothing,
//Otherwise displays each todo item as a checkbox item - adds CSS styling as neccessary
//Displays all todo items from todo array to makesure data flow is simple and easy to maintain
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

  filteredTodos.forEach((todo) => {
    createCheckBoxItem(todo);
  });
}

function displayTodoCount() {
  const activeTodos = todos.filter((todo) => !todo.completed).length;
  const totalTodos = todos.length;

  todoCount.textContent = `${activeTodos} of ${totalTodos} items remaining`;
}

//On page load, grabs todos array from local storage. Displays result.
function loadStorageTodos() {
  try {
    todos = JSON.parse(localStorage.getItem("todos")) || [];
  } catch (er) {
    console.error("JSON Parse Error", er);
    todos = [];
  }
}

//Creates each todo-list checkbox item with a delete button and user inputed text from todo-array & appends it to the DOM
//Only one checkbox item is created to maintain control over how many elements are added.
function createCheckBoxItem(todo) {
  const listItem = document.createElement("li");
  listItem.classList.add("todo-item");
  listItem.dataset.id = todo.id;

  listItem.innerHTML = `
  <input type="checkbox" class="todo-checkbox">
  <span class="todo-text"></span>
  <div class="todo-actions">
    <button class="delete-btn">Delete</button>
  </div>
`;
  const checkbox = listItem.querySelector(".todo-checkbox");
  const todoText = listItem.querySelector(".todo-text");
  const deleteBtn = listItem.querySelector(".delete-btn");

  todoText.textContent = todo.text;
  checkbox.setAttribute("aria-label", `Mark ${todo.text} as complete`);
  deleteBtn.setAttribute("aria-label", `Delete ${todo.text}`);
  todoList.appendChild(listItem);
}

//Function takes in pre-sanitized text, sanitization occurs in form handler
//Deals with errors and checks if user types enough information -> adds css styling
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

//Creats todo object and adds it to todos array. Seperated to maintain data integrity.
//Sanitization occurs before validation of text thus, only sanitized text should be sent through
function addTodo(inputText) {
  const todo = {
    id: Date.now().toString(),
    text: inputText,
    completed: false,
    createdAt: Date.now(),
  };

  todos.push(todo);
}

//Handles checkboxes for todo-items, based on todo checked status, updates todo in todos array
//Isolated check handle to ensure no accidental deletes
function handleCheckbox(event) {
  if (event.target.matches(".todo-checkbox")) {
    const targetId = event.target.closest(".todo-item").dataset.id;

    if (event.target.checked) {
      event.target.closest(".todo-item").classList.add("completed");
      updateTodo(targetId, "completed", true);
    } else {
      event.target.closest(".todo-item").classList.remove("completed");
      updateTodo(targetId, "completed", false);
    }
  }

  synchDisplayData();
}

//Updates any todo object using id to locate in todo in todos array.
//Setup dynamically so any future changes or updates are easy to implement
function updateTodo(targetId, key, value) {
  const currentTodo = todos.find((todo) => todo.id === targetId);
  if (currentTodo) {
    currentTodo[key] = value; // mutates original array object
  }
}

function handleFilter(event) {
  const selectedFilter = event.target.dataset.filter;
  currentFilter = selectedFilter;

  for (const button of filterButtons) {
    button.classList.remove("active");
  }
  event.target.classList.add("active");
  displayTodos();
}

function getFilteredTodos() {
  if (currentFilter === "active") {
    return todos.filter(function (todo) {
      return !todo.completed;
    });
  }

  if (currentFilter === "completed") {
    return todos.filter(function (todo) {
      return todo.completed;
    });
  }

  return todos; //default is set to all, returns everything
}

//Checks to see if event bubbling is from delete button, then grabs list item and uses its id to delete from todos
//Then updates local storage with updated todos array and removes list item via rerendereing the page to update UI, keeping a data-firs approach on state change.
// Requires update in 2 places to synchronize data, & UI, on the todos array itself, and local storage
function handleDelete(event) {
  if (event.target.matches(".delete-btn")) {
    const listItem = event.target.closest(".todo-item");
    const targetId = listItem.dataset.id;
    const index = todos.findIndex((todo) => todo.id === targetId);
    if (index !== -1) {
      todos.splice(index, 1);
    }

    synchDisplayData();
  }
}

//Clears selected checkbox items essentially marked as completed in one user interaction
function handleClearCompleted(event) {
  todos = todos.filter(function (todo) {
    return !todo.completed;
  });

  synchDisplayData();
}

//Synchronizes update to todos array and user interface to ensure state reflects storage
function synchDisplayData() {
  saveTodos();
  displayTodos();
  displayTodoCount();
}

/*APP Initialization*/

document.addEventListener("DOMContentLoaded", () => {
  //Load State & render UI
  loadStorageTodos();
  displayTodos();
  displayTodoCount();

  //Attach Listeners,
  //note two listeners on todoList to seperate different actions with different resolutions
  todoForm.addEventListener("submit", handleFormSubmit);
  todoList.addEventListener("change", handleCheckbox);
  todoList.addEventListener("click", handleDelete);

  filterButtons.forEach((button) => {
    button.addEventListener("click", handleFilter);
  });

  clearCompletedBtn.addEventListener("click", handleClearCompleted);
});

console.log("Page is Working");
