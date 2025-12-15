const database = require('better-sqlite3');

exports.db = new database('./data.db', {
  //  verbose: console.log, // 打印 SQL 执行日志（调试用）
});

try {
  exports.db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username VARCHAR(32) NOT NULL UNIQUE,
      password VARCHAR(64) NOT NULL,
      status TINYINT NOT NULL DEFAULT 1,
      last_login_time DATETIME,
      create_time DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
} catch (err) {
  console.error('创建表失败：', err);
}
