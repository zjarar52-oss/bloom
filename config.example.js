// 配置示例文件
// 复制此文件为 config.js 并填入你的 API Keys
// 注意：config.js 已在 .gitignore 中，不会被提交到版本控制

export const CONFIG = {
    // Firebase 配置
    firebase: {
        apiKey: "YOUR_FIREBASE_API_KEY",
        authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
        databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com/",
        projectId: "YOUR_PROJECT_ID",
        storageBucket: "YOUR_PROJECT_ID.appspot.com",
        messagingSenderId: "YOUR_SENDER_ID",
        appId: "YOUR_APP_ID"
    },
    
    // DeepSeek API 配置
    deepseek: {
        apiKey: "YOUR_DEEPSEEK_API_KEY",
        apiUrl: "https://api.deepseek.com/v1/chat/completions"
    },
    
    // 天气 API 配置
    weather: {
        apiKey: "YOUR_WEATHER_API_KEY",
        apiUrl: "https://api.openweathermap.org/data/2.5/weather",
        cityA: "北京",
        cityB: "上海"
    },
    
    // 应用配置
    app: {
        // 治愈文案更新间隔（毫秒）
        healingQuoteInterval: 3600000, // 1小时
        
        // 天气更新间隔（毫秒）
        weatherUpdateInterval: 3600000, // 1小时
        
        // 每次发送消息增加的 sunshine 值
        sunshineIncrement: 5,
        
        // sunshine 最大值
        sunshineMax: 100
    }
};
