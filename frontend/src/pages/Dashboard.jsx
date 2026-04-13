import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import TaskItem from '../components/TaskItem';
import TaskForm from '../components/TaskForm';
import { Plus, Search, Filter } from 'lucide-react';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  // Debug user state
  console.log('Dashboard - Current user:', user);
  console.log('Dashboard - User in localStorage:', JSON.parse(localStorage.getItem('user')));
  
  // Filter & Sort State
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    search: '',
    sort: 'newest'
  });

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams({
        page: pagination.page,
        limit: 9,
        ...(filters.status && { status: filters.status }),
        ...(filters.priority && { priority: filters.priority }),
        ...(filters.search && { search: filters.search }),
        ...(filters.sort && { sort: filters.sort })
      }).toString();

      const res = await api.get(`/tasks?${queryParams}`);
      setTasks(res.data.tasks);
      setPagination({
        page: res.data.page,
        pages: res.data.pages,
        total: res.data.total
      });
    } catch (error) {
      console.error('Failed to fetch tasks', error);
      alert('Failed to fetch tasks: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  }, [pagination.page, filters]);

  useEffect(() => {
    console.log('Dashboard component mounted/updated', { user: user?.name });
    fetchTasks();
  }, [fetchTasks]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPagination({ ...pagination, page: 1 }); // Reset to page 1 on filter change
  };

  const handleAddSubmit = async (taskData) => {
    console.log('Creating task with data:', taskData);
    
    // Check if user is authenticated
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || !user.token) {
      alert('Please login to create tasks');
      return;
    }
    
    try {
      const response = await api.post('/tasks', taskData);
      console.log('Task created successfully:', response.data);
      setIsModalOpen(false);
      fetchTasks();
      alert('Task created successfully!');
    } catch (error) {
      console.error('Failed to create task', error);
      console.error('Error response:', error.response?.data);
      alert('Failed to create task: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleUpdateSubmit = async (taskData) => {
    try {
      await api.put(`/tasks/${editingTask._id}`, taskData);
      setIsModalOpen(false);
      setEditingTask(null);
      fetchTasks();
    } catch (error) {
      console.error('Failed to update task', error);
      alert('Failed to update task: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDeleteTask = async (id) => {
    if(window.confirm('Are you sure you want to delete this task?')) {
      try {
        await api.delete(`/tasks/${id}`);
        fetchTasks();
      } catch (error) {
        console.error('Failed to delete task', error);
        alert('Failed to delete task: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  const openFormForEdit = (task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const openFormForNew = () => {
    console.log('Add New Task clicked');
    setEditingTask(null);
    setIsModalOpen(true);
  };

  return (
    <div>
      <div className="dashboard-header">
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>My Tasks</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage your tasks and boost productivity</p>
        </div>
        <button onClick={openFormForNew} className="btn btn-primary" style={{ padding: '0.75rem 1.5rem', fontWeight: '600' }}>
          <Plus size={20} /> Add New Task
        </button>
      </div>

      <div className="task-filter-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
          <Search size={18} style={{ color: 'var(--text-secondary)' }} />
          <input 
            type="text" 
            name="search" 
            placeholder="Search tasks..." 
            value={filters.search}
            onChange={handleFilterChange}
            style={{ border: 'none', background: 'transparent', boxShadow: 'none', padding: '0.5rem' }}
          />
        </div>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <select name="status" value={filters.status} onChange={handleFilterChange} style={{ width: 'auto' }}>
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In-Progress">In-Progress</option>
            <option value="Completed">Completed</option>
          </select>
          <select name="priority" value={filters.priority} onChange={handleFilterChange} style={{ width: 'auto' }}>
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
          <select name="sort" value={filters.sort} onChange={handleFilterChange} style={{ width: 'auto' }}>
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="dueDate">Due Date</option>
            <option value="priority">Priority</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>Loading tasks...</div>
      ) : tasks.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', background: 'var(--bg-card)', borderRadius: '16px', border: `1px dashed var(--border)` }}>
          <h3 style={{ marginBottom: '1rem' }}>No tasks found</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Create a new task to get started or adjust your filters.</p>
          <button onClick={openFormForNew} className="btn btn-outline">Create Task</button>
        </div>
      ) : (
        <>
          <div className="task-grid">
            {tasks.map(task => (
              <TaskItem 
                key={task._id} 
                task={task} 
                onEdit={openFormForEdit} 
                onDelete={handleDeleteTask} 
              />
            ))}
          </div>

          {pagination.pages > 1 && (
            <div className="pagination">
              <button 
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                disabled={pagination.page === 1}
              >
                &larr;
              </button>
              {[...Array(pagination.pages)].map((_, i) => (
                <button 
                  key={i} 
                  className={pagination.page === i + 1 ? 'active' : ''}
                  onClick={() => setPagination(prev => ({ ...prev, page: i + 1 }))}
                >
                  {i + 1}
                </button>
              ))}
              <button 
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                disabled={pagination.page === pagination.pages}
              >
                &rarr;
              </button>
            </div>
          )}
        </>
      )}

      {isModalOpen && (
        <TaskForm 
          currentTask={editingTask} 
          onSubmit={editingTask ? handleUpdateSubmit : handleAddSubmit} 
          onCancel={() => { setIsModalOpen(false); setEditingTask(null); }} 
        />
      )}
    </div>
  );
};

export default Dashboard;
