# Love Garden - 情侣私密实时花园

一个基于 Firebase 实现数据实时同步的情侣网页应用，支持实时消息、天气融合、花园生长等功能。

## 功能特性

- ✨ **实时树洞**：基于 Firebase Realtime Database 的实时消息同步
- 🌈 **治愈文案**：每小时自动调用 DeepSeek API 生成治愈系短句
- 💓 **同频脉冲**：当两个用户同时在线时，底部导航栏触发呼吸灯效果
- 🌤️ **共生天气**：左右分割显示两个城市的实时天气
- 🌸 **生长花园**：根据互动值（sunshine_value）驱动花朵生长
  - 0-30%：种子阶段
  - 31-70%：萌芽阶段
  - 71%+：盛放阶段（解锁蝴蝶粒子效果）

## 技术栈

- **前端**：HTML5, CSS3 (Glassmorphism), JavaScript (ES6)
- **后端**：Firebase Realtime Database
- **AI 驱动**：DeepSeek API

## 配置说明

### 1. Firebase 配置

1. 访问 [Firebase Console](https://console.firebase.google.com/)
2. 创建新项目或使用现有项目
3. 在项目设置中获取 Web 应用配置
4. 打开 `firebase-config.js`，替换以下配置：

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com/",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

5. 在 Firebase Console 中启用 Realtime Database：
   - 进入 Realtime Database
   - 创建数据库（选择测试模式或配置规则）
   - 复制数据库 URL 到配置中

### 2. DeepSeek API 配置

1. 访问 [DeepSeek 官网](https://www.deepseek.com/) 获取 API Key
2. 打开 `app.js`，找到 `generateHealingQuote` 函数
3. 替换 `YOUR_DEEPSEEK_API_KEY` 为你的 API Key

### 3. 天气 API 配置

1. 访问 [OpenWeatherMap](https://openweathermap.org/api) 注册并获取 API Key
2. 打开 `app.js`，找到 `fetchWeather` 函数
3. 替换 `YOUR_WEATHER_API_KEY` 为你的 API Key
4. 在 `initWeather` 函数中设置城市名称（默认：北京、上海）

## 使用方法

1. 配置完成后，直接在浏览器中打开 `index.html`
2. 首次访问会自动生成用户标识（保存在 localStorage）
3. 在首页输入框输入消息并发送
4. 切换到花园页面查看花朵生长状态和天气信息

## 数据结构

### Firebase Realtime Database 结构

```
{
  "messages": {
    "messageId": {
      "author": "用户A",
      "content": "消息内容",
      "timestamp": 1234567890
    }
  },
  "presence": {
    "用户A": {
      "online": true,
      "lastSeen": 1234567890
    }
  },
  "typing": {
    "用户A": {
      "typing": true,
      "timestamp": 1234567890
    }
  },
  "healing_quote": {
    "text": "治愈文案内容",
    "timestamp": 1234567890
  },
  "weather": {
    "left": {
      "city": "北京",
      "temp": 20,
      "description": "晴天",
      "icon": "01d",
      "timestamp": 1234567890
    },
    "right": {
      "city": "上海",
      "temp": 22,
      "description": "多云",
      "icon": "02d",
      "timestamp": 1234567890
    }
  },
  "sunshine_value": 50
}
```

## 自定义设置

### 修改城市

在浏览器控制台执行：

```javascript
localStorage.setItem('loveGarden_cityA', '你的城市A');
localStorage.setItem('loveGarden_cityB', '你的城市B');
```

然后刷新页面。

### 修改用户标识

在浏览器控制台执行：

```javascript
localStorage.setItem('loveGarden_user', '你的用户名');
```

然后刷新页面。

## 浏览器兼容性

- Chrome/Edge (推荐)
- Firefox
- Safari
- 移动端浏览器

## 注意事项

1. 确保 Firebase Realtime Database 规则允许读写操作（开发阶段可使用测试模式）
2. DeepSeek API 和天气 API 需要有效的 API Key
3. 建议在生产环境中配置 Firebase 安全规则
4. 天气 API 有调用频率限制，请根据实际情况调整更新间隔

## 许可证

MIT License
