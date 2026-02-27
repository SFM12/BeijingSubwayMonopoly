# BJ2 部署手册（AWS + Nginx + PM2 + HTTPS）

本手册用于把 BJ2 项目部署到公网服务器，并支持：
- HTTP/HTTPS 访问
- WebSocket 联机（WSS）
- PM2 守护进程
- 可持续更新发布

---

## 1. 前置条件

- 你已有一台云服务器（示例：AWS EC2）
- 已能 SSH 登录服务器
- 域名已购买（可选，但 HTTPS 推荐必须有）
- 安全组已放行：
  - `22`（SSH）
  - `80`（HTTP）
  - `443`（HTTPS）

---

## 2. 服务器初始化（Debian/Ubuntu）

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx curl git unzip
```

安装 Node.js（建议 LTS 20）：

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
node -v
npm -v
```

安装 PM2：

```bash
sudo npm i -g pm2
pm2 -v
```

---

## 3. 上传项目到服务器

假设你服务器用户是 `admin`，项目目录准备放到 `/home/admin/BJ2_Monopoly`。

### 方案A（推荐，最简单）：本地打包 + WinSCP 上传

1. 本地把项目文件夹压缩为 `BJ2_Monopoly.zip`
2. 用 WinSCP 连接服务器，把压缩包传到 `/home/admin`
3. 服务器解压：

```bash
cd /home/admin
unzip -o BJ2_Monopoly.zip
```

### 方案B（Git）

```bash
cd /home/admin
git clone <你的仓库地址> BJ2_Monopoly
```

---

## 4. 安装依赖并启动 Node 服务

```bash
cd /home/admin/BJ2_Monopoly
npm install
pm2 start server.js --name bj2
pm2 save
pm2 startup
```

检查运行状态：

```bash
pm2 status
pm2 logs bj2 --lines 100
curl -I http://127.0.0.1:8080
```

> 如果 `curl` 返回 `200 OK`，说明 Node 服务本地已正常。

---

## 5. 配置 Nginx 反向代理（含 WebSocket）

新建站点配置：

```bash
sudo nano /etc/nginx/sites-available/bj2.conf
```

写入以下内容（先用 HTTP，域名替换为你的）：

```nginx
server {
    listen 80;
    server_name monopoly.bjsfm12.cc www.monopoly.bjsfm12.cc;

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # WebSocket
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

启用配置：

```bash
sudo ln -sf /etc/nginx/sites-available/bj2.conf /etc/nginx/sites-enabled/bj2.conf
sudo nginx -t
sudo systemctl restart nginx
sudo systemctl enable nginx
```

验证：

```bash
curl -I http://127.0.0.1
```

浏览器访问：
- `http://你的公网IP`
- 或 `http://你的域名`

---

## 6. 配置域名 DNS

在域名解析后台添加：

- `A` 记录：
  - 主机记录：`@`
  - 值：服务器公网 IP
- `A` 记录：
  - 主机记录：`www`
  - 值：服务器公网 IP

等待解析生效后再签发证书（通常几分钟到几十分钟）。

可在服务器测试：

```bash
dig +short monopoly.bjsfm12.cc
dig +short www.monopoly.bjsfm12.cc
```

---

## 7. 配置 HTTPS（Let's Encrypt）

安装 certbot：

```bash
sudo apt install -y certbot python3-certbot-nginx
```

签发证书：

```bash
sudo certbot --nginx -d monopoly.bjsfm12.cc -d www.monopoly.bjsfm12.cc
```

按提示选择：
- 自动跳转 HTTPS（推荐）

验证自动续期：

```bash
sudo certbot renew --dry-run
```

---

## 8. 发布更新（以后每次更新都这么做）

上传新代码后：

```bash
cd /home/admin/BJ2_Monopoly
npm install
pm2 restart bj2
pm2 logs bj2 --lines 80
```

前端缓存导致页面未更新时，浏览器执行强刷（`Ctrl+F5`）。

### 8.1 版本标签与回滚（推荐）

发布一个可回退版本（示例：`v1.0beta`）：

```bash
cd /home/admin/BJ2_Monopoly
git add .
git commit -m "release: v1.0beta"
git tag -a v1.0beta -m "BJ2 Monopoly v1.0beta"
git push origin main
git push origin v1.0beta
```

查看当前版本与可用标签：

```bash
git rev-parse --short HEAD
git tag --list
git show v1.0beta --no-patch
```

回滚到某个版本标签（示例：`v1.0beta`）：

```bash
cd /home/admin/BJ2_Monopoly
git fetch --all --tags
git checkout main
git reset --hard v1.0beta
pm2 restart bj2
```

回滚后验证：

```bash
git rev-parse --short HEAD
git show --no-patch --oneline
pm2 status
pm2 logs bj2 --lines 80
```

> 注意：`git reset --hard` 会丢弃未提交改动。执行前可先备份：
>
> ```bash
> git stash push -m "temp-backup-before-rollback"
> ```

---

## 9. 常用运维命令

```bash
pm2 status
pm2 logs bj2 --lines 200
pm2 restart bj2
pm2 stop bj2
pm2 delete bj2

sudo nginx -t
sudo systemctl restart nginx
sudo systemctl status nginx --no-pager

curl -I http://127.0.0.1:8080
curl -I http://127.0.0.1
curl -I https://monopoly.bjsfm12.cc
```

---

## 10. 故障排查清单

### 10.1 浏览器打不开网站
1. `pm2 status` 看 `bj2` 是否 `online`
2. `curl -I http://127.0.0.1:8080` 是否 200
3. `sudo nginx -t` 是否通过
4. 安全组是否开放 80/443
5. 域名 A 记录是否指向当前服务器公网 IP

### 10.2 Certbot 报 `NXDOMAIN`
- 域名未正确解析，先修正 DNS 再重试签发

### 10.3 联机功能异常（WS断开）
- 检查 Nginx 是否有 `Upgrade/Connection upgrade` 配置
- 确认 HTTPS 页面对应使用 `wss://`（项目已自动按协议切换）

### 10.4 代码更新后无变化
- `pm2 restart bj2`
- 浏览器强刷缓存
- 检查是否更新到了正确目录

---

## 11. 数据备份建议

项目当前关键持久化数据在（默认）：
- `/home/admin/.bj2_monopoly_data/users.json`
- `/home/admin/.bj2_monopoly_data/invites.json`
- `/home/admin/.bj2_monopoly_data/app_config.json`

可通过环境变量自定义数据目录（推荐在 PM2 里固定）：

```bash
BJ2_DATA_DIR=/home/admin/bj2-data
```

可定时备份：

```bash
mkdir -p /home/admin/backup
cp /home/admin/.bj2_monopoly_data/*.json /home/admin/backup/
```

---

## 12. 建议上线后立即做

1. 修改默认管理员密码（`admin/admin123`）
2. 关闭不必要端口（仅保留 22/80/443）
3. 建立周期备份任务（至少每天一次）
4. 开启 CloudWatch/监控告警（CPU、内存、进程存活）

---

## 13. 快速验收

部署完成后按顺序验收：

1. 登录页能打开
2. 单机模式可开始并正常结算
3. 联机大厅能创建/加入房间
4. 联机对局可摇骰子、买地、建造、聊天
5. 非房主与房主画面一致，无明显状态分叉
6. HTTPS 正常，证书可信

