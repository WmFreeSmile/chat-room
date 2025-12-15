# 食用指北

### 安装 Node.js

* ArchLinux

```bash
sudo pacman -S nodejs
sudo pacman -S npm
```

### 生成证书

* 用于TLS握手，如果你有可信证书就跳过，我这里介绍生成自签名证书的方法

```bash
# 安装 OpenSSL

# Debian/Ubuntu
sudo apt install openssl -y
# ArchLinux
sudo pacman -S openssl

# 生成 2048 位 RSA 私钥（无密码保护，生产测试可选）
openssl genrsa -out server.key 2048

# 生成自签名证书，需填写国家、组织、域名等信息
openssl req -new -x509 -days 3650 -key server.key -out server.crt

# 复制生成的证书到指定目录
mv server.key server.crt ./server/cert/
```

### 前端构建
```bash
# 回到顶级目录
cd chat-room/vue
npm run build
```

### 后端部署

```bash
# 回到顶级目录
cd chat-room/server
node server.js
```

### 访问

* 浏览器访问：https://localhost:8443
