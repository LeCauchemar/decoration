# 装修管理系统

一个基于Vue.js和Express.js的装修管理系统，用于管理装修过程中的商品和费用。

## 功能特性

### 核心功能
- 用户登录/注册系统
- 商品管理（添加、删除、搜索、过滤）
- 费用统计
- 酷家乐渲染图管理（支持单个和双图展示）
- 商品链接自动识别和名称提取
- 京东/淘宝商品链接处理

### 特色功能
- 支持根据专属密钥选择不同数据库
- 酷家乐渲染图支持上下滑动调整大小
- 自动从商品链接提取商品名称
- 京东短链接处理和PC端页面跳转

## 技术栈

### 前端
- Vue 3
- Element Plus
- Axios

### 后端
- Express.js
- SQLite (better-sqlite3)
- JWT 认证
- Cheerio (用于提取商品信息)

## 项目结构

```
decoration-app/
├── public/             # 静态资源
├── server/             # 后端代码
│   ├── index.js        # 后端入口
│   └── package.json    # 后端依赖
├── src/                # 前端代码
│   ├── assets/         # 前端资源
│   ├── router/         # 路由配置
│   ├── views/          # 页面组件
│   ├── App.vue         # 根组件
│   └── main.js         # 前端入口
├── .env.development    # 开发环境配置
├── .env.production     # 生产环境配置
├── index.html          # HTML模板
├── package.json        # 前端依赖
└── vite.config.js      # Vite配置
```

## 安装和运行

### 前端
1. 安装依赖
   ```bash
   npm install
   ```

2. 启动开发服务器
   ```bash
   npm run dev
   ```

### 后端
1. 进入server目录
   ```bash
   cd server
   ```

2. 安装依赖
   ```bash
   npm install
   ```

3. 启动后端服务器
   ```bash
   node index.js
   ```

## 使用说明

### 登录系统
- 首次登录需要输入酷家乐分享链接
- 支持两个专属密钥：
  - `CYQ`：使用默认数据库
  - `aaa`：使用独立数据库

### 商品管理
1. 点击"添加"按钮添加新商品
2. 输入商品名称、房间、分类、价格和链接
3. 系统会自动从链接中提取商品名称
4. 可以通过搜索和过滤功能快速找到商品
5. 点击"购买"按钮跳转到商品详情页
6. 点击"删除"按钮删除商品

### 酷家乐渲染图管理
1. 首次登录时会要求输入酷家乐分享链接
2. 点击"更换渲染图"按钮可以更新链接
3. 点击"增加"按钮可以添加第二个渲染图
4. 两个渲染图之间有一个可拖动的滑块，可以调整它们的大小
5. 点击"移除"按钮可以删除第二个渲染图

## 注意事项

1. 后端服务器默认运行在 `http://localhost:3000`
2. 前端开发服务器默认运行在 `http://localhost:5173`
3. 商品链接支持京东和淘宝/天猫的链接
4. 酷家乐链接需要包含 `designid` 参数
5. 数据库文件会自动生成在 server 目录下

## 项目配置

### 环境变量
- `VITE_API_BASE_URL`：后端API基础地址，默认为 `http://localhost:3000/api`

### 专属密钥
- `CYQ`：默认密钥，使用 `decoration.db` 数据库
- `aaa`：备用密钥，使用 `decoration_aaa.db` 数据库

## 开发指南

### 添加新功能
1. 在 `src/views` 目录下创建新组件
2. 在 `src/router/index.js` 中添加路由
3. 在 `server/index.js` 中添加后端API

### 数据库操作
- 使用 `getDB(secretKey)` 函数获取数据库连接
- 支持的表：`users` 和 `products`

## 许可证

MIT License

## 作者

陈宇清
