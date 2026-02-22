# 快速启动指南

## 5分钟快速开始

### 步骤 1: 配置 Firebase（必需）

1. 访问 https://console.firebase.google.com/
2. 创建新项目
3. 在项目设置中，点击"添加应用" → 选择 Web（</>图标）
4. 复制配置信息
5. 打开 `firebase-config.js`，替换配置：

```javascript
const firebaseConfig = {
    apiKey: "你的API_KEY",
    authDomain: "你的项目.firebaseapp.com",
    databaseURL: "https://你的项目-default-rtdb.firebaseio.com/",
    // ... 其他配置
};
```

6. 在 Firebase Console 中：
   - 进入 "Realtime Database"
   - 点击 "创建数据库"
   - 选择 "测试模式"（开发阶段）
   - 复制数据库 URL 到配置中

### 步骤 2: 配置 DeepSeek API（可选，但推荐）

1. 访问 https://www.deepseek.com/ 注册账号
2. 获取 API Key
3. 打开 `app.js`，找到 `CONFIG` 对象
4. 替换 `DEEPSEEK_API_KEY`：

```javascript
const CONFIG = {
    DEEPSEEK_API_KEY: '你的DeepSeek_API_Key',
    // ...
};
```

如果不配置，将使用默认的治愈文案。

### 步骤 3: 配置天气 API（可选）

1. 访问 https://openweathermap.org/api 注册账号
2. 获取免费的 API Key
3. 打开 `app.js`，替换 `WEATHER_API_KEY`：

```javascript
const CONFIG = {
    WEATHER_API_KEY: '你的天气_API_Key',
    CITY_A: '北京',  // 修改为你的城市
    CITY_B: '上海',  // 修改为你的城市
    // ...
};
```

如果不配置，天气区域将显示"加载失败"。

### 步骤 4: 运行应用

1. 使用现代浏览器打开 `index.html`
2. 或者使用本地服务器（推荐）：

```bash
# 使用 Python
python -m http.server 8000

# 使用 Node.js
npx http-server

# 使用 VS Code Live Server 插件
```

3. 访问 http://localhost:8000

## 功能测试清单

- [ ] 发送消息后，消息出现在列表顶部
- [ ] 打开两个浏览器窗口，消息实时同步
- [ ] 两个窗口同时在线时，底部导航栏有呼吸灯效果
- [ ] 输入消息时，另一个窗口显示"正在输入..."
- [ ] 治愈文案每小时自动更新（或手动刷新查看）
- [ ] 切换到花园页面，可以看到天气信息
- [ ] 发送消息后，sunshine 值增加，花朵生长
- [ ] sunshine 值超过 71% 时，出现蝴蝶动画

## 常见问题

### Q: 消息无法发送？
A: 检查 Firebase 配置是否正确，确保 Realtime Database 已创建且规则允许读写。

### Q: 治愈文案不更新？
A: 检查 DeepSeek API Key 是否正确，或查看浏览器控制台的错误信息。

### Q: 天气显示"加载失败"？
A: 检查天气 API Key 是否正确，或确认城市名称是否正确。

### Q: 花朵不生长？
A: 确保 Firebase 中的 `sunshine_value` 路径存在且可读写。

### Q: 同频脉冲不工作？
A: 确保至少有两个不同的用户标识同时在线（可以打开两个不同的浏览器或隐私模式窗口）。

## 下一步

- 自定义城市名称（在 `app.js` 的 `CONFIG` 中修改）
- 调整 sunshine 增长值（修改 `SUNSHINE_INCREMENT`）
- 自定义治愈文案提示词（修改 `generateHealingQuote` 函数中的 prompt）
- 配置 Firebase 安全规则（生产环境必需）

## 安全提示

⚠️ **重要**：在生产环境中，请务必：
1. 配置 Firebase 安全规则，限制未授权访问
2. 不要将 API Keys 提交到公开的代码仓库
3. 考虑使用环境变量或后端代理来保护 API Keys
