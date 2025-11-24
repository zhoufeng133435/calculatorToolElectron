import React, { useState, useEffect, useRef } from 'react';
import './AmountModal.css';

function AmountModal({ onClose, onConfirm }) {
  const [amount, setAmount] = useState('');
  const [insertPosition, setInsertPosition] = useState('');
  const amountInputRef = useRef(null);

  useEffect(() => {
    // 自动聚焦到金额输入框
    if (amountInputRef.current) {
      amountInputRef.current.focus();
    }
  }, []);

  const handleConfirm = () => {
    onConfirm(amount, insertPosition);
    setAmount('');
    setInsertPosition('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleConfirm();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3 className="modal-title">请输入金额和插入位置</h3>
        <div className="modal-input-group">
          <label className="modal-label">金额：</label>
          <input
            ref={amountInputRef}
            type="number"
            className="modal-input-long"
            step="0.01"
            min="0"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
        <div className="modal-input-group">
          <label className="modal-label">插入位置：</label>
          <input
            type="number"
            className="modal-input-long"
            min="1"
            placeholder="默认第一条"
            value={insertPosition}
            onChange={(e) => setInsertPosition(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
        <div className="modal-actions">
          <button className="modal-btn cancel" onClick={onClose}>
            取消
          </button>
          <button className="modal-btn confirm" onClick={handleConfirm}>
            确认
          </button>
        </div>
      </div>
    </div>
  );
}

export default AmountModal;
