import React from 'react';
import './SummaryPanel.css';

function SummaryPanel({ summaryData }) {
  const { totalRecords, totalPolicies, totalAmount } = summaryData;

  return (
    <div className="summary-section">
      <div className="summary-title">选中记录汇总</div>
      <div className="summary-stats">
        <div className="stat-item">
          <div className="stat-value">{totalRecords}</div>
          <div className="stat-label">总记录数</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">{totalPolicies}</div>
          <div className="stat-label">总保单数</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">{totalAmount}</div>
          <div className="stat-label">总金额</div>
        </div>
      </div>
    </div>
  );
}

export default SummaryPanel;
