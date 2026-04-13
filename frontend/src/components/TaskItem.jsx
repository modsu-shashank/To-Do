import React, { useState } from 'react';
import { Pencil, Trash2, Calendar, AlertCircle } from 'lucide-react';

const TaskItem = ({ task, onEdit, onDelete }) => {
  const getStatusClass = (status) => {
    switch(status) {
      case 'Pending': return 'badge-pending';
      case 'In-Progress': return 'badge-in-progress';
      case 'Completed': return 'badge-completed';
      default: return '';
    }
  };

  const getPriorityClass = (priority) => {
    switch(priority) {
      case 'Low': return 'badge-low';
      case 'Medium': return 'badge-medium';
      case 'High': return 'badge-high';
      default: return '';
    }
  };

  return (
    <div className="task-card">
      <div className="task-header">
        <h3 className="task-title">{task.title}</h3>
      </div>
      <p className="task-desc">{task.description}</p>
      
      <div className="task-meta">
        <span className={`badge ${getStatusClass(task.status)}`}>{task.status}</span>
        <span className={`badge ${getPriorityClass(task.priority)}`}>{task.priority}</span>
      </div>

      <div className="task-meta" style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
        {task.dueDate && (
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Calendar size={14} /> {new Date(task.dueDate).toLocaleDateString()}
          </span>
        )}
      </div>

      <div className="task-actions">
        <button onClick={() => onEdit(task)} className="btn btn-ghost" title="Edit Task">
          <Pencil size={18} />
        </button>
        <button onClick={() => onDelete(task._id)} className="btn btn-danger" title="Delete Task">
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
};

export default TaskItem;
