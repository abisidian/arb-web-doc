# 安装部署

本章节详细介绍资金费率监控平台的各种安装部署方式，包括Docker部署、源码部署和云服务部署。

## Docker 部署（推荐）

### 快速开始

使用Docker Compose进行一键部署：

```bash
# 1. 克隆项目
git clone https://github.com/your-org/funding-rate-monitor.git
cd funding-rate-monitor

# 2. 复制环境配置
cp .env.example .env

# 3. 编辑配置文件
nano .env

# 4. 启动服务
docker-compose up -d

# 5. 查看服务状态
docker-compose ps
```

### Docker Compose 配置

```yaml
# docker-compose.yml
version: '3.8'

services:
  # Web 前端
  web:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - api
    restart: unless-stopped

  # API 服务
  api:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8080:8080"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://postgres:password@postgres:5432/funding_rate_monitor
      - REDIS_URL=redis://redis:6379
      - CLICKHOUSE_URL=http://clickhouse:8123/default
    volumes:
      - ./logs:/app/logs
    depends_on:
      - postgres
      - redis
      - clickhouse
    restart: unless-stopped

  # WebSocket 服务
  websocket:
    build:
      context: ./websocket
      dockerfile: Dockerfile
    ports:
      - "8081:8081"
    environment:
      - NODE_ENV=production
      - REDIS_URL=redis://redis:6379
    depends_on:
      - redis
    restart: unless-stopped

  # 数据收集器
  data_collector:
    build:
      context: ./data-collector
      dockerfile: Dockerfile
    environment:
      - DATABASE_URL=postgresql://postgres:password@postgres:5432/funding_rate_monitor
      - REDIS_URL=redis://redis:6379
      - CLICKHOUSE_URL=http://clickhouse:8123/default
    depends_on:
      - postgres
      - redis
      - clickhouse
    restart: unless-stopped

  # PostgreSQL 数据库
  postgres:
    image: postgres:13-alpine
    environment:
      - POSTGRES_DB=funding_rate_monitor
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./database/init.sql:/docker-entrypoint-initdb.d/init.sql
    ports:
      - "5432:5432"
    restart: unless-stopped

  # Redis 缓存
  redis:
    image: redis:6-alpine
    command: redis-server --appendonly yes
    volumes:
      - redis_data:/data
      - ./redis/redis.conf:/usr/local/etc/redis/redis.conf
    ports:
      - "6379:6379"
    restart: unless-stopped

  # ClickHouse 时序数据库
  clickhouse:
    image: clickhouse/clickhouse-server:22.8-alpine
    volumes:
      - clickhouse_data:/var/lib/clickhouse
      - ./clickhouse/config.xml:/etc/clickhouse-server/config.xml
    ports:
      - "8123:8123"
      - "9000:9000"
    restart: unless-stopped

  # Prometheus 监控
  prometheus:
    image: prom/prometheus:latest
    volumes:
      - ./monitoring/prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus_data:/prometheus
    ports:
      - "9090:9090"
    restart: unless-stopped

  # Grafana 可视化
  grafana:
    image: grafana/grafana:latest
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
    volumes:
      - grafana_data:/var/lib/grafana
      - ./monitoring/grafana:/etc/grafana/provisioning
    ports:
      - "3000:3000"
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
  clickhouse_data:
  prometheus_data:
  grafana_data:
```

### 环境配置文件

```bash
# .env
# 应用配置
NODE_ENV=production
APP_NAME=Funding Rate Monitor
APP_VERSION=1.0.0
APP_PORT=8080

# 数据库配置
DATABASE_URL=postgresql://postgres:password@postgres:5432/funding_rate_monitor
POSTGRES_DB=funding_rate_monitor
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_secure_password

# Redis 配置
REDIS_URL=redis://redis:6379
REDIS_PASSWORD=your_redis_password

# ClickHouse 配置
CLICKHOUSE_URL=http://clickhouse:8123/default
CLICKHOUSE_USER=default
CLICKHOUSE_PASSWORD=your_clickhouse_password

# API 密钥
JWT_SECRET=your_jwt_secret_key
API_SECRET_KEY=your_api_secret_key

# 交易所 API 配置
BINANCE_API_KEY=your_binance_api_key
BINANCE_API_SECRET=your_binance_api_secret

OKX_API_KEY=your_okx_api_key
OKX_API_SECRET=your_okx_api_secret
OKX_PASSPHRASE=your_okx_passphrase

BYBIT_API_KEY=your_bybit_api_key
BYBIT_API_SECRET=your_bybit_api_secret

# 监控配置
PROMETHEUS_URL=http://prometheus:9090
GRAFANA_URL=http://grafana:3000

# 邮件配置
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_email_password

# 日志配置
LOG_LEVEL=info
LOG_FILE=/app/logs/app.log
```

### 构建自定义镜像

```dockerfile
# backend/Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

FROM node:18-alpine AS runtime

RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001

WORKDIR /app

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

USER nextjs

EXPOSE 8080

CMD ["node", "dist/index.js"]
```

```dockerfile
# frontend/Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine AS runtime

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80 443

CMD ["nginx", "-g", "daemon off;"]
```

## 源码部署

### 系统要求

- **操作系统**: Ubuntu 20.04+ / CentOS 8+ / RHEL 8+
- **Node.js**: 18.x 或更高版本
- **Python**: 3.9 或更高版本
- **PostgreSQL**: 13.x 或更高版本
- **Redis**: 6.x 或更高版本
- **ClickHouse**: 22.x 或更高版本

### 安装依赖

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install -y curl wget gnupg

# 安装 Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 安装 PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# 安装 Redis
sudo apt install -y redis-server

# 安装 Python
sudo apt install -y python3 python3-pip python3-venv

# 安装 ClickHouse
curl -fsSL https://packages.clickhouse.com/gpg.key | sudo apt-key add -
echo "deb https://packages.clickhouse.com/deb stable main" | sudo tee /etc/apt/sources.list.d/clickhouse.list
sudo apt update
sudo apt install -y clickhouse-server clickhouse-client

# CentOS/RHEL
sudo yum update -y
sudo yum install -y curl wget

# 安装 Node.js
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs

# 安装 PostgreSQL
sudo yum install -y postgresql-server postgresql-contrib
sudo postgresql-setup initdb
sudo systemctl enable postgresql
sudo systemctl start postgresql

# 安装 Redis
sudo yum install -y redis
sudo systemctl enable redis
sudo systemctl start redis

# 安装 Python
sudo yum install -y python3 python3-pip
```

### 数据库配置

```sql
-- 创建数据库和用户
CREATE DATABASE funding_rate_monitor;
CREATE USER funding_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE funding_rate_monitor TO funding_user;

-- 连接到数据库
\c funding_rate_monitor;

-- 创建扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";

-- 创建基础表结构
CREATE TABLE exchanges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE symbols (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    exchange_id UUID REFERENCES exchanges(id),
    symbol VARCHAR(20) NOT NULL,
    base_asset VARCHAR(20) NOT NULL,
    quote_asset VARCHAR(20) NOT NULL,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE funding_rates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    exchange_id UUID REFERENCES exchanges(id),
    symbol_id UUID REFERENCES symbols(id),
    funding_rate DECIMAL(10,8) NOT NULL,
    mark_price DECIMAL(20,8),
    index_price DECIMAL(20,8),
    next_funding_time TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX idx_funding_rates_exchange_symbol ON funding_rates(exchange_id, symbol_id);
CREATE INDEX idx_funding_rates_created_at ON funding_rates(created_at);
CREATE INDEX idx_symbols_exchange_symbol ON symbols(exchange_id, symbol);
```

### 应用部署

```bash
# 1. 克隆项目
git clone https://github.com/your-org/funding-rate-monitor.git
cd funding-rate-monitor

# 2. 后端部署
cd backend

# 安装依赖
npm install

# 构建项目
npm run build

# 配置环境变量
cp .env.example .env
nano .env

# 启动服务
npm run start

# 3. 前端部署
cd ../frontend

# 安装依赖
npm install

# 构建项目
npm run build

# 配置 Nginx
sudo cp nginx.conf /etc/nginx/sites-available/funding-rate-monitor
sudo ln -s /etc/nginx/sites-available/funding-rate-monitor /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# 4. WebSocket 服务部署
cd ../websocket

# 安装依赖
npm install

# 构建项目
npm run build

# 启动服务
npm run start

# 5. 数据收集器部署
cd ../data-collector

# 创建虚拟环境
python3 -m venv venv
source venv/bin/activate

# 安装依赖
pip install -r requirements.txt

# 配置环境变量
cp .env.example .env
nano .env

# 启动服务
python app.py
```

### 系统服务配置

```ini
# /etc/systemd/system/funding-rate-monitor-api.service
[Unit]
Description=Funding Rate Monitor API
After=network.target postgresql.service redis.service

[Service]
Type=simple
User=funding-user
WorkingDirectory=/opt/funding-rate-monitor/backend
Environment=NODE_ENV=production
ExecStart=/usr/bin/node dist/index.js
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

```ini
# /etc/systemd/system/funding-rate-monitor-websocket.service
[Unit]
Description=Funding Rate Monitor WebSocket
After=network.target redis.service

[Service]
Type=simple
User=funding-user
WorkingDirectory=/opt/funding-rate-monitor/websocket
Environment=NODE_ENV=production
ExecStart=/usr/bin/node dist/index.js
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

```ini
# /etc/systemd/system/funding-rate-monitor-collector.service
[Unit]
Description=Funding Rate Monitor Data Collector
After=network.target postgresql.service redis.service

[Service]
Type=simple
User=funding-user
WorkingDirectory=/opt/funding-rate-monitor/data-collector
Environment=PATH=/opt/funding-rate-monitor/data-collector/venv/bin
ExecStart=/opt/funding-rate-monitor/data-collector/venv/bin/python app.py
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

```bash
# 启用并启动服务
sudo systemctl enable funding-rate-monitor-api
sudo systemctl enable funding-rate-monitor-websocket
sudo systemctl enable funding-rate-monitor-collector

sudo systemctl start funding-rate-monitor-api
sudo systemctl start funding-rate-monitor-websocket
sudo systemctl start funding-rate-monitor-collector

# 检查服务状态
sudo systemctl status funding-rate-monitor-api
sudo systemctl status funding-rate-monitor-websocket
sudo systemctl status funding-rate-monitor-collector
```

## 云服务部署

### AWS 部署

#### 使用 ECS

```yaml
# ecs-task-definition.json
{
  "family": "funding-rate-monitor",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "1024",
  "memory": "2048",
  "executionRoleArn": "arn:aws:iam::account:role/ecsTaskExecutionRole",
  "taskRoleArn": "arn:aws:iam::account:role/ecsTaskRole",
  "containerDefinitions": [
    {
      "name": "api",
      "image": "your-account.dkr.ecr.region.amazonaws.com/funding-rate-monitor-api:latest",
      "portMappings": [
        {
          "containerPort": 8080,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "NODE_ENV",
          "value": "production"
        }
      ],
      "secrets": [
        {
          "name": "DATABASE_URL",
          "valueFrom": "arn:aws:secretsmanager:region:account:secret:database-url"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/funding-rate-monitor",
          "awslogs-region": "us-west-2",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
```

#### 使用 RDS 数据库

```bash
# 创建 RDS 实例
aws rds create-db-instance \
  --db-instance-identifier funding-rate-monitor-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --engine-version 13.7 \
  --master-username postgres \
  --master-user-password your-secure-password \
  --allocated-storage 20 \
  --storage-type gp2 \
  --vpc-security-group-ids sg-xxxxxxxxx \
  --db-subnet-group-name default

# 创建 ElastiCache Redis 集群
aws elasticache create-cache-cluster \
  --cache-cluster-id funding-rate-monitor-redis \
  --cache-node-type cache.t3.micro \
  --engine redis \
  --num-cache-nodes 1 \
  --security-group-ids sg-xxxxxxxxx \
  --subnet-group-name default
```

### Google Cloud 部署

#### 使用 GKE

```yaml
# kubernetes/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: funding-rate-monitor-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: funding-rate-monitor-api
  template:
    metadata:
      labels:
        app: funding-rate-monitor-api
    spec:
      containers:
      - name: api
        image: gcr.io/your-project/funding-rate-monitor-api:latest
        ports:
        - containerPort: 8080
        env:
        - name: NODE_ENV
          value: "production"
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: app-secrets
              key: database-url
        resources:
          requests:
            cpu: 100m
            memory: 128Mi
          limits:
            cpu: 500m
            memory: 512Mi
---
apiVersion: v1
kind: Service
metadata:
  name: funding-rate-monitor-api-service
spec:
  selector:
    app: funding-rate-monitor-api
  ports:
  - protocol: TCP
    port: 80
    targetPort: 8080
  type: LoadBalancer
```

#### 使用 Cloud SQL

```bash
# 创建 Cloud SQL 实例
gcloud sql instances create funding-rate-monitor-db \
  --database-version=POSTGRES_13 \
  --tier=db-f1-micro \
  --region=us-central1 \
  --storage-size=20GB \
  --storage-type=SSD

# 创建数据库
gcloud sql databases create funding_rate_monitor \
  --instance=funding-rate-monitor-db

# 创建 Memorystore Redis 实例
gcloud redis instances create funding-rate-monitor-redis \
  --size=1 \
  --region=us-central1 \
  --tier=STANDARD_HA
```

### Azure 部署

#### 使用 Azure Kubernetes Service (AKS)

```yaml
# azure-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: funding-rate-monitor
spec:
  replicas: 2
  selector:
    matchLabels:
      app: funding-rate-monitor
  template:
    metadata:
      labels:
        app: funding-rate-monitor
    spec:
      containers:
      - name: api
        image: your-registry.azurecr.io/funding-rate-monitor:latest
        ports:
        - containerPort: 8080
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: app-secrets
              key: database-url
        resources:
          requests:
            cpu: 100m
            memory: 128Mi
          limits:
            cpu: 250m
            memory: 256Mi
---
apiVersion: v1
kind: Service
metadata:
  name: funding-rate-monitor-service
spec:
  selector:
    app: funding-rate-monitor
  ports:
  - port: 80
    targetPort: 8080
  type: LoadBalancer
```

## 验证部署

### 健康检查

```bash
# 检查 API 服务
curl http://localhost:8080/health

# 检查 WebSocket 服务
curl -i -N \
  -H "Connection: Upgrade" \
  -H "Upgrade: websocket" \
  -H "Sec-WebSocket-Version: 13" \
  -H "Sec-WebSocket-Key: x3JJHMbDL1EzLkh9GBhXDw==" \
  http://localhost:8081/

# 检查数据库连接
psql -h localhost -U funding_user -d funding_rate_monitor -c "SELECT COUNT(*) FROM exchanges;"

# 检查 Redis 连接
redis-cli ping

# 检查 ClickHouse 连接
curl "http://localhost:8123/ping"
```

### 功能测试

```bash
# 运行测试套件
npm run test

# 运行集成测试
npm run test:integration

# 运行性能测试
npm run test:performance

# 运行端到端测试
npm run test:e2e
```

### 监控验证

```bash
# 检查 Prometheus 指标
curl http://localhost:9090/api/v1/query?query=up

# 检查 Grafana 仪表板
curl http://localhost:3000/api/health

# 检查日志输出
docker-compose logs -f api
```

## 故障排除

### 常见问题及解决方案

1. **服务无法启动**
   ```bash
   # 检查端口占用
   sudo netstat -tlnp | grep :8080

   # 检查服务状态
   systemctl status funding-rate-monitor-api

   # 查看详细日志
   journalctl -u funding-rate-monitor-api -f
   ```

2. **数据库连接失败**
   ```bash
   # 检查数据库状态
   systemctl status postgresql

   # 测试连接
   psql -h localhost -U postgres -d funding_rate_monitor

   # 检查防火墙设置
   sudo ufw status
   ```

3. **内存不足**
   ```bash
   # 检查内存使用
   free -h

   # 优化 Node.js 内存限制
   node --max-old-space-size=2048 dist/index.js
   ```

### 日志分析

```bash
# 应用日志
tail -f /var/log/funding-rate-monitor/api.log

# 系统日志
journalctl -f

# Docker 日志
docker-compose logs -f api

# 数据库日志
tail -f /var/log/postgresql/postgresql-13-main.log
```

### 性能调优

```bash
# 调整数据库连接池
export DB_POOL_SIZE=20
export DB_POOL_MIN=5

# 启用 Node.js 集群模式
export NODE_CLUSTER_SIZE=4

# 优化垃圾回收
export NODE_OPTIONS="--max-old-space-size=4096"
```