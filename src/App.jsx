import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [text, setText] = useState('');
  const [todos, setTodos] = useState(() => {
    const savedTodos = localStorage.getItem('todos');
    return savedTodos
      ? JSON.parse(savedTodos).map((todo) => {
        if (typeof todo === 'string') {
          return { text: todo, completed: false, date: '' };
        }
        return { ...todo, date: typeof todo.date === 'string' ? todo.date : '' };
      })
      : [];
  });
  const [isLampOn, setIsLampOn] = useState(false);
  const [draggedTodoIndex, setDraggedTodoIndex] = useState(null);

  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);

  const handleAddTodo = (e) => {
    e.preventDefault();
    if (text.trim() === '') {
      return;
  }
    setTodos([...todos, { text: text.trim(), completed: false, date: '' }]);
    setText('');
  };

  const handleDeleteTodo = (indexToDelete) => {
    setTodos(todos.filter((_, index) => index !== indexToDelete));
  };

  const handleTodoDragStart = (event, index) => {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', String(index));
    setDraggedTodoIndex(index);
  };

  const handleTrashDrop = (event) => {
    event.preventDefault();
    const draggedIndex = event.dataTransfer.getData('text/plain');
    const indexToDelete = Number(draggedIndex);

    if (draggedIndex !== '' && Number.isInteger(indexToDelete) && indexToDelete >= 0 && indexToDelete < todos.length) {
      handleDeleteTodo(indexToDelete);
    }
    setDraggedTodoIndex(null);
  };

  const handleToggleTodo = (indexToToggle) => {
    setTodos((currentTodos) =>
      currentTodos.map((todo, index) =>
        index === indexToToggle ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const handleDateChange = (indexToChange, date) => {
    setTodos((currentTodos) =>
      currentTodos.map((todo, index) =>
        index === indexToChange ? { ...todo, date } : todo
      )
    );
  };

  return (
    <div className={`app-shell${isLampOn ? ' lamp-on' : ''}`}>
      <div className="app-layout">
        <div className={`lamp-illustration${isLampOn ? ' is-on' : ''}`}>
          <img src="/desk-lamp.svg" alt="" />
          <button
            className="lamp-rope"
            type="button"
            aria-label={`Pull the lamp cord to turn it ${isLampOn ? 'off' : 'on'}`}
            aria-pressed={isLampOn}
            onClick={() => setIsLampOn((currentState) => !currentState)}
          />
        </div>
        <main className="App">
          <header className="app-header">
            <h1>Todo List App</h1>
          </header>
          <form className="todo-form" onSubmit={handleAddTodo}>
            <input className="todo-input" type="text" placeholder="Add a new todo..." value={text} onChange={(e) => setText(e.target.value)} />
            <button className="add-button" type="submit">Add</button>
          </form>
          <ul>
            {todos.map((todo, index) => (
              <li
                className={`todo-item${draggedTodoIndex === index ? ' is-dragging' : ''}`}
                key={index}
                draggable="true"
                onDragStart={(event) => handleTodoDragStart(event, index)}
                onDragEnd={() => setDraggedTodoIndex(null)}
              >
                <div className="todo-details">
                  <input
                    className="todo-checkbox"
                    type="checkbox"
                    checked={todo.completed}
                    aria-label={`Mark "${todo.text}" as ${todo.completed ? 'incomplete' : 'complete'}`}
                    onChange={() => handleToggleTodo(index)}
                  />
                  <span className={`todo-text${todo.completed ? ' is-completed' : ''}`}>
                    {todo.text}
                  </span>
                  <input
                    className="todo-date"
                    type="date"
                    value={todo.date}
                    onChange={(e) => handleDateChange(index, e.target.value)}
                  />
                </div>
              </li>
            ))}
          </ul>
        </main>
        <div
          className={`trash-dropzone${draggedTodoIndex !== null ? ' is-ready' : ''}`}
          role="region"
          aria-label="Trash can. Drop a todo here to delete it."
          onDragOver={(event) => {
            event.preventDefault();
            event.dataTransfer.dropEffect = 'move';
          }}
          onDrop={handleTrashDrop}
        >
          <img src="/trash-can.svg" alt="" />
          <span>{draggedTodoIndex !== null ? 'Drop here to delete' : 'Drag a todo here to delete'}</span>
        </div>
      </div>
    </div>
  )
}

export default App
