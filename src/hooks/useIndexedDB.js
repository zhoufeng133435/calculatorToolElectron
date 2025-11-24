import { useState, useEffect } from 'react';

const DB_NAME = 'PolicyRecordsDB';
const STORE_NAME = 'records';
const DB_VERSION = 1;

export function useIndexedDB() {
	const [db, setDb] = useState(null);

	useEffect(() => {
		const initDB = () => {
			return new Promise((resolve, reject) => {
				const request = indexedDB.open(DB_NAME, DB_VERSION);

				request.onupgradeneeded = (event) => {
					const database = event.target.result;
					if (!database.objectStoreNames.contains(STORE_NAME)) {
						database.createObjectStore(STORE_NAME, { keyPath: 'timestamp' });
					}
				};

				request.onsuccess = (event) => {
					const database = event.target.result;
					setDb(database);
					// 检查是否需要从localStorage迁移数据
					migrateFromLocalStorage(database).then(() => {
						resolve(database);
					});
				};

				request.onerror = (event) => {
					console.error('IndexedDB 错误:', event.target.error);
					reject(event.target.error);
				};
			});
		};

		initDB();
	}, []);

	// 从localStorage迁移数据到IndexedDB
	const migrateFromLocalStorage = (database) => {
		return new Promise((resolve) => {
			const localStorageData = localStorage.getItem('policyRecords');
			if (!localStorageData) {
				resolve();
				return;
			}

			const tx = database.transaction(STORE_NAME, 'readwrite');
			const store = tx.objectStore(STORE_NAME);

			// 先检查是否已有数据
			const countRequest = store.count();
			countRequest.onsuccess = () => {
				if (countRequest.result === 0) {
					// 没有数据时才迁移
					const records = JSON.parse(localStorageData);
					records.forEach((record) => {
						store.add(record);
					});
					// 迁移后清除localStorage数据
					localStorage.removeItem('policyRecords');
				}
				resolve();
			};
		});
	};

	// 从IndexedDB加载所有记录
	const loadRecords = () => {
		return new Promise((resolve) => {
			if (!db) {
				resolve([]);
				return;
			}

			const tx = db.transaction(STORE_NAME, 'readonly');
			const store = tx.objectStore(STORE_NAME);
			const request = store.getAll();

			request.onsuccess = () => {
				let records = request.result || [];
				// 确保记录有排序字段和id字段，如果没有则添加
				records.forEach((record, index) => {
					if (record.sortOrder === undefined) {
						record.sortOrder = index;
					}
					if (!record.id) {
						record.id = 'record_' + record.timestamp + '_' + Math.random().toString(36).substr(2, 9);
					}
				});
				// 按排序字段排序
				records.sort((a, b) => a.sortOrder - b.sortOrder);
				resolve(records);
			};

			request.onerror = () => {
				console.error('加载记录失败:', request.error);
				resolve([]);
			};
		});
	};

	// 保存记录到IndexedDB
	const saveRecords = (records) => {
		return new Promise((resolve) => {
			if (!db) {
				resolve();
				return;
			}

			const tx = db.transaction(STORE_NAME, 'readwrite');
			const store = tx.objectStore(STORE_NAME);

			// 先清空再重新添加所有记录
			store.clear().onsuccess = () => {
				records.forEach((record) => {
					store.add(record);
				});
				resolve();
			};
		});
	};

	return { db, loadRecords, saveRecords };
}
