# 实时监控系统部署指南

本指南详细介绍资金费率实时监控平台的部署方法、环境要求和配置选项，专注于低延迟实时数据处理。

## 部署方式概览

### Docker 部署（推荐）

**适用场景**：生产环境、快速部署、容器化管理

**优点**：
- 环境一致性保证
- 快速部署和扩展
- 便于版本管理和回滚
- 资源隔离和安全性

**缺点**：
- 需要Docker环境知识
- 对底层系统控制较少

### 源码部署

**适用场景**：开发环境、定制化需求、调试需要

**优点**：
- 完全控制部署过程
- 便于代码调试和修改
- 无额外容器开销

**缺点**：
- 部署复杂度较高
- 环境配置复杂
- 依赖管理较困难

### 云服务部署

**适用场景**：企业级应用、高可用要求、弹性扩容

**优点**：
- 高可用性保证
- 自动扩缩容
- 运维成本低
- 专业的监控和告警

**缺点**：
- 成本较高
- 供应商锁定风险
- 配置灵活性受限

## 实时系统架构

### 整体架构图

```
┌─────────────────────────────────────────────────────────────┐
│                        负载均衡器                           │
│                    (Nginx/HAProxy)                         │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────┴───────────────────────────────────────┐
│                   实时应用服务器集群                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │  Web App    │  │  API Server │  │  WebSocket  │        │
│  │  (Vue.js)   │  │ (Node.js)   │  │   Server    │        │
│  └─────────────┘  └─────────────┘  └─────────────┘        │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────┴───────────────────────────────────────┐
│                    实时数据层                               │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │   Redis     │  │ PostgreSQL  │  │ Message     │        │
│  │ (实时缓存)  │  │ (配置数据)  │  │   Queue     │        │
│  └─────────────┘  └─────────────┘  └─────────────┘        │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────┴───────────────────────────────────────┐
│                    实时数据源                               │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │  Binance    │  │    OKX      │  │   Bybit     │        │
│  │  WebSocket  │  │ WebSocket   │  │ WebSocket   │        │
│  │     + API   │  │    + API    │  │    + API    │        │
│  └─────────────┘  └─────────────┘  └─────────────┘        │
└─────────────────────────────────────────────────────────────┘
```

### 实时组件说明

| 组件 | 技术栈 | 作用 | 资源要求 |
|------|--------|------|----------|
| Web前端 | Vue.js 3 + Vite | 实时数据展示 | 1-2GB RAM, 1-2 CPU |
| API服务 | Node.js/Express | 实时API响应 | 2-4GB RAM, 2-4 CPU |
| WebSocket服务 | Node.js/Socket.io | 实时数据推送 | 1-2GB RAM, 1-2 CPU |
| 数据收集器 | Python/Node.js | 实时数据采集 | 1-2GB RAM, 1-2 CPU |
| 实时缓存 | Redis | 热点数据实时缓存 | 2-8GB RAM, 1-2 CPU |
| 配置数据库 | PostgreSQL | 用户数据、配置 | 4-16GB RAM, 2-4 CPU |
| 消息队列 | Redis/RabbitMQ | 实时消息处理 | 2-4GB RAM, 1-2 CPU |

## 环境要求

### 最低配置

| 组件 | CPU | 内存 | 存储 | 网络 |
|------|-----|------|------|------|
| 基础部署 | 4核 | 8GB | 100GB SSD | 100Mbps |
| 数据库 | 2核 | 4GB | 50GB SSD | 100Mbps |
| 缓存 | 1核 | 2GB | 20GB SSD | 100Mbps |

### 推荐配置

| 组件 | CPU | 内存 | 存储 | 网络 |
|------|-----|------|------|------|
| 生产部署 | 16核 | 32GB | 500GB SSD | 1Gbps |
| 数据库 | 8核 | 16GB | 200GB SSD | 1Gbps |
| 缓存 | 4核 | 8GB | 100GB SSD | 1Gbps |

### 软件依赖

- **操作系统**: Ubuntu 20.04+ / CentOS 8+ / RHEL 8+
- **容器环境**: Docker 20.10+ / Docker Compose 2.0+
- **运行时**: Node.js 18+ / Python 3.9+
- **数据库**: PostgreSQL 13+ / Redis 6+ / ClickHouse 22+
- **Web服务器**: Nginx 1.20+ (可选)

## 网络配置

### 端口要求

| 服务 | 端口 | 协议 | 说明 |
|------|------|------|------|
| Web界面 | 80, 443 | HTTP/HTTPS | 用户访问 |
| API服务 | 8080 | HTTP | RESTful API |
| WebSocket | 8081 | WebSocket | 实时数据 |
| 数据库 | 5432 | TCP | PostgreSQL |
| 缓存 | 6379 | TCP | Redis |
| 时序数据库 | 8123 | TCP | ClickHouse |

### 防火墙配置

```bash
# Ubuntu/Debian
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 8080/tcp
sudo ufw allow 8081/tcp

# CentOS/RHEL
sudo firewall-cmd --permanent --add-port=80/tcp
sudo firewall-cmd --permanent --add-port=443/tcp
sudo firewall-cmd --permanent --add-port=8080/tcp
sudo firewall-cmd --permanent --add-port=8081/tcp
sudo firewall-cmd --reload
```

## 安全配置

### SSL/TLS 证书

#### 使用 Let's Encrypt

```bash
# 安装 certbot
sudo apt install certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d your-domain.com

# 自动续期
sudo crontab -e
# 添加以下行
0 12 * * * /usr/bin/certbot renew --quiet
```

#### 使用自签名证书

```bash
# 生成私钥
openssl genrsa -out private.key 2048

# 生成证书签名请求
openssl req -new -key private.key -out certificate.csr

# 生成自签名证书
openssl x509 -req -days 365 -in certificate.csr -signkey private.key -out certificate.crt
```

### API 安全

```nginx
# Nginx 配置示例
server {
    listen 443 ssl http2;
    server_name api.your-domain.com;

    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;

    # 安全头部
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains";

    # API 限流
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;

    location /api/ {
        limit_req zone=api burst=20 nodelay;
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## 监控和日志

### 应用监控

使用 Prometheus + Grafana 监控系统：

```yaml
# prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'funding-rate-monitor'
    static_configs:
      - targets: ['localhost:8080']
    metrics_path: '/metrics'
    scrape_interval: 5s

  - job_name: 'redis'
    static_configs:
      - targets: ['localhost:6379']

  - job_name: 'postgresql'
    static_configs:
      - targets: ['localhost:5432']
```

### 日志管理

使用 ELK Stack (Elasticsearch + Logstash + Kibana)：

```yaml
# logstash.conf
input {
  beats {
    port => 5044
  }
}

filter {
  if [fields][service] == "funding-rate-monitor" {
    json {
      source => "message"
    }

    date {
      match => [ "timestamp", "ISO8601" ]
    }
  }
}

output {
  elasticsearch {
    hosts => ["localhost:9200"]
    index => "funding-rate-monitor-%{+YYYY.MM.dd}"
  }
}
```

## 备份策略

### 数据库备份

```bash
#!/bin/bash
# backup.sh

# PostgreSQL 备份
pg_dump -h localhost -U postgres -d funding_rate_monitor | gzip > backup_$(date +%Y%m%d_%H%M%S).sql.gz

# Redis 备份
redis-cli --rdb backup_redis_$(date +%Y%m%d_%H%M%S).rdb

# 上传到云存储
aws s3 cp backup_$(date +%Y%m%d_%H%M%S).sql.gz s3://your-backup-bucket/
aws s3 cp backup_redis_$(date +%Y%m%d_%H%M%S).rdb s3://your-backup-bucket/

# 清理本地文件 (保留7天)
find . -name "backup_*.sql.gz" -mtime +7 -delete
find . -name "backup_redis_*.rdb" -mtime +7 -delete
```

### 配置备份

```bash
#!/bin/bash
# config_backup.sh

# 备份配置文件
tar -czf config_backup_$(date +%Y%m%d_%H%M%S).tar.gz \
  /etc/funding-rate-monitor/ \
  /opt/funding-rate-monitor/.env

# 备份 Docker Compose 文件
cp docker-compose.yml config_backup_$(date +%Y%m%d_%H%M%S).yml
```

## 性能优化

### 数据库优化

```sql
-- PostgreSQL 优化配置
-- postgresql.conf

# 内存配置
shared_buffers = 256MB
effective_cache_size = 1GB
work_mem = 4MB
maintenance_work_mem = 64MB

# 连接配置
max_connections = 100
shared_preload_libraries = 'pg_stat_statements'

# 日志配置
log_statement = 'all'
log_duration = on
log_min_duration_statement = 1000
```

### 缓存优化

```bash
# Redis 配置优化
# redis.conf

# 内存配置
maxmemory 512mb
maxmemory-policy allkeys-lru

# 持久化配置
save 900 1
save 300 10
save 60 10000

# 网络配置
tcp-keepalive 300
timeout 0
```

### 应用优化

```javascript
// Node.js 性能优化
const cluster = require('cluster');
const numCPUs = require('os').cpus().length;

if (cluster.isMaster) {
  console.log(`主进程 ${process.pid} 正在运行`);

  // 创建工作进程
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }

  cluster.on('exit', (worker, code, signal) => {
    console.log(`工作进程 ${worker.process.pid} 已退出`);
    cluster.fork();
  });
} else {
  // 启动应用
  require('./app.js');
}
```

## 故障排除

### 常见问题

1. **服务无法启动**
   ```bash
   # 检查端口占用
   sudo netstat -tlnp | grep :8080

   # 检查服务状态
   sudo systemctl status funding-rate-monitor

   # 查看日志
   sudo journalctl -u funding-rate-monitor -f
   ```

2. **数据库连接失败**
   ```bash
   # 检查数据库状态
   sudo systemctl status postgresql

   # 测试连接
   psql -h localhost -U postgres -d funding_rate_monitor

   # 检查网络连接
   telnet localhost 5432
   ```

3. **内存不足**
   ```bash
   # 检查内存使用
   free -h

   # 检查进程内存使用
   ps aux --sort=-%mem | head

   # 优化内存配置
   sudo sysctl -w vm.swappiness=10
   ```

### 调试工具

```bash
# 系统监控
htop
iotop
nethogs

# 应用调试
node --inspect app.js
strace -p <pid>

# 网络调试
curl -v http://localhost:8080/health
tcpdump -i any port 8080
```

## 升级指南

### 版本升级流程

1. **准备阶段**
   ```bash
   # 备份数据
   ./backup.sh

   # 停止服务
   docker-compose down

   # 备份当前版本
   cp -r /opt/funding-rate-monitor /opt/funding-rate-monitor.backup
   ```

2. **升级阶段**
   ```bash
   # 拉取新版本
   git pull origin main

   # 更新依赖
   npm install

   # 运行数据库迁移
   npm run migrate

   # 启动服务
   docker-compose up -d
   ```

3. **验证阶段**
   ```bash
   # 检查服务状态
   curl http://localhost:8080/health

   # 检查数据完整性
   npm run verify-data

   # 运行测试套件
   npm run test
   ```

## 最佳实践

### 运维建议

1. **监控告警**
   - 设置关键指标监控
   - 配置多渠道告警
   - 建立值班制度

2. **容量规划**
   - 定期评估资源使用
   - 预测业务增长需求
   - 制定扩容计划

3. **安全管理**
   - 定期更新依赖包
   - 进行安全漏洞扫描
   - 实施访问控制

### 开发建议

1. **代码质量**
   - 代码审查流程
   - 自动化测试
   - 持续集成/持续部署

2. **性能优化**
   - 性能测试
   - 代码分析
   - 缓存策略

3. **文档维护**
   - API文档更新
   - 部署文档同步
   - 故障处理记录