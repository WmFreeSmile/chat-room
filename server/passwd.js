const bcrypt = require('bcrypt');

// 生成盐值（salt）+ 哈希密码
exports.hashPassword = async function(plainPassword) {
  // 生成盐值（rounds 越大，哈希越慢越安全，推荐 10-12）
  const salt = await bcrypt.genSalt(10);
  // 哈希密码（自动拼接盐值，无需单独存储盐值）
  const hashedPassword = await bcrypt.hash(plainPassword, salt);
  return hashedPassword;
}

// 验证密码（对比明文和哈希值）
exports.verifyPassword = async function(plainPassword, hashedPassword) {
  // 返回布尔值：true 匹配，false 不匹配
  const isMatch = await bcrypt.compare(plainPassword, hashedPassword);
  return isMatch;
}
