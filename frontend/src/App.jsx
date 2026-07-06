import React, { useEffect, useState } from 'react';

// Relative path — nginx proxies /api/* to the backend service.
// This is what keeps frontend + backend loosely coupled: the frontend
// never needs to know the backend's actual hostname/port.
const API = '/api';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState('loading'); // loading | ok | error
  const [backendHealth, setBackendHealth] = useState(null);

  const fetchTasks = async () => {
    try {
      const res = await fetch(`${API}/tasks`);
      if (!res.ok) throw new Error('Failed to fetch tasks');
      const data = await res.json();
      setTasks(data);
      setStatus('ok');
    } catch (err) {
      setStatus('error');
    }
  };

  const fetchHealth = async () => {
    try {
      const res = await fetch(`${API}/health`);
      const data = await res.json();
      setBackendHealth(data);
    } catch {
      setBackendHealth({ status: 'unreachable' });
    }
  };

  useEffect(() => {
    fetchTasks();
    fetchHealth();
    const interval = setInterval(fetchHealth, 10000);
    return () => clearInterval(interval);
  }, []);

  const addTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    await fetch(`${API}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title })
    });
    setTitle('');
    fetchTasks();
  };

  const toggleTask = async (task) => {
    await fetch(`${API}/tasks/${task._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: !task.completed })
    });
    fetchTasks();
  };

  const deleteTask = async (id) => {
    await fetch(`${API}/tasks/${id}`, { method: 'DELETE' });
    fetchTasks();
  };

  return (
    <div className="container">
      <h1>Task Manager</h1>
      <p className={`health ${backendHealth?.status === 'ok' ? 'ok' : 'bad'}`}>
        Backend: {backendHealth?.status || 'checking...'} | Mongo: {backendHealth?.mongo || '-'}
      </p>

      <form onSubmit={addTask} className="add-form">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New task..."
        />
        <button type="submit">Add</button>
      </form>

      {status === 'loading' && <p>Loading tasks...</p>}
      {status === 'error' && <p className="error">Could not reach backend API.</p>}

      <ul className="task-list">
        {tasks.map((task) => (
          <li key={task._id} className={task.completed ? 'completed' : ''}>
            <span onClick={() => toggleTask(task)}>{task.title}</span>
            <button onClick={() => deleteTask(task._id)}>✕</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
