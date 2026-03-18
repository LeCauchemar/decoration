const express = require('express');
const sqlite3 = require('better-sqlite3');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const cheerio = require('cheerio');

// 安装依赖：npm install axios cheerio

const app = express();
const SECRET_KEY = 'home-deco-secret'; // 秘钥

app.use(cors());
app.use(express.json());

// 数据库连接函数
function getDB(secretKey) {
  const dbPath = secretKey === 'aaa' ? './decoration_aaa.db' : './decoration.db';
  const db = sqlite3(dbPath);
  
  // 初始化数据库表
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE, password TEXT);
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT, 
      name TEXT, room TEXT, category TEXT, platform TEXT, price REAL, url TEXT
    );
  `);
  
  return db;
}

// --- 路由：注册与登录 ---
app.post('/api/register', (req, res) => {
    const { username, password, secretKey } = req.body;

    // 校验密钥
    if (secretKey !== 'CYQ' && secretKey !== 'aaa') {
        return res.json({ code: 400, message: "注册密钥错误，请输入正确的大写密钥" });
    }

    try {
        const db = getDB(secretKey);
        db.prepare('INSERT INTO users (username, password) VALUES (?, ?)').run(username, password);
        res.json({ code: 200, message: "注册成功" });
    } catch (e) {
        res.json({ code: 400, message: "用户名已存在" });
    }
});

app.post('/api/login', (req, res) => {
    const { username, password, secretKey = 'CYQ' } = req.body;

    // 校验密钥
    if (secretKey !== 'CYQ' && secretKey !== 'aaa') {
        return res.json({ code: 400, message: "密钥验证失败，无法进入系统" });
    }

    const db = getDB(secretKey);
    const user = db.prepare('SELECT * FROM users WHERE username = ? AND password = ?').get(username, password);
    if (user) {
        const token = jwt.sign({ userId: user.id, username: user.username, secretKey }, SECRET_KEY, { expiresIn: '365d' });
        res.json({ code: 200, token, username: user.username });
    } else {
        res.json({ code: 401, message: "账号或密码错误" });
    }
});

// --- 路由：商品管理 (需要 Token 验证) ---
const auth = (req, res, next) => {
    const token = req.headers['authorization'];
    if (!token) return res.status(403).json({ message: "未登录" });
    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        req.user = decoded;
        next();
    } catch (e) { res.status(403).json({ message: "登录失效" }); }
};

app.get('/api/products', auth, (req, res) => {
    const db = getDB(req.user.secretKey);
    const data = db.prepare('SELECT * FROM products').all();
    res.json(data);
});

app.post('/api/products', auth, (req, res) => {
    const { name, room, category, platform, price, url } = req.body;
    const db = getDB(req.user.secretKey);
    db.prepare('INSERT INTO products (name, room, category, platform, price, url) VALUES (?, ?, ?, ?, ?, ?)')
        .run(name, room, category, platform, price, url);
    res.json({ code: 200 });
});

app.delete('/api/products/:id', auth, (req, res) => {
    const db = getDB(req.user.secretKey);
    db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
    res.json({ code: 200 });
});

// --- 路由：获取商品信息 ---
app.get('/api/get-product-info', async (req, res) => {
    const { url } = req.query;
    if (!url) return res.json({ code: 400, message: "请提供商品链接" });
    
    try {
        let name = null;
        
        // 京东商品
        if (url.includes('jd.com') || url.includes('3.cn')) {
            // 构建PC端链接
            let pcUrl = url;
            if (url.includes('3.cn')) {
                // 对于短链接，先获取重定向后的链接
                const response = await axios.get(url, { maxRedirects: 5 });
                pcUrl = response.config.url;
            }
            
            // 替换为PC端链接
            pcUrl = pcUrl.replace('item.m.jd.com', 'item.jd.com');
            pcUrl = pcUrl.replace('mobile.jd.com', 'www.jd.com');
            
            const response = await axios.get(pcUrl, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                }
            });
            
            const $ = cheerio.load(response.data);
            
            // 京东商品名称
            name = $('.sku-name').text().trim() || $('.itemInfo-wrap .sku-name').text().trim() || $('.product-intro .sku-name').text().trim();
            console.log('京东商品名称:', name);
        }
        
        // 淘宝/天猫商品
        else if (url.includes('taobao.com') || url.includes('tmall.com') || url.includes('tb.cn')) {
            // 构建PC端链接
            let pcUrl = url;
            if (url.includes('tb.cn')) {
                // 对于短链接，先获取重定向后的链接
                const response = await axios.get(url, { maxRedirects: 5 });
                pcUrl = response.config.url;
            }
            
            // 替换为PC端链接
            pcUrl = pcUrl.replace('h5.m.taobao.com', 'item.taobao.com');
            pcUrl = pcUrl.replace('m.tmall.com', 'detail.tmall.com');
            
            const response = await axios.get(pcUrl, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                }
            });
            
            // 打印页面前1000字符，查看页面结构
            console.log('天猫页面HTML前1000字符:', response.data.substring(0, 1000));
            
            const $ = cheerio.load(response.data);
            
            // 尝试从脚本标签中提取商品名称
            $('script').each((index, element) => {
                const scriptContent = $(element).text();
                if (scriptContent.includes('title') || scriptContent.includes('name')) {
                    const titleMatch = scriptContent.match(/"title":"([^"]+)"/) || 
                                     scriptContent.match(/"name":"([^"]+)"/);
                    if (titleMatch) {
                        name = titleMatch[1];
                        console.log('从脚本中提取的商品名称:', name);
                        return false; // 找到后停止遍历
                    }
                }
            });
            
            // 如果从脚本中没有提取到名称，尝试从页面元素中提取
            if (!name) {
                // 淘宝/天猫商品名称
                name = $('.tb-main-title').text().trim() || 
                       $('.itemInfo-wrap .tb-main-title').text().trim() || 
                       $('.title').text().trim() ||
                       $('.product-name').text().trim() ||
                       $('.product-title').text().trim() ||
                       $('.item-title').text().trim() ||
                       $('h1').text().trim() ||
                       $('.page-title').text().trim();
                console.log('从页面元素中提取的商品名称:', name);
            }
            
            console.log('最终提取的商品名称:', name);
        }
        
        res.json({ code: 200, name });
    } catch (error) {
        console.error('获取商品信息失败:', error.message);
        res.json({ code: 500, message: "获取商品信息失败，请手动输入" });
    }
});

app.listen(3000, () => console.log('后端 API 已启动: http://115.190.162.12'));
