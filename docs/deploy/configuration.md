# 实时监控系统配置

本章节详细介绍资金费率实时监控平台的各种配置选项，专注于实时数据处理和低延迟配置。

## 应用配置

### 主配置文件

```yaml
# config/app.yml
app:
  name: "Funding Rate Real-Time Monitor"
  version: "1.0.0"
  environment: "production"
  debug: false
  port: 8080
  host: "0.0.0.0"

server:
  timeout:
    request: 5000   # 5秒 - 快速响应
    response: 10000  # 10秒
  keep_alive: 1000  # 1秒 - 保持连接活跃
  max_connections: 10000  # 支持高并发

real_time:
  enabled: true
  update_interval: 1000  # 1秒更新间隔
  data_retention: 3600   # 1小时数据保留
  max_latency_ms: 100    # 最大延迟100ms
  batch_size: 50         # 批处理大小

cors:
  enabled: true
  origins:
    - "https://your-domain.com"
    - "https://www.your-domain.com"
  methods:
    - "GET"
    - "POST"
  headers:
    - "Content-Type"
    - "Authorization"
    - "X-Requested-With"

rate_limit:
  enabled: true
  window_ms: 60000   # 1分钟
  max_requests: 5000  # 支持高频请求
  skip_successful_requests: false
  skip_failed_requests: false

logging:
  level: "info"
  format: "json"
  file:
    enabled: true
    path: "/var/log/funding-rate-monitor/app.log"
    max_size: "100MB"
    max_files: 5
  console:
    enabled: true
    colorize: true
  real_time_metrics:
    enabled: true
    interval_ms: 1000

security:
  jwt:
    secret: "your-super-secret-jwt-key-change-this-in-production"
    algorithm: "HS256"
    expiration: "24h"
  bcrypt:
    rounds: 12
  password:
    min_length: 8
    require_uppercase: true
    require_lowercase: true
    require_numbers: true
    require_symbols: true

cache:
  enabled: true
  type: "redis"
  ttl:
    default: 60       # 1分钟 - 实时数据
    funding_rates: 5   # 5秒
    arbitrage: 10      # 10秒
    market_data: 30    # 30秒
  max_size: 10000

monitoring:
  metrics:
    enabled: true
    path: "/metrics"
    prefix: "funding_rate_monitor_"
  health_check:
    enabled: true
    path: "/health"
    detailed: false
  real_time_alerts:
    enabled: true
    latency_threshold: 200
    error_threshold: 5
```

### 实时数据库配置

```yaml
# config/database.yml
postgresql:
  host: "localhost"
  port: 5432
  database: "funding_rate_monitor"
  username: "postgres"
  password: "${POSTGRES_PASSWORD}"
  pool:
    min: 10    # 最小连接数 - 支持高并发
    max: 50    # 最大连接数
    acquire: 5000
    idle: 1000
  ssl:
    enabled: false
  logging:
    enabled: false
    level: "warn"

redis:
  host: "localhost"
  port: 6379
  password: "${REDIS_PASSWORD}"
  database: 0
  cluster:
    enabled: false
  sentinel:
    enabled: false
  key_prefix: "frm:"
  retry:
    attempts: 3
    delay: 500
  real_time:
    enabled: true
    pub_sub_channels:
      - "funding_rates"
      - "arbitrage_opportunities"
      - "alerts"
```

### 实时交易所API配置

```yaml
# config/exchanges.yml
exchanges:
  binance:
    enabled: true
    name: "Binance"
    real_time:
      enabled: true
      update_interval: 500  # 500ms更新间隔
      priority: 1  # 最高优先级
    api:
      base_url: "https://fapi.binance.com"
      timeout: 2000  # 2秒超时
      rate_limit:
        requests_per_minute: 1200
        requests_per_second: 20
      retry:
        attempts: 2
        delay: 500
        backoff: "linear"
      credentials:
        api_key: "${BINANCE_API_KEY}"
        api_secret: "${BINANCE_API_SECRET}"
      testnet: false
    websocket:
      url: "wss://fstream.binance.com/ws"
      reconnect:
        enabled: true
        max_attempts: 5
        delay: 1000
        backoff: "exponential"
      heartbeat:
        enabled: true
        interval: 15000  # 15秒心跳
      subscription_timeout: 5000
    funding_rate:
      settlement_interval: 8  # 8小时
      supported_symbols:
        - "BTCUSDT"
        - "ETHUSDT"
        - "SOLUSDT"
        - "DOTUSDT"
        - "AVAXUSDT"
    data_quality:
      accuracy_threshold: 99.9
      latency_threshold: 50   # 50ms延迟阈值
      uptime_threshold: 99.95

  okx:
    enabled: true
    name: "OKX"
    real_time:
      enabled: true
      update_interval: 1000  # 1秒更新间隔
      priority: 2
    api:
      base_url: "https://www.okx.com"
      timeout: 3000
      rate_limit:
        requests_per_minute: 600
        requests_per_second: 10
      retry:
        attempts: 2
        delay: 1000
        backoff: "exponential"
      credentials:
        api_key: "${OKX_API_KEY}"
        api_secret: "${OKX_API_SECRET}"
        passphrase: "${OKX_PASSPHRASE}"
      testnet: false
    websocket:
      url: "wss://ws.okx.com:8443/ws/v5/public"
      reconnect:
        enabled: true
        max_attempts: 5
        delay: 2000
        backoff: "exponential"
      heartbeat:
        enabled: true
        interval: 20000
      subscription_timeout: 5000
    funding_rate:
      settlement_interval: 8
      supported_symbols:
        - "BTC-USDT-SWAP"
        - "ETH-USDT-SWAP"
        - "SOL-USDT-SWAP"
        - "DOT-USDT-SWAP"
    data_quality:
      accuracy_threshold: 99.8
      latency_threshold: 100
      uptime_threshold: 99.9

  bybit:
    enabled: true
    name: "Bybit"
    real_time:
      enabled: true
      update_interval: 1000
      priority: 3
    api:
      base_url: "https://api.bybit.com"
      timeout: 3000
      rate_limit:
        requests_per_minute: 600
        requests_per_second: 10
      retry:
        attempts: 2
        delay: 1000
        backoff: "exponential"
      credentials:
        api_key: "${BYBIT_API_KEY}"
        api_secret: "${BYBIT_API_SECRET}"
      testnet: false
    websocket:
      url: "wss://stream.bybit.com/v5/public/linear"
      reconnect:
        enabled: true
        max_attempts: 5
        delay: 2000
        backoff: "exponential"
      heartbeat:
        enabled: true
        interval: 20000
      subscription_timeout: 5000
    funding_rate:
      settlement_interval: 8
      supported_symbols:
        - "BTCUSDT"
        - "ETHUSDT"
        - "SOLUSDT"
    data_quality:
      accuracy_threshold: 99.8
      latency_threshold: 150
      uptime_threshold: 99.85
```

### 实时监控和告警配置

```yaml
# config/monitoring.yml
real_time_monitoring:
  prometheus:
    enabled: true
    port: 9090
    path: "/metrics"
    scrape_interval: 5  # 5秒抓取间隔
    metrics:
      - name: "funding_rate_updates_total"
        type: "counter"
        help: "Total number of real-time funding rate updates"
      - name: "funding_rate_current_value"
        type: "gauge"
        help: "Current funding rate value"
      - name: "api_requests_total"
        type: "counter"
        help: "Total number of API requests"
      - name: "websocket_connections_active"
        type: "gauge"
        help: "Number of active WebSocket connections"
      - name: "data_latency_ms"
        type: "histogram"
        help: "Data processing latency in milliseconds"

  grafana:
    enabled: true
    url: "http://localhost:3000"
    username: "admin"
    password: "${GRAFANA_PASSWORD}"
    refresh_interval: 5  # 5秒刷新
    dashboards:
      - name: "Real-Time Overview"
        file: "grafana/dashboards/real-time-overview.json"
      - name: "API Performance"
        file: "grafana/dashboards/api-performance.json"
      - name: "Data Quality"
        file: "grafana/dashboards/data-quality.json"

  real_time_alerts:
    enabled: true
    channels:
      email:
        enabled: true
        smtp_host: "smtp.gmail.com"
        smtp_port: 587
        username: "${SMTP_USER}"
        password: "${SMTP_PASSWORD}"
        from: "alerts@your-domain.com"
        to:
          - "admin@your-domain.com"
          - "ops@your-domain.com"

      slack:
        enabled: false
        webhook_url: "${SLACK_WEBHOOK_URL}"
        channel: "#real-time-alerts"
        username: "Funding Rate Monitor"

      telegram:
        enabled: false
        bot_token: "${TELEGRAM_BOT_TOKEN}"
        chat_id: "${TELEGRAM_CHAT_ID}"

    real_time_rules:
      - name: "High Data Latency"
        condition: "data_latency_ms > 100"
        severity: "warning"
        message: "Data latency exceeded 100ms: {{value}}ms"
        cooldown: 30

      - name: "Real-Time Data Failure"
        condition: "data_update_missed > 3"
        severity: "critical"
        message: "Real-time data update missed {{value}} times"
        cooldown: 10

      - name: "Exchange Connection Lost"
        condition: "exchange_connection_status != 1"
        severity: "critical"
        message: "Exchange {{exchange}} connection lost"
        cooldown: 60

      - name: "High Arbitrage Opportunity"
        condition: "arbitrage_profit_rate > 0.02"
        severity: "info"
        message: "High arbitrage opportunity detected: {{value}}%"
        cooldown: 5

      - name: "WebSocket Connection Drop"
        condition: "websocket_connections_drop_rate > 0.1"
        severity: "warning"
        message: "WebSocket connection drop rate: {{value}}%"
        cooldown: 30
```

### 跨交易所套利配置

```yaml
# config/cross_exchange_arbitrage.yml
cross_exchange_arbitrage:
  enabled: true
  detection_interval: 1000      # 1秒检测间隔
  min_profit_rate: 0.005        # 0.5%最小收益
  max_risk_score: 60             # 最大风险评分
  min_liquidity: 500000         # 50万最小流动性
  max_position_size: 500000     # 50万最大仓位
  execution_timeout: 10000      # 10秒执行超时

  exchange_pairs:
    # 优先级高的交易所对
    - ["binance", "okx"]
    - ["binance", "bybit"]
    - ["okx", "bybit"]
    - ["binance", "huobi"]
    - ["okx", "huobi"]

  supported_symbols:
    - "BTCUSDT"
    - "ETHUSDT"
    - "SOLUSDT"
    - "DOTUSDT"
    - "AVAXUSDT"

  trading_costs:
    trading_fee_rate: 0.0002    # 0.02% 单边手续费
    slippage_rate: 0.0001       # 0.01% 滑点
    transfer_fee_rate: 0.001    # 0.1% 资金转移费

  execution_settings:
    simultaneous_execution: true    # 同时执行
    max_execution_delay: 1000       # 最大执行延迟 1秒
    order_type: "limit"             # 限价单
    price_offset: 0.0001           # 价格偏移
    max_slippage: 0.001            # 最大滑点

cross_exchange_risk_management:
  enabled: true
  assessment_interval: 500       # 500ms风险评估间隔
  max_concurrent_positions: 3     # 最大同时持仓数
  position_size_limit: 0.1       # 仓位限制 10%
  stop_loss_threshold: 0.002      # 止损阈值 0.2%

  risk_factors:
    execution_risk_weight: 0.4    # 执行风险权重
    liquidity_risk_weight: 0.3    # 流动性风险权重
    volatility_risk_weight: 0.2   # 波动性风险权重
    connection_risk_weight: 0.1    # 连接风险权重

  thresholds:
    max_latency_diff: 100         # 最大延迟差 100ms
    min_liquidity_ratio: 0.8      # 最小流动性比率
    max_execution_delay: 5000     # 最大执行延迟 5秒
    max_volatility: 0.05          # 最大波动性 5%

data_quality:
  cross_exchange_validation:
    enabled: true
    validation_interval: 1000     # 1秒验证间隔
    rate_range:
      min: -0.05
      max: 0.05
    price_change_threshold: 0.01   # 1%
    volume_threshold: 100

  real_time_anomaly_detection:
    enabled: true
    detection_interval: 500       # 500ms检测间隔
    methods:
      - "statistical"
      - "cross_exchange_deviation"
    thresholds:
      z_score: 2.0
      deviation_threshold: 0.01

  exchange_health_monitoring:
    enabled: true
    check_interval: 5000           # 5秒检查间隔
    latency_threshold: 1000        # 延迟阈值 1秒
    error_threshold: 0.05          # 错误率阈值 5%
    connection_timeout: 3000       # 连接超时 3秒
```

## 环境变量配置

### 生产环境变量

```bash
# .env.production
# 应用配置
NODE_ENV=production
APP_NAME=Funding Rate Monitor
APP_VERSION=1.0.0
APP_PORT=8080
APP_HOST=0.0.0.0

# 数据库配置
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=funding_rate_monitor
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_secure_postgres_password

REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=your_secure_redis_password
REDIS_DB=0

CLICKHOUSE_HOST=localhost
CLICKHOUSE_PORT=8123
CLICKHOUSE_DB=default
CLICKHOUSE_USER=default
CLICKHOUSE_PASSWORD=your_secure_clickhouse_password

# API密钥
JWT_SECRET=your_super_secure_jwt_secret_key_change_this
API_SECRET_KEY=your_api_secret_key_change_this

# 交易所API密钥
BINANCE_API_KEY=your_binance_api_key
BINANCE_API_SECRET=your_binance_api_secret

OKX_API_KEY=your_okx_api_key
OKX_API_SECRET=your_okx_api_secret
OKX_PASSPHRASE=your_okx_passphrase

BYBIT_API_KEY=your_bybit_api_key
BYBIT_API_SECRET=your_bybit_api_secret

# 监控配置
PROMETHEUS_PORT=9090
GRAFANA_PORT=3000
GRAFANA_PASSWORD=your_grafana_password

# 邮件配置
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_email_password

# 告警配置
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/your/slack/webhook
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
TELEGRAM_CHAT_ID=your_telegram_chat_id

# 日志配置
LOG_LEVEL=info
LOG_FILE=/var/log/funding-rate-monitor/app.log
LOG_MAX_SIZE=100MB
LOG_MAX_FILES=10

# 性能配置
NODE_MAX_OLD_SPACE_SIZE=4096
UV_THREADPOOL_SIZE=16
CLUSTER_WORKERS=4
```

### 开发环境变量

```bash
# .env.development
NODE_ENV=development
APP_NAME=Funding Rate Monitor (Dev)
APP_PORT=3000
DEBUG=true

# 使用测试数据库
POSTGRES_DB=funding_rate_monitor_dev
REDIS_DB=1
CLICKHOUSE_DB=dev

# 较宽松的限制
RATE_LIMIT_MAX_REQUESTS=10000
LOG_LEVEL=debug

# 启用调试功能
MONITORING_PROFILING_ENABLED=true
API_SWAGGER_ENABLED=true
```

### 测试环境变量

```bash
# .env.test
NODE_ENV=test
APP_PORT=3001
DEBUG=true

# 使用内存数据库进行测试
POSTGRES_DB=funding_rate_monitor_test
REDIS_DB=2

# 测试配置
RATE_LIMIT_ENABLED=false
LOG_LEVEL=error
CORS_ENABLED=false
```

## 配置验证

### 配置文件验证脚本

```javascript
// scripts/validate-config.js
const Joi = require('joi');
const yaml = require('js-yaml');
const fs = require('fs');

// 定义配置模式
const configSchema = Joi.object({
  app: Joi.object({
    name: Joi.string().required(),
    version: Joi.string().required(),
    environment: Joi.string().valid('development', 'test', 'production').required(),
    port: Joi.number().integer().min(1).max(65535).required(),
    host: Joi.string().ip().required()
  }).required(),

  database: Joi.object({
    postgresql: Joi.object({
      host: Joi.string().required(),
      port: Joi.number().integer().min(1).max(65535).required(),
      database: Joi.string().required(),
      username: Joi.string().required(),
      password: Joi.string().required(),
      pool: Joi.object({
        min: Joi.number().integer().min(0).required(),
        max: Joi.number().integer().min(1).required()
      }).required()
    }).required(),

    redis: Joi.object({
      host: Joi.string().required(),
      port: Joi.number().integer().min(1).max(65535).required(),
      database: Joi.number().integer().min(0).max(15).required()
    }).required()
  }).required(),

  exchanges: Joi.object().pattern(
    Joi.string(),
    Joi.object({
      enabled: Joi.boolean().required(),
      api: Joi.object({
        base_url: Joi.string().uri().required(),
        timeout: Joi.number().integer().min(1000).required(),
        rate_limit: Joi.object({
          requests_per_minute: Joi.number().integer().min(1).required()
        }).required()
      }).required()
    }).required()
  ).required()
});

function validateConfig(configPath) {
  try {
    const configContent = fs.readFileSync(configPath, 'utf8');
    const config = yaml.load(configContent);

    const { error, value } = configSchema.validate(config);

    if (error) {
      console.error('配置验证失败:');
      console.error(error.details.map(detail => detail.message).join('\n'));
      process.exit(1);
    }

    console.log('配置验证通过');
    return value;
  } catch (err) {
    console.error('读取配置文件失败:', err.message);
    process.exit(1);
  }
}

// 验证主配置文件
validateConfig('./config/app.yml');
validateConfig('./config/database.yml');
validateConfig('./config/exchanges.yml');

console.log('所有配置文件验证通过');
```

### 环境变量验证

```javascript
// scripts/validate-env.js
const requiredEnvVars = [
  'NODE_ENV',
  'POSTGRES_PASSWORD',
  'REDIS_PASSWORD',
  'JWT_SECRET',
  'BINANCE_API_KEY',
  'BINANCE_API_SECRET'
];

const optionalEnvVars = [
  'OKX_API_KEY',
  'OKX_API_SECRET',
  'BYBIT_API_KEY',
  'BYBIT_API_SECRET'
];

function validateEnv() {
  const missingVars = [];

  // 检查必需的环境变量
  requiredEnvVars.forEach(varName => {
    if (!process.env[varName]) {
      missingVars.push(varName);
    }
  });

  if (missingVars.length > 0) {
    console.error('缺少必需的环境变量:');
    missingVars.forEach(varName => {
      console.error(`  - ${varName}`);
    });
    process.exit(1);
  }

  // 检查可选的环境变量
  const missingOptionalVars = optionalEnvVars.filter(varName => !process.env[varName]);

  if (missingOptionalVars.length > 0) {
    console.warn('缺少可选的环境变量:');
    missingOptionalVars.forEach(varName => {
      console.warn(`  - ${varName}`);
    });
  }

  // 验证特定的环境变量格式
  if (process.env.NODE_ENV && !['development', 'test', 'production'].includes(process.env.NODE_ENV)) {
    console.error('NODE_ENV 必须是 development, test 或 production');
    process.exit(1);
  }

  if (process.env.APP_PORT && (process.env.APP_PORT < 1 || process.env.APP_PORT > 65535)) {
    console.error('APP_PORT 必须在 1-65535 范围内');
    process.exit(1);
  }

  console.log('环境变量验证通过');
}

validateEnv();
```

## 配置管理最佳实践

### 1. 分层配置

```javascript
// config/index.js
const merge = require('lodash/merge');
const path = require('path');

class ConfigManager {
  constructor() {
    this.config = {};
    this.loadConfig();
  }

  loadConfig() {
    // 加载默认配置
    const defaultConfig = this.loadFile('config/default.yml');

    // 加载环境特定配置
    const env = process.env.NODE_ENV || 'development';
    const envConfig = this.loadFile(`config/${env}.yml`);

    // 加载本地配置（不提交到版本控制）
    const localConfig = this.loadFile('config/local.yml', false);

    // 合并配置
    this.config = merge({}, defaultConfig, envConfig, localConfig);

    // 替换环境变量
    this.replaceEnvVars(this.config);
  }

  loadFile(filePath, required = true) {
    try {
      const fullPath = path.resolve(filePath);
      const yaml = require('js-yaml');
      const fs = require('fs');
      return yaml.load(fs.readFileSync(fullPath, 'utf8'));
    } catch (err) {
      if (required) {
        throw new Error(`无法加载配置文件: ${filePath} - ${err.message}`);
      }
      return {};
    }
  }

  replaceEnvVars(obj) {
    for (const key in obj) {
      if (typeof obj[key] === 'string' && obj[key].startsWith('${') && obj[key].endsWith('}')) {
        const envVar = obj[key].slice(2, -1);
        obj[key] = process.env[envVar] || obj[key];
      } else if (typeof obj[key] === 'object') {
        this.replaceEnvVars(obj[key]);
      }
    }
  }

  get(key) {
    return key.split('.').reduce((obj, k) => obj && obj[k], this.config);
  }

  set(key, value) {
    const keys = key.split('.');
    const lastKey = keys.pop();
    const target = keys.reduce((obj, k) => obj[k] = obj[k] || {}, this.config);
    target[lastKey] = value;
  }
}

module.exports = new ConfigManager();
```

### 2. 配置热重载

```javascript
// config/hot-reload.js
const chokidar = require('chokidar');
const ConfigManager = require('./index');

class ConfigHotReloader {
  constructor(configManager) {
    this.configManager = configManager;
    this.watchers = [];
    this.listeners = [];
  }

  start() {
    const configFiles = [
      'config/default.yml',
      'config/development.yml',
      'config/production.yml',
      'config/local.yml'
    ];

    const watcher = chokidar.watch(configFiles, {
      ignored: /node_modules/,
      persistent: true
    });

    watcher.on('change', (filePath) => {
      console.log(`配置文件已更改: ${filePath}`);
      this.reloadConfig();
    });

    this.watchers.push(watcher);
  }

  reloadConfig() {
    try {
      const oldConfig = { ...this.configManager.config };
      this.configManager.loadConfig();

      // 通知监听器
      this.listeners.forEach(listener => {
        listener(oldConfig, this.configManager.config);
      });

      console.log('配置已重新加载');
    } catch (err) {
      console.error('重新加载配置失败:', err.message);
    }
  }

  onChange(listener) {
    this.listeners.push(listener);
  }

  stop() {
    this.watchers.forEach(watcher => watcher.close());
    this.watchers = [];
  }
}

module.exports = ConfigHotReloader;
```

### 3. 配置加密

```javascript
// config/encryption.js
const crypto = require('crypto');

class ConfigEncryption {
  constructor(secretKey) {
    this.algorithm = 'aes-256-gcm';
    this.secretKey = crypto.scryptSync(secretKey, 'salt', 32);
  }

  encrypt(text) {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipher(this.algorithm, this.secretKey);
    cipher.setAAD(Buffer.from('config', 'utf8'));

    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const authTag = cipher.getAuthTag();

    return {
      encrypted,
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex')
    };
  }

  decrypt(encryptedData) {
    const decipher = crypto.createDecipher(this.algorithm, this.secretKey);
    decipher.setAAD(Buffer.from('config', 'utf8'));
    decipher.setAuthTag(Buffer.from(encryptedData.authTag, 'hex'));

    let decrypted = decipher.update(encryptedData.encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  }
}

module.exports = ConfigEncryption;
```

## 故障排除

### 常见配置问题

1. **数据库连接失败**
   - 检查数据库服务是否运行
   - 验证连接参数（主机、端口、用户名、密码）
   - 确认网络连接和防火墙设置

2. **API密钥配置错误**
   - 验证API密钥格式和权限
   - 检查API密钥是否过期
   - 确认IP白名单设置

3. **环境变量未设置**
   - 检查.env文件是否存在
   - 验证环境变量名称拼写
   - 确认环境变量加载顺序

### 配置调试

```javascript
// scripts/debug-config.js
const config = require('../config');

console.log('当前配置:');
console.log(JSON.stringify(config.config, null, 2));

console.log('\n环境变量:');
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('APP_PORT:', process.env.APP_PORT);
console.log('LOG_LEVEL:', process.env.LOG_LEVEL);

console.log('\n数据库连接测试:');
const { Pool } = require('pg');
const pool = new Pool(config.get('database.postgresql'));

pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('数据库连接失败:', err.message);
  } else {
    console.log('数据库连接成功:', res.rows[0]);
  }
  pool.end();
});
```