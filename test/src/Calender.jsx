import React, { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import './MyCalendar.css';
import image from "../src/images/profile-pic-project.jpg"
import Clock from './clock';

const MyCalendar = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [todoList, setTodoList] = useState(() => {
    const savedTodoList = localStorage.getItem('todoList');
    return savedTodoList ? JSON.parse(savedTodoList) : {};
  });
  const [completedDates, setCompletedDates] = useState([]);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    const dates = Object.keys(todoList).filter(date => {
      return todoList[date].every(todo => todo.completed);
    });
    setCompletedDates(dates);
    localStorage.setItem('todoList', JSON.stringify(todoList));
  }, [todoList]);

  useEffect(() => {
    if (Object.keys(todoList).length === 0) {
      initializeDefaultTasks();
    }
  }, []);

  const initializeDefaultTasks = () => {
    const defaultTasks = {
      '2024-04-17': [
        { id: 1, text: 'Chest Workout', completed: false },
        { id: 2, text: 'Triceps', completed: false },
        { id: 3, text: 'plank 2 min', completed: false }
      ],
      '2024-04-18': [
        { id: 4, text: 'Cardio 20 min', completed: false },
        { id: 5, text: 'Rest', completed: false },
      ],
      
    };
    setTodoList(defaultTasks);
  };

  const onChange = (date) => {
    setSelectedDate(date);
  };

  const addTodo = (date, text) => {
    const updatedTodoList = { ...todoList };
    const todosForDate = updatedTodoList[date] || [];
    const newTodo = { id: Date.now(), text, completed: false };
    updatedTodoList[date] = [...todosForDate, newTodo];
    setTodoList(updatedTodoList);
  };

  const toggleTodoCompletion = (date, id) => {
    const updatedTodoList = { ...todoList };
    updatedTodoList[date] = updatedTodoList[date].map(todo => {
      if (todo.id === id) {
        return { ...todo, completed: !todo.completed };
      }
      return todo;
    });
    setTodoList(updatedTodoList);
  };

  const deleteTodo = (date, id) => {
    const updatedTodoList = { ...todoList };
    updatedTodoList[date] = updatedTodoList[date].filter(todo => todo.id !== id);
    setTodoList(updatedTodoList);
  };

  const handleRightClick = (e, index) => {
    e.preventDefault();
    e.currentTarget.style.backgroundColor = '#ff7f50';
  };

  const tileContent = ({ date, view }) => {
    if (view === 'month') {
      const dateString = date.toISOString().split('T')[0];
      if (completedDates.includes(dateString)) {
        return <div className="completed-tile"></div>;
      }
    }
    return null;
  };

  useEffect(() => {
    let streakCount = 0;
    let currentDate = new Date(selectedDate);
    while (true) {
      const dateString = currentDate.toISOString().split('T')[0];
      if (completedDates.includes(dateString)) {
        streakCount++;
        currentDate.setDate(currentDate.getDate() - 1); 
      } else {
        break;
      }
    }
    setStreak(streakCount);
  }, [completedDates, selectedDate]);

  return (
    <div className="calendar-container">
      
      <div className="calendar">
        <h2>{selectedDate.toLocaleDateString()}</h2>
        <Calendar onChange={onChange} value={selectedDate} tileContent={tileContent} />
      </div>
      <div className="todo-list">
        <div className='todo-list-1'>
          <div className='profile'>
            <div><img src={image} alt="" /></div>
            <h6>Username</h6>
          </div>
          <div className='clock'>
          <div><Clock/></div>
          <h6>Clock</h6>
          </div>
        </div>
        <div className='todo-list-2'>
        <h2 className='exercises'>Exercises for today {selectedDate.toLocaleDateString()}</h2>
        <ul>
          {(todoList[selectedDate.toISOString().split('T')[0]] || []).map((todo, index) => (
            <li 
              key={index}
              onContextMenu={(e) => handleRightClick(e, index)}
            >
              <input
                type="checkbox"
                className='checkbox-todo'
                checked={todo.completed}
                onChange={() => toggleTodoCompletion(selectedDate.toISOString().split('T')[0], todo.id)}
              />
              <span className={todo.completed ? 'completed' : ''}>{todo.text}</span>
              <button className="delete-button" onClick={() => deleteTodo(selectedDate.toISOString().split('T')[0], todo.id)}>Delete</button>
            </li>
          ))}
        </ul>
        <input
        className='input-task'
          type="text"
          placeholder="Add a todo..."
          onKeyPress={(e) => {
            if (e.key === 'Enter') {
              addTodo(selectedDate.toISOString().split('T')[0], e.target.value);
              e.target.value = '';
            }
          }}
        />
        <div className="streak-text">
          {`Current Streak: ${streak} days`}
        </div>
      </div>
        </div>
    </div>
  );
};

export default MyCalendar;