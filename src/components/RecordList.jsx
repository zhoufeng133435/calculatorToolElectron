import React, { useState } from 'react';
import RecordItem from './RecordItem';
import './RecordList.css';

function RecordList({
  records,
  selectedRecords,
  onToggleSelect,
  onUpdateAmount,
  onToggleEdit,
  onSaveEdit,
  onDeleteRecord,
  onCopyPolicyNumber,
  onDrop,
}) {
  const [draggedIndex, setDraggedIndex] = useState(null);

  const handleDragStart = (index) => {
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const handleDragOver = (e, targetIndex) => {
    e.preventDefault();
  };

  const handleDrop = (e, targetIndex) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== targetIndex) {
      onDrop(draggedIndex, targetIndex);
    }
    setDraggedIndex(null);
  };

  if (records.length === 0) {
    return (
      <div className="empty-state">
        没有找到符合条件的记录
      </div>
    );
  }

  return (
    <div className="records-container">
      {records.map((record, index) => (
        <RecordItem
          key={record.id || record.timestamp}
          record={record}
          index={index}
          isSelected={selectedRecords.has(index)}
          isDragging={draggedIndex === index}
          onToggleSelect={() => onToggleSelect(index)}
          onUpdateAmount={(value) => onUpdateAmount(index, value)}
          onToggleEdit={() => onToggleEdit(index)}
          onSaveEdit={(editedText, editedAmount) => onSaveEdit(index, editedText, editedAmount)}
          onDelete={() => onDeleteRecord(index)}
          onCopyPolicyNumber={onCopyPolicyNumber}
          onDragStart={() => handleDragStart(index)}
          onDragEnd={handleDragEnd}
          onDragOver={(e) => handleDragOver(e, index)}
          onDrop={(e) => handleDrop(e, index)}
        />
      ))}
    </div>
  );
}

export default RecordList;
