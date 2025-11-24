import React, { useState } from 'react';
import './RecordItem.css';

function RecordItem({
  record,
  index,
  isSelected,
  isDragging,
  onToggleSelect,
  onUpdateAmount,
  onToggleEdit,
  onSaveEdit,
  onDelete,
  onCopyPolicyNumber,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
}) {
  const [editText, setEditText] = useState(record.raw);
  const [editAmount, setEditAmount] = useState(record.amount);

  const handleSave = () => {
    onSaveEdit(editText, editAmount);
  };

  if (record.editing) {
    return (
      <div className={`record ${isDragging ? 'dragging' : ''}`}>
        <div className="drag-handle">☰</div>
        <div className="record-checkbox">
          <input
            type="checkbox"
            className="checkbox"
            checked={isSelected}
            onChange={onToggleSelect}
          />
        </div>
        <div className="record-content">
          <div className="record-header">
            <div className="record-time">序号：{index + 1} 记录时间：{record.time}</div>
            <div>
              <button className="btn btn-edit" onClick={handleSave}>
                保存
              </button>
            </div>
          </div>
          <textarea
            className="edit-area"
            rows="3"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
          />
          <div style={{ marginTop: '8px' }}>
            <input
              type="number"
              step="0.01"
              value={editAmount}
              onChange={(e) => setEditAmount(e.target.value)}
              placeholder="金额"
              className="amount-input"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`record ${isDragging ? 'dragging' : ''}`}
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      <div className="drag-handle">☰</div>
      <div className="record-checkbox">
        <input
          type="checkbox"
          className="checkbox"
          checked={isSelected}
          onChange={onToggleSelect}
        />
      </div>
      <div className="record-content">
        <div className="record-header">
          <div className="record-time">序号：{index + 1} 记录时间：{record.time}</div>
          <div>
            <input
              type="number"
              step="0.01"
              placeholder="金额"
              value={record.amount}
              onChange={(e) => onUpdateAmount(e.target.value)}
              className="amount-input"
            />
            <button className="btn btn-edit" onClick={onToggleEdit}>
              编辑
            </button>
            <button
              className="btn btn-copy"
              onClick={() => {
                // 复制到Excel的逻辑在Calculator中处理
                let table = '<table>';
                record.policies.forEach((policy, i) => {
                  if (i === 0) {
                    table += `<tr><td>${policy}</td><td rowspan='${record.policies.length}'>${record.amount || ''}</td></tr>`;
                  } else {
                    table += `<tr><td>${policy}</td></tr>`;
                  }
                });
                table += '</table>';
                try {
                  navigator.clipboard.write([
                    new ClipboardItem({ 'text/html': new Blob([table], { type: 'text/html' }) }),
                  ]);
                } catch (err) {
                  console.error('复制失败:', err);
                }
              }}
            >
              复制Excel
            </button>
            <button className="btn btn-delete" onClick={onDelete}>
              删除
            </button>
          </div>
        </div>
        <div className="policy-list">
          {record.policies.map((policy, i) => (
            <div
              key={i}
              className="policy-number"
              onClick={() => onCopyPolicyNumber(policy)}
            >
              {policy}
            </div>
          ))}
        </div>
        <div className="amount">
          金额：{record.amount || '未填写'}{' '}
          <span style={{ color: '#888', fontSize: '12px' }}>
            (共{record.policies.length}个保单)
          </span>
        </div>
      </div>
    </div>
  );
}

export default RecordItem;
