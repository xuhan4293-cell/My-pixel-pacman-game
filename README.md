# 像素吃豆人游戏 (Pixel Pacman)

一个使用HTML5 Canvas和Node.js构建的像素风格吃豆人游戏。

## 游戏特色

- 🟡 经典吃豆人玩法
- 🎮 像素复古风格
- 🏆 2个不同关卡
- 👻 智能幽灵AI
- ⚡ 能量豆强化系统
- 🎯 得分和生命系统

## 技术栈

- **前端**: HTML5 Canvas, 原生JavaScript, CSS3
- **后端**: Node.js, Express.js
- **风格**: 像素艺术, 8位复古风格

## 快速开始

### 安装依赖
```bash
cd server
npm install
```

### 启动游戏
```bash
# 开发模式
npm run dev

# 生产模式
npm start
```

游戏将在 http://localhost:3000 运行

## 操作说明

- **方向键** (↑↓←→) - 控制吃豆人移动
- **空格键** - 暂停/继续游戏
- **R键** - 重新开始游戏

## 游戏规则

1. 🟡 控制黄色吃豆人移动
2. ⚪ 收集所有白色小豆子获得分数
3. 💛 收集黄色大豆子获得强化能力
4. 👻 强化状态下可以吃掉幽灵获得高分
5. 🏆 避免被幽灵抓到
6. 🎯 收集所有豆子进入下一关

## 得分规则

- 普通豆子: 10分
- 能量豆子: 50分
- 吃掉幽灵: 200分

## 关卡设计

### 关卡1: 经典关卡
- 传统迷宫布局
- 2个幽灵
- 适合新手

### 关卡2: 迷宫挑战
- 复杂迷宫设计
- 3个幽灵
- 更高难度

## 项目结构

```
pixel-pacman-game/
├── server/                 # 后端服务器
│   ├── routes/            # API路由
│   ├── data/              # 游戏数据
│   ├── app.js             # 服务器入口
│   └── package.json       # 依赖配置
├── client/                # 前端文件
│   ├── js/                # JavaScript逻辑
│   ├── css/               # 样式文件
│   └── index.html         # 游戏页面
└── README.md              # 项目说明
```

## 自定义关卡

可以通过修改 `server/data/levels.json` 文件来创建新关卡：

```json
{
  "id": 3,
  "name": "新关卡",
  "width": 19,
  "height": 21,
  "map": [
    "###################",
    "#........#........#",
    // 更多地图数据...
  ],
  "pacmanStart": {"x": 9, "y": 15},
  "ghosts": [
    {"x": 9, "y": 9, "color": "red", "behavior": "chase"}
  ]
}
```

### 地图符号说明

- `#` - 墙壁
- `.` - 普通豆子
- `-` - 能量豆子
- `P` - 吃豆人起始位置
- ` ` - 空地

## 开发说明

### API端点

- `GET /api/levels` - 获取所有关卡列表
- `GET /api/levels/:id` - 获取特定关卡数据
- `GET /api/game/state` - 获取游戏状态
- `POST /api/game/state` - 更新游戏状态

### 添加新功能

1. **新幽灵类型**: 修改幽灵AI逻辑
2. **新道具系统**: 扩展地图数据结构
3. **音效系统**: 添加音频文件和播放逻辑
4. **粒子效果**: 使用Canvas API添加特效

## 浏览器兼容性

- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+

## 许可证

MIT License

## 贡献

欢迎提交Issue和Pull Request来改进游戏！