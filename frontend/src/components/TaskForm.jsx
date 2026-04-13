import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const TaskForm = ({ currentTask, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'Pending',
    priority: 'Medium',
    dueDate: ''
  });

  useEffect(() => {
    if (currentTask) {
      setFormData({
        title: currentTask.title,
        description: currentTask.description || '',
        status: currentTask.status,
        priority: currentTask.priority,
        dueDate: currentTask.dueDate ? currentTask.dueDate.substring(0, 10) : ''
      });
    }
  }, [currentTask]);

  const { title, description, status, priority, dueDate } = formData;

  const onChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('TaskForm submitting:', formData);
    onSubmit(formData);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{currentTask ? 'Edit Task' : 'Add New Task'}</h2>
          <button onClick={onCancel} className="btn btn-ghost" style={{ padding: '0.25rem' }}>
            <X size={24} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title</label>
            <input type="text" name="title" value={title} onChange={onChange} required placeholder="Task title" />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea name="description" value={description} onChange={onChange} rows="3" placeholder="Task description"></textarea>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label>Status</label>
              <select name="status" value={status} onChange={onChange}>
                <option value="Pending">Pending</option>
                <option value="In-Progress">In-Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label>Priority</label>
              <select name="priority" value={priority} onChange={onChange}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Due Date</label>
            <input type="date" name="dueDate" value={dueDate} onChange={onChange} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
            <button type="button" onClick={onCancel} className="btn btn-outline">Cancel</button>
            <button type="submit" className="btn btn-primary">
              {currentTask ? 'Update Task' : 'Save Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;
