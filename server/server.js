const https = require('https');
const fs = require('fs');
const path = require('path');
const express = require('express');
const serveStatic = require('serve-static');
const history = require('connect-history-api-fallback');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const passwd = require('./passwd');
const database = require('./database');
const auth = require('./auth');

const app = express();
const PORT = 8443;

const loginLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 时间窗口：5 分钟
  max: 5, // 每个 IP 最多 5 次请求
  message: { code: -1, msg: '登录失败次数过多，请 5 分钟后重试' }, // 自定义响应
  standardHeaders: true, // 返回 RateLimit-* 响应头
  legacyHeaders: false, // 禁用 X-RateLimit-* 响应头
  skipSuccessfulRequests: false, // 即使登录成功，也计入次数（防止暴力枚举）
});

app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

function isUserExists(username) {
  const query = database.db.prepare('SELECT 1 FROM users WHERE username = ? LIMIT 1');
  return query.get(username) != null;
}


app.post('/api/login', loginLimiter, (req, res) => {
  const { username, password } = req.body;
  console.log('登录请求：', username, password);
  if (isUserExists(username)) {
    const query = database.db.prepare('SELECT id,password FROM users WHERE username = ? LIMIT 1');
    const user = query.get(username);
    
    passwd.verifyPassword(password, user.password).then(isMatch => {
      if (isMatch) {
        const newAccessToken = auth.sign(user.id, username);
        
        res.json({ code: 0, msg: '登录成功', data: { token: newAccessToken } });
      } else {
        res.json({ code: -1, msg: '用户名或密码错误' });
      }
    })
  } else {
    res.json({ code: -1, msg: '用户名或密码错误' });
  }
});

app.post('/api/register', (req, res) => {
  const { username, password } = req.body;
  
  if (isUserExists(username)) {
    console.log('尝试注册用户，用户已存在：', username);
    res.json({ code: -1, msg: '用户已存在' });
  } else {
    passwd.hashPassword(password).then(hashedPassword => {
      console.log('注册用户：', username, '密码：', password, '哈希密码：', hashedPassword);
      const insertUser = database.db.prepare(`
        INSERT INTO users (username, password) VALUES (?, ?)
      `);
      insertUser.run(username, hashedPassword);
      res.json({ code: 0, msg: '注册成功' });
    })
  }
});

app.get('/api/user/info', auth.verifyJWT, (req, res) => {
  res.json({
    code: 0,
    data: req.user
  });
});


app.get('/sse',auth.verifyJWT, (req, res) => {
  // 配置SSE响应头（必须符合SSE规范，且适配HTTPS）
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=UTF-8', // SSE专属MIME类型
    'Cache-Control': 'no-cache', // 禁止缓存
    'Connection': 'keep-alive', // 保持长连接
    'X-Accel-Buffering': 'no' // 禁用Nginx缓冲（生产环境需加，否则SSE会被缓存）
  });

  // 向客户端推送"连接成功"的初始消息
  res.write(`data: ${JSON.stringify({ type: 'connect', msg: 'SSE连接成功（HTTPS）' })}\n\n`);

  // 模拟实时推送数据（每隔2秒推一次）
  const pushInterval = setInterval(() => {
    const sseData = {
      timestamp: new Date().toLocaleTimeString(),
      random: Math.random().toFixed(4),
      progress: Math.floor(Math.random() * 100)
    };
    // SSE数据格式：data: 内容\n\n（必须以\n\n结尾）
    res.write(`data: ${JSON.stringify(sseData)}\n\n`);

    // 强制刷新响应（防止数据积压，可选但建议加）
    res.flushHeaders();
  }, 2000);

  // 监听客户端断开连接（清理定时器，释放资源）
  req.on('close', () => {
    clearInterval(pushInterval);
    res.end(); // 关闭响应
    console.log('SSE客户端断开连接');
  });

  // 错误处理
  req.on('error', (err) => {
    console.error('SSE连接错误：', err);
    clearInterval(pushInterval);
    res.end();
  });
});


app.use(history({
  index: '/index.html'
}));

const vueDistPath = path.join(__dirname, 'data');

app.use(serveStatic(vueDistPath, {
  maxAge: '1d', // 静态资源缓存（生产环境推荐）
  extensions: ['html', 'js', 'css'] // 自动补全文件后缀
}));


const options = {
  key: fs.readFileSync(path.join(__dirname, 'cert/server.key')),
  cert: fs.readFileSync(path.join(__dirname, 'cert/server.crt'))
};

https.createServer(options, app).listen(PORT, () => {
  console.log(`Express HTTPS 服务器运行在：https://localhost:${PORT}`);
});

