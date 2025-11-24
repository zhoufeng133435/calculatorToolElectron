import React, { useState, useEffect } from 'react';
import { useIndexedDB } from '../hooks/useIndexedDB';
import RecordList from './RecordList';
import SummaryPanel from './SummaryPanel';
import AmountModal from './AmountModal';
import './Calculator.css';

function Calculator() {
  const [inputText, setInputText] = useState('');
  const [records, setRecords] = useState([]);
  const [filteredRecords, setFilteredRecords] = useState([]);
  const [selectedRecords, setSelectedRecords] = useState(new Set());
  const [currentPrefix, setCurrentPrefix] = useState('all');
  const [showAmountModal, setShowAmountModal] = useState(false);
  const [currentNewRecord, setCurrentNewRecord] = useState(null);
  const [showToast, setShowToast] = useState(false);

  const { db, loadRecords, saveRecords } = useIndexedDB();

  // 初始化加载数据
  useEffect(() => {
    if (db) {
      loadRecords().then((data) => {
        setRecords(data);
        setFilteredRecords(data);
      });
    }
  }, [db]);

  // 解析保单号
  const parsePolicies = (text) => {
    return text.match(/\d+/g) || [];
  };

  // 格式化时间
  const formatTime = (date) => {
    const pad = (n) => n.toString().padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
      `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  };

  // 添加记录
  const handleAddRecord = () => {
    const text = inputText.trim();
    if (!text) return;

    const policies = parsePolicies(text);
    if (policies.length === 0) return;

    const now = new Date();
    const newRecord = {
      id: 'record_' + now.getTime() + '_' + Math.random().toString(36).substr(2, 9),
      raw: text,
      policies,
      amount: '',
      time: formatTime(now),
      editing: false,
      timestamp: now.getTime(),
      sortOrder: 1,
    };

    setInputText('');
    setCurrentNewRecord(newRecord);
    setShowAmountModal(true);
  };

  // 确认金额
  const handleConfirmAmount = (amount, insertPosition) => {
    if (!currentNewRecord) return;

    const parsedAmount = amount ? parseFloat(amount).toFixed(2) : '';
    currentNewRecord.amount = parsedAmount;

    let updatedRecords = [...records];

    if (insertPosition && parseInt(insertPosition) > 0) {
      const targetPosition = parseInt(insertPosition);
      updatedRecords.forEach((record) => {
        if (record.sortOrder >= targetPosition) {
          record.sortOrder += 1;
        }
      });
      currentNewRecord.sortOrder = targetPosition;
      updatedRecords.push(currentNewRecord);
      updatedRecords.sort((a, b) => a.sortOrder - b.sortOrder);
    } else {
      updatedRecords.forEach((record) => {
        record.sortOrder += 1;
      });
      currentNewRecord.sortOrder = 1;
      updatedRecords.unshift(currentNewRecord);
    }

    setRecords(updatedRecords);
    saveRecords(updatedRecords);
    applyFilter(updatedRecords, currentPrefix);
    setShowAmountModal(false);
    setCurrentNewRecord(null);
  };

  // 应用筛选
  const applyFilter = (recordsData = records, prefix = currentPrefix) => {
    let filtered = recordsData;

    if (prefix !== 'all') {
      filtered = recordsData.filter((record) =>
        record.policies.some((policy) => policy.startsWith(prefix))
      );
    }

    filtered.sort((a, b) => a.sortOrder - b.sortOrder);
    setFilteredRecords(filtered);
    setSelectedRecords(new Set());
  };

  // 更新金额
  const handleUpdateAmount = (index, value) => {
    const record = filteredRecords[index];
    const originalIndex = records.findIndex((r) => r.timestamp === record.timestamp);
    if (originalIndex !== -1) {
      const updatedRecords = [...records];
      updatedRecords[originalIndex].amount = parseFloat(value || 0).toFixed(2);
      setRecords(updatedRecords);
      saveRecords(updatedRecords);
      applyFilter(updatedRecords, currentPrefix);
    }
  };

  // 删除记录
  const handleDeleteRecord = (index) => {
    if (!window.confirm('确认删除这条记录吗？')) return;

    const record = filteredRecords[index];
    const originalIndex = records.findIndex((r) => r.timestamp === record.timestamp);
    if (originalIndex !== -1) {
      const updatedRecords = [...records];
      updatedRecords.splice(originalIndex, 1);
      updateSortOrders(updatedRecords);
      setRecords(updatedRecords);
      saveRecords(updatedRecords);
      
      const newSelected = new Set(selectedRecords);
      newSelected.delete(index);
      setSelectedRecords(newSelected);
      
      applyFilter(updatedRecords, currentPrefix);
    }
  };

  // 更新排序
  const updateSortOrders = (recordsArray) => {
    recordsArray.forEach((record, index) => {
      record.sortOrder = index;
    });
  };

  // 全选
  const handleToggleSelectAll = (checked) => {
    if (checked) {
      const allIndices = new Set(filteredRecords.map((_, i) => i));
      setSelectedRecords(allIndices);
    } else {
      setSelectedRecords(new Set());
    }
  };

  // 切换单个选择
  const handleToggleSelect = (index) => {
    const newSelected = new Set(selectedRecords);
    if (newSelected.has(index)) {
      newSelected.delete(index);
    } else {
      newSelected.add(index);
    }
    setSelectedRecords(newSelected);
  };

  // 删除选中
  const handleDeleteSelected = () => {
    if (selectedRecords.size === 0) {
      alert('请先选择要删除的记录');
      return;
    }

    if (!window.confirm(`确认删除选中的 ${selectedRecords.size} 条记录吗？`)) return;

    const indicesToDelete = Array.from(selectedRecords).sort((a, b) => b - a);
    const updatedRecords = [...records];

    indicesToDelete.forEach((filteredIndex) => {
      const record = filteredRecords[filteredIndex];
      const originalIndex = updatedRecords.findIndex((r) => r.timestamp === record.timestamp);
      if (originalIndex !== -1) {
        updatedRecords.splice(originalIndex, 1);
      }
    });

    updateSortOrders(updatedRecords);
    setRecords(updatedRecords);
    saveRecords(updatedRecords);
    setSelectedRecords(new Set());
    applyFilter(updatedRecords, currentPrefix);
  };

  // 复制选中到Excel
  const handleCopySelectedToExcel = () => {
    if (selectedRecords.size === 0) {
      alert('请先选择要复制的记录');
      return;
    }

    try {
      let table = '<table>';
      const sortedIndices = Array.from(selectedRecords).sort((a, b) => b - a);

      sortedIndices.forEach((index) => {
        const record = filteredRecords[index];
        record.policies.forEach((policy, i) => {
          if (i === 0) {
            table += `<tr><td>${policy}</td><td rowspan='${record.policies.length}'>${record.amount || ''}</td></tr>`;
          } else {
            table += `<tr><td>${policy}</td></tr>`;
          }
        });
      });

      table += '</table>';
      navigator.clipboard.write([
        new ClipboardItem({ 'text/html': new Blob([table], { type: 'text/html' }) }),
      ]);
      showCopyToast();
    } catch (err) {
      console.error('复制失败:', err);
    }
  };

  // 复制单个保单号
  const handleCopyPolicyNumber = (policyNumber) => {
    try {
      navigator.clipboard.writeText(policyNumber);
      showCopyToast();
    } catch (err) {
      console.error('复制保单号失败:', err);
    }
  };

  // 显示复制提示
  const showCopyToast = () => {
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // 翻转列表
  const handleReverseList = () => {
    const reversed = [...filteredRecords].reverse();
    reversed.forEach((record, index) => {
      const originalIndex = records.findIndex((r) => r.timestamp === record.timestamp);
      if (originalIndex !== -1) {
        records[originalIndex].sortOrder = index;
      }
    });

    setRecords([...records]);
    saveRecords(records);
    setFilteredRecords(reversed);
  };

  // 编辑记录
  const handleToggleEdit = (index) => {
    const record = filteredRecords[index];
    const originalIndex = records.findIndex((r) => r.timestamp === record.timestamp);
    if (originalIndex !== -1) {
      const updatedRecords = [...records];
      updatedRecords[originalIndex].editing = !updatedRecords[originalIndex].editing;
      setRecords(updatedRecords);
      applyFilter(updatedRecords, currentPrefix);
    }
  };

  // 保存编辑
  const handleSaveEdit = (index, editedText, editedAmount) => {
    const record = filteredRecords[index];
    const originalIndex = records.findIndex((r) => r.timestamp === record.timestamp);
    if (originalIndex !== -1) {
      const policies = parsePolicies(editedText);
      if (policies.length === 0) return;

      const updatedRecords = [...records];
      updatedRecords[originalIndex].raw = editedText;
      updatedRecords[originalIndex].policies = policies;
      updatedRecords[originalIndex].amount = parseFloat(editedAmount || 0).toFixed(2);
      updatedRecords[originalIndex].editing = false;

      setRecords(updatedRecords);
      saveRecords(updatedRecords);
      applyFilter(updatedRecords, currentPrefix);
    }
  };

  // 拖拽处理
  const handleDrop = (draggedIndex, targetIndex) => {
    if (draggedIndex === targetIndex) return;

    const draggedRecord = filteredRecords[draggedIndex];
    const targetRecord = filteredRecords[targetIndex];

    const originalDraggedIndex = records.findIndex((r) => r.timestamp === draggedRecord.timestamp);
    const originalTargetIndex = records.findIndex((r) => r.timestamp === targetRecord.timestamp);

    if (originalDraggedIndex === -1 || originalTargetIndex === -1) return;

    const updatedRecords = [...records];
    const [movedRecord] = updatedRecords.splice(originalDraggedIndex, 1);
    updatedRecords.splice(originalTargetIndex, 0, movedRecord);

    updateSortOrders(updatedRecords);
    setRecords(updatedRecords);
    saveRecords(updatedRecords);
    applyFilter(updatedRecords, currentPrefix);
  };

  // 处理前缀筛选
  const handlePrefixFilterChange = (prefix) => {
    setCurrentPrefix(prefix);
    applyFilter(records, prefix);
  };

  // 回到顶部
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 计算汇总数据
  const getSummaryData = () => {
    let totalRecords = selectedRecords.size;
    let totalPolicies = 0;
    let totalAmount = 0;

    selectedRecords.forEach((index) => {
      const record = filteredRecords[index];
      totalPolicies += record.policies.length;
      totalAmount += parseFloat(record.amount || 0);
    });

    return { totalRecords, totalPolicies, totalAmount: totalAmount.toFixed(2) };
  };

  return (
    <div className="calculator-container">
      <div className="sticky-header">
        <textarea
          className="input-area"
          rows="3"
          placeholder="例如：保单号：123 保单号：456 (Enter直接保存，点击提交设置金额)"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleAddRecord();
            }
          }}
        />
        <button className="submit-btn" onClick={handleAddRecord}>
          提交
        </button>
      </div>

      <div className="main-content">
        <div className="batch-actions">
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div className="select-all">
              <input
                type="checkbox"
                id="selectAll"
                className="checkbox"
                checked={selectedRecords.size === filteredRecords.length && filteredRecords.length > 0}
                onChange={(e) => handleToggleSelectAll(e.target.checked)}
              />
              <label htmlFor="selectAll">全选</label>
            </div>
            <div className="prefix-filter">
              <select
                className="prefix-select"
                value={currentPrefix}
                onChange={(e) => handlePrefixFilterChange(e.target.value)}
              >
                <option value="all">所有前缀</option>
                <option value="060207071401">060207071401开头</option>
                <option value="060207070002">060207070002开头</option>
              </select>
            </div>
          </div>
          <div className="batch-buttons">
            <button className="btn btn-delete" onClick={handleDeleteSelected}>
              删除选中记录
            </button>
            <button className="btn btn-copy" onClick={handleCopySelectedToExcel}>
              复制选中记录到Excel
            </button>
          </div>
        </div>

        <RecordList
          records={filteredRecords}
          selectedRecords={selectedRecords}
          onToggleSelect={handleToggleSelect}
          onUpdateAmount={handleUpdateAmount}
          onToggleEdit={handleToggleEdit}
          onSaveEdit={handleSaveEdit}
          onDeleteRecord={handleDeleteRecord}
          onCopyPolicyNumber={handleCopyPolicyNumber}
          onDrop={handleDrop}
        />

        <SummaryPanel summaryData={getSummaryData()} />
      </div>

      {showAmountModal && (
        <AmountModal
          onClose={() => {
            setShowAmountModal(false);
            setCurrentNewRecord(null);
          }}
          onConfirm={handleConfirmAmount}
        />
      )}

      {showToast && <div className="copy-toast show">复制成功！</div>}

      <button className="reverse-btn" onClick={handleReverseList} title="翻转列表">
        ⇅
      </button>
      <button className="scroll-top-btn" onClick={scrollToTop} title="回到顶部">
        ↑
      </button>
    </div>
  );
}

export default Calculator;
