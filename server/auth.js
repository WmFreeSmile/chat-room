const jwt = require('jsonwebtoken');

const JWT_SECRET = 'ni-gan-ma-hai-hai-yo';
const JWT_EXPIRES_IN = '2h';

exports.sign = function (id,username) {
    return jwt.sign(
        { userId: id, username: username }, // Payload
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN });
}

// JWT 校验中间件
exports.verifyJWT = (req, res, next) => {
  // 从请求头获取 Token（格式：Bearer <token>）
  const authHeader = req.headers.authorization;
  const token = authHeader?.split(' ')[1]; // 提取 Bearer 后的 token

  if (!token) {
    return res.json({ code: 401, msg: '未登录，请先登录' });
  }

  // 校验 Token（签名是否合法、是否过期）
  try {
    const decoded = jwt.verify(token, JWT_SECRET); // 校验失败
    // 校验通过，将用户信息挂载到 req 对象
    req.user = decoded;
    next(); // 放行请求
  } catch (err) {
    // 401：Token 过期/篡改
    return res.json({ code: 401, msg: '登录状态已过期，请重新登录' });
  }
};
