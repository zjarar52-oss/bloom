// Firebase 配置
import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.9.0/firebase-app.js';
import { getAnalytics } from 'https://www.gstatic.com/firebasejs/12.9.0/firebase-analytics.js';
import { getDatabase, ref, push, onValue, set, onDisconnect, serverTimestamp, get, remove, update } from 'https://www.gstatic.com/firebasejs/12.9.0/firebase-database.js';

const firebaseConfig = {
    apiKey: "AIzaSyBeAcA8K1dlCxj0ZNAykHhRo1-iuM3TnKI",
    authDomain: "garden-ee498.firebaseapp.com",
    databaseURL: "https://garden-ee498-default-rtdb.firebaseio.com",
    projectId: "garden-ee498",
    storageBucket: "garden-ee498.firebasestorage.app",
    messagingSenderId: "909473017974",
    appId: "1:909473017974:web:2300d0479e48929f71af57",
    measurementId: "G-0NLRNW2M8G"
};

// 初始化 Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const database = getDatabase(app);

// 导出数据库引用和函数
export { database, ref, push, onValue, set, onDisconnect, serverTimestamp, get, remove, update };
