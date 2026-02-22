// 主应用逻辑
import { database, ref, push, onValue, set, onDisconnect, serverTimestamp, get, remove, update } from './firebase-config.js';

// 全局变量
let currentUser = '用户A'; // 可以通过 localStorage 或用户输入设置
let sunshineValue = 0;
let onlineUsers = 0;
let typingTimeout = null;

// 配置常量（可在 config.js 中覆盖）
const CONFIG = {
    DEEPSEEK_API_KEY: 'sk-c57599f8fbd047a99afc069f15a247f2',
    HEALING_QUOTE_INTERVAL: 1800000,  // 30分钟（毫秒）
    SUNSHINE_INCREMENT: 5,            // 每次发消息增加的 sunshine 值
    SUNSHINE_MAX: 100                 // sunshine 最大值
};

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

// 应用初始化
function initApp() {
    // 设置用户标识（可以从 localStorage 读取）
    const savedUser = localStorage.getItem('loveGarden_user');
    if (savedUser) {
        currentUser = savedUser;
    } else {
        // 随机生成用户标识
        currentUser = '用户' + Math.random().toString(36).substr(2, 5);
        localStorage.setItem('loveGarden_user', currentUser);
    }

    // 初始化页面切换
    initPageNavigation();
    
    // 初始化消息功能
    initMessages();
    
    // 初始化在线状态检测
    initPresence();
    
    // 初始化治愈文案
    initHealingQuote();
    
    // 初始化花园
    initGarden();
    
    // 初始化输入监听
    initTypingIndicator();
}

// 页面导航
function initPageNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    const pages = document.querySelectorAll('.page');
    
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetPage = btn.getAttribute('data-page');
            
            // 更新按钮状态
            navButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // 切换页面
            pages.forEach(p => p.classList.remove('active'));
            document.getElementById(targetPage).classList.add('active');
        });
    });
}

// 消息功能
function initMessages() {
    const messageInput = document.getElementById('message-input');
    const sendBtn = document.getElementById('send-btn');
    const messagesList = document.getElementById('messages-list');
    
    // 监听消息输入
    messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
    
    sendBtn.addEventListener('click', sendMessage);
    
    // 监听 Firebase 消息变化
    const messagesRef = ref(database, 'messages');
    onValue(messagesRef, (snapshot) => {
        const messages = snapshot.val();
        if (messages) {
            displayMessages(messages);
        } else {
            messagesList.innerHTML = '<p style="text-align: center; opacity: 0.6;">还没有消息，快来留下第一条悄悄话吧~</p>';
        }
    });
}

// 发送消息
function sendMessage() {
    const messageInput = document.getElementById('message-input');
    const content = messageInput.value.trim();
    
    if (!content) return;
    
    // 推送到 Firebase
    const messagesRef = ref(database, 'messages');
    push(messagesRef, {
        author: currentUser,
        content: content,
        timestamp: serverTimestamp(),
        likes: 0,  // 初始化爱心数量
        likedBy: {} // 记录点赞的用户
    }).then(() => {
        // 清空输入框
        messageInput.value = '';
        
        // 增加 sunshine 值
        updateSunshineValue();
        
        // 滚动到底部
        const messagesList = document.getElementById('messages-list');
        messagesList.scrollTop = 0;
    }).catch(error => {
        console.error('发送消息失败:', error);
        alert('发送失败，请检查网络连接');
    });
}

// 显示消息列表
function displayMessages(messages) {
    const messagesList = document.getElementById('messages-list');
    const messagesArray = Object.entries(messages)
        .map(([id, msg]) => ({
            id,
            ...msg
        }))
        .sort((a, b) => {
            // 按时间戳倒序排列（最新的在最上面）
            const timeA = a.timestamp || 0;
            const timeB = b.timestamp || 0;
            return timeB - timeA;
        });
    
    messagesList.innerHTML = messagesArray.map((msg, index) => {
        const isLatest = index === 0;
        const timeStr = msg.timestamp ? formatTime(msg.timestamp) : '刚刚';
        const likes = msg.likes || 0;
        const likedBy = msg.likedBy || {};
        const isLiked = likedBy[currentUser] === true;
        const isOwner = msg.author === currentUser;
        
        return `
            <div class="message-item ${isLatest ? 'latest' : ''}" data-message-id="${msg.id}">
                <div class="message-header">
                    <div class="message-author">${escapeHtml(msg.author)}</div>
                    ${isOwner ? `<button class="message-delete-btn" onclick="deleteMessage('${msg.id}')" title="删除">🗑️</button>` : ''}
                </div>
                <div class="message-content">${escapeHtml(msg.content)}</div>
                <div class="message-footer">
                    <div class="message-time">${timeStr}</div>
                    <button class="message-like-btn ${isLiked ? 'liked' : ''}" onclick="toggleLike('${msg.id}', ${isLiked})" title="点赞">
                        <span class="heart-icon">${isLiked ? '❤️' : '🤍'}</span>
                        <span class="like-count">${likes}</span>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// 格式化时间
function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
    
    return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

// HTML 转义
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 删除消息
function deleteMessage(messageId) {
    if (!confirm('确定要删除这条消息吗？')) {
        return;
    }
    
    const messageRef = ref(database, `messages/${messageId}`);
    remove(messageRef)
        .then(() => {
            console.log('消息已删除');
        })
        .catch(error => {
            console.error('删除消息失败:', error);
            alert('删除失败，请检查网络连接');
        });
}

// 切换爱心状态
function toggleLike(messageId, isLiked) {
    const messageRef = ref(database, `messages/${messageId}`);
    
    get(messageRef).then((snapshot) => {
        const message = snapshot.val();
        if (!message) return;
        
        const likes = message.likes || 0;
        const likedBy = message.likedBy || {};
        
        if (isLiked) {
            // 取消点赞
            const newLikes = Math.max(0, likes - 1);
            delete likedBy[currentUser];
            update(messageRef, {
                likes: newLikes,
                likedBy: likedBy
            });
        } else {
            // 添加点赞
            const newLikes = likes + 1;
            likedBy[currentUser] = true;
            update(messageRef, {
                likes: newLikes,
                likedBy: likedBy
            });
        }
    }).catch(error => {
        console.error('点赞失败:', error);
        alert('操作失败，请检查网络连接');
    });
}

// 将函数暴露到全局作用域，以便在HTML中调用
window.deleteMessage = deleteMessage;
window.toggleLike = toggleLike;

// 在线状态检测（Presence）
function initPresence() {
    const userStatusRef = ref(database, 'presence/' + currentUser);
    const connectedRef = ref(database, '.info/connected');
    
    // 监听连接状态
    onValue(connectedRef, (snapshot) => {
        if (snapshot.val() === true) {
            // 用户在线
            set(userStatusRef, {
                online: true,
                lastSeen: serverTimestamp()
            });
            
            // 设置离线时的状态
            onDisconnect(userStatusRef).set({
                online: false,
                lastSeen: serverTimestamp()
            });
        }
    });
    
    // 监听所有在线用户
    const presenceRef = ref(database, 'presence');
    onValue(presenceRef, (snapshot) => {
        const presence = snapshot.val();
        if (presence) {
            onlineUsers = Object.values(presence).filter(user => user.online === true).length;
            updatePulseEffect();
        } else {
            onlineUsers = 0;
            updatePulseEffect();
        }
    });
}

// 更新脉冲效果
function updatePulseEffect() {
    const bottomNav = document.getElementById('bottom-nav');
    if (onlineUsers >= 2) {
        bottomNav.classList.add('pulse-active');
    } else {
        bottomNav.classList.remove('pulse-active');
    }
}

// 输入状态指示器
function initTypingIndicator() {
    const messageInput = document.getElementById('message-input');
    const typingStatus = document.getElementById('typing-status');
    const typingRef = ref(database, 'typing/' + currentUser);
    
    messageInput.addEventListener('input', () => {
        // 设置正在输入状态
        set(typingRef, {
            typing: true,
            timestamp: serverTimestamp()
        });
        
        // 清除之前的定时器
        if (typingTimeout) {
            clearTimeout(typingTimeout);
        }
        
        // 3秒后清除输入状态
        typingTimeout = setTimeout(() => {
            set(typingRef, {
                typing: false,
                timestamp: serverTimestamp()
            });
        }, 3000);
    });
    
    // 监听其他人的输入状态
    const allTypingRef = ref(database, 'typing');
    onValue(allTypingRef, (snapshot) => {
        const typing = snapshot.val();
        if (typing) {
            const otherTyping = Object.entries(typing)
                .filter(([user, data]) => user !== currentUser && data.typing === true);
            
            if (otherTyping.length > 0) {
                typingStatus.textContent = '正在输入...';
            } else {
                typingStatus.textContent = '';
            }
        } else {
            typingStatus.textContent = '';
        }
    });
}

// DeepSeek API - 治愈文案生成
async function generateHealingQuote() {
    const apiKey = CONFIG.DEEPSEEK_API_KEY;
    
    // 如果未配置 API Key，直接使用默认文案
    if (!apiKey || apiKey === 'YOUR_DEEPSEEK_API_KEY') {
        const defaultQuote = getDefaultQuotes()[Math.floor(Math.random() * getDefaultQuotes().length)];
        // 保存到 Firebase
        const quoteRef = ref(database, 'healing_quote');
        set(quoteRef, {
            text: defaultQuote,
            timestamp: serverTimestamp()
        });
        return defaultQuote;
    }
    
    const apiUrl = 'https://api.deepseek.com/v1/chat/completions';
    
    try {
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'deepseek-chat',
                messages: [
                    {
                        role: 'system',
                        content: '你是一个温柔正能量的文案创作者，擅长写温暖治愈的短句，给人带来力量和希望。'
                    },
                    {
                        role: 'user',
                        content: '请写一句不超过20字的温柔正能量短句，要温暖治愈，给人力量，不要涉及爱情浪漫。'
                    }
                ],
                temperature: 0.8,
                max_tokens: 50
            })
        });
        
        if (!response.ok) {
            throw new Error('API 请求失败');
        }
        
        const data = await response.json();
        const quote = data.choices[0].message.content.trim();
        
        // 保存到 Firebase
        const quoteRef = ref(database, 'healing_quote');
        set(quoteRef, {
            text: quote,
            timestamp: serverTimestamp()
        });
        
        return quote;
    } catch (error) {
        console.error('生成治愈文案失败:', error);
        // 返回默认文案
        const defaultQuote = getDefaultQuotes()[Math.floor(Math.random() * getDefaultQuotes().length)];
        const quoteRef = ref(database, 'healing_quote');
        set(quoteRef, {
            text: defaultQuote,
            timestamp: serverTimestamp()
        });
        return defaultQuote;
    }
}

// 默认治愈文案（备用）- 温柔正能量风格
function getDefaultQuotes() {
    return [
        '今天的你，比昨天更勇敢了一点。',
        '慢慢来，一切都会好起来的。',
        '每一个平凡的日子，都值得被温柔以待。',
        '你比自己想象的更强大。',
        '生活虽然不易，但你一直在努力。',
        '今天的阳光，是为努力生活的你准备的。',
        '相信自己，你正在成为更好的自己。',
        '温柔地对待自己，就像对待最好的朋友。',
        '每一个小进步，都值得庆祝。',
        '生活不会辜负每一个认真生活的人。',
        '今天的你，已经做得很好了。',
        '慢慢来，不着急，一切都会好的。'
    ];
}

// 初始化治愈文案
function initHealingQuote() {
    const healingText = document.getElementById('healing-text');
    
    // 监听 Firebase 中的治愈文案
    const quoteRef = ref(database, 'healing_quote');
    onValue(quoteRef, (snapshot) => {
        const quote = snapshot.val();
        if (quote && quote.text) {
            healingText.textContent = `" ${quote.text} "`;
        }
    });
    
    // 立即生成一次
    generateHealingQuote();
    
    // 定时生成（默认每小时）
    setInterval(() => {
        generateHealingQuote();
    }, CONFIG.HEALING_QUOTE_INTERVAL);
}

// 花园功能
function initGarden() {
    // 监听 Firebase 中的 sunshine 值
    const sunshineRef = ref(database, 'sunshine_value');
    onValue(sunshineRef, (snapshot) => {
        sunshineValue = snapshot.val() || 0;
        updateSunshineDisplay();
        renderFlower();
    });
    
    // 初始化渲染
    renderFlower();
}

// 更新 Sunshine 值
function updateSunshineValue(increment = CONFIG.SUNSHINE_INCREMENT) {
    const sunshineRef = ref(database, 'sunshine_value');
    get(sunshineRef).then((snapshot) => {
        const currentValue = snapshot.val() || 0;
        const newValue = Math.min(currentValue + increment, CONFIG.SUNSHINE_MAX);
        set(sunshineRef, newValue);
    });
}

// 更新 Sunshine 显示
function updateSunshineDisplay() {
    const sunshineValueEl = document.getElementById('sunshine-value');
    if (sunshineValueEl) {
        sunshineValueEl.textContent = sunshineValue;
    }
}

// 渲染花朵
function renderFlower() {
    const flowerSvg = document.getElementById('flower-svg');
    if (!flowerSvg) return;
    
    // 清空 SVG
    flowerSvg.innerHTML = '';
    
    // 确定生长阶段
    let stage = 'seed';
    let scale = 0.3;
    let opacity = 0.5;
    
    if (sunshineValue > 70) {
        stage = 'bloom';
        scale = 1;
        opacity = 1;
        // 触发蝴蝶效果
        createButterflies();
    } else if (sunshineValue > 30) {
        stage = 'sprout';
        scale = 0.6;
        opacity = 0.7;
    }
    
    // 更新 SVG 类
    flowerSvg.className.baseVal = `flower-${stage}`;
    flowerSvg.style.transform = `scale(${scale})`;
    flowerSvg.style.opacity = opacity;
    
    // 根据阶段绘制不同的花朵
    if (stage === 'seed') {
        drawSeed(flowerSvg);
    } else if (stage === 'sprout') {
        drawSprout(flowerSvg);
    } else {
        drawBloom(flowerSvg);
    }
}

// 绘制种子
function drawSeed(svg) {
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', '100');
    circle.setAttribute('cy', '100');
    circle.setAttribute('r', '8');
    circle.setAttribute('fill', '#8B4513');
    svg.appendChild(circle);
}

// 绘制萌芽
function drawSprout(svg) {
    // 茎
    const stem = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    stem.setAttribute('x1', '100');
    stem.setAttribute('y1', '100');
    stem.setAttribute('x2', '100');
    stem.setAttribute('y2', '150');
    stem.setAttribute('stroke', '#228B22');
    stem.setAttribute('stroke-width', '4');
    svg.appendChild(stem);
    
    // 小叶子
    const leaf1 = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    leaf1.setAttribute('cx', '85');
    leaf1.setAttribute('cy', '120');
    leaf1.setAttribute('rx', '8');
    leaf1.setAttribute('ry', '15');
    leaf1.setAttribute('fill', '#32CD32');
    leaf1.setAttribute('transform', 'rotate(-30 85 120)');
    svg.appendChild(leaf1);
    
    const leaf2 = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    leaf2.setAttribute('cx', '115');
    leaf2.setAttribute('cy', '120');
    leaf2.setAttribute('rx', '8');
    leaf2.setAttribute('ry', '15');
    leaf2.setAttribute('fill', '#32CD32');
    leaf2.setAttribute('transform', 'rotate(30 115 120)');
    svg.appendChild(leaf2);
}

// 绘制盛放的花朵
function drawBloom(svg) {
    const centerX = 100;
    const centerY = 100;
    
    // 茎
    const stem = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    stem.setAttribute('x1', centerX);
    stem.setAttribute('y1', centerY + 30);
    stem.setAttribute('x2', centerX);
    stem.setAttribute('y2', centerY + 80);
    stem.setAttribute('stroke', '#228B22');
    stem.setAttribute('stroke-width', '6');
    svg.appendChild(stem);
    
    // 叶子
    const leaf1 = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    leaf1.setAttribute('cx', centerX - 15);
    leaf1.setAttribute('cy', centerY + 50);
    leaf1.setAttribute('rx', '12');
    leaf1.setAttribute('ry', '20');
    leaf1.setAttribute('fill', '#32CD32');
    leaf1.setAttribute('transform', `rotate(-40 ${centerX - 15} ${centerY + 50})`);
    svg.appendChild(leaf1);
    
    const leaf2 = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    leaf2.setAttribute('cx', centerX + 15);
    leaf2.setAttribute('cy', centerY + 50);
    leaf2.setAttribute('rx', '12');
    leaf2.setAttribute('ry', '20');
    leaf2.setAttribute('fill', '#32CD32');
    leaf2.setAttribute('transform', `rotate(40 ${centerX + 15} ${centerY + 50})`);
    svg.appendChild(leaf2);
    
    // 花瓣（8瓣）- 莫兰迪粉白色调
    const petalColors = ['#f5c2c7', '#f8d7da', '#ffb3ba', '#ffeef0', '#fff0f5'];
    for (let i = 0; i < 8; i++) {
        const angle = (i * 360) / 8;
        const radian = (angle * Math.PI) / 180;
        const petalX = centerX + Math.cos(radian) * 25;
        const petalY = centerY + Math.sin(radian) * 25;
        
        const petal = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
        petal.setAttribute('cx', petalX);
        petal.setAttribute('cy', petalY);
        petal.setAttribute('rx', '15');
        petal.setAttribute('ry', '20');
        petal.setAttribute('fill', petalColors[i % petalColors.length]);
        petal.setAttribute('opacity', '0.85');
        petal.setAttribute('transform', `rotate(${angle} ${petalX} ${petalY})`);
        svg.appendChild(petal);
    }
    
    // 花心 - 柔和的粉色
    const center = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    center.setAttribute('cx', centerX);
    center.setAttribute('cy', centerY);
    center.setAttribute('r', '12');
    center.setAttribute('fill', '#ffb3ba');
    svg.appendChild(center);
}

// 创建蝴蝶效果（仅在盛放阶段）
function createButterflies() {
    const container = document.getElementById('butterfly-container');
    if (!container) return;
    
    // 清除现有蝴蝶
    container.innerHTML = '';
    
    // 创建3-5只蝴蝶
    const butterflyCount = Math.floor(Math.random() * 3) + 3;
    for (let i = 0; i < butterflyCount; i++) {
        setTimeout(() => {
            const butterfly = document.createElement('div');
            butterfly.className = 'butterfly';
            butterfly.textContent = '🦋';
            butterfly.style.left = '-50px';
            butterfly.style.top = Math.random() * 100 + '%';
            butterfly.style.animationDelay = Math.random() * 2 + 's';
            butterfly.style.animationDuration = (Math.random() * 4 + 6) + 's';
            container.appendChild(butterfly);
            
            // 8秒后移除
            setTimeout(() => {
                butterfly.remove();
            }, 10000);
        }, i * 1000);
    }
}
