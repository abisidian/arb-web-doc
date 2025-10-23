# API 接口文档

资金费率监控平台提供完整的RESTful API和WebSocket接口，支持实时数据获取、历史数据查询、预警管理和系统监控等功能。

## API 基础信息

### 基础URL

- **生产环境**: `https://api.funding-rate-monitor.com/v1`
- **测试环境**: `https://test-api.funding-rate-monitor.com/v1`
- **本地环境**: `http://localhost:8080/v1`

### 认证方式

API使用API Key进行身份验证：

```http
Authorization: Bearer YOUR_API_KEY
```

获取API Key：
1. 登录控制台
2. 进入"API管理"页面
3. 创建新的API Key
4. 设置权限和有效期

### 请求格式

- **Content-Type**: `application/json`
- **字符编码**: UTF-8
- **时间格式**: ISO 8601 (YYYY-MM-DDTHH:mm:ss.sssZ)

### 响应格式

所有API响应都遵循统一的格式：

```json
{
  "success": true,
  "data": {},
  "message": "操作成功",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "request_id": "req_123456789"
}
```

错误响应格式：

```json
{
  "success": false,
  "error": {
    "code": "INVALID_PARAMETER",
    "message": "参数错误",
    "details": "symbol参数是必需的"
  },
  "timestamp": "2024-01-15T10:30:00.000Z",
  "request_id": "req_123456789"
}
```

## 速率限制

### 限制规则

| 计划类型 | 每分钟请求 | 每小时请求 | 每日请求 |
|----------|------------|------------|----------|
| 免费 | 60 | 1000 | 10000 |
| 基础版 | 300 | 5000 | 50000 |
| 专业版 | 1000 | 20000 | 200000 |
| 企业版 | 无限制 | 无限制 | 无限制 |

### 限制头部

API返回速率限制信息：

```http
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1642248600
```

### 处理限制

当超过速率限制时：

```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "请求频率超限，请稍后重试",
    "retry_after": 60
  }
}
```

## 错误代码

### 通用错误代码

| 代码 | HTTP状态码 | 说明 |
|------|------------|------|
| SUCCESS | 200 | 请求成功 |
| INVALID_REQUEST | 400 | 请求参数错误 |
| UNAUTHORIZED | 401 | 未授权访问 |
| FORBIDDEN | 403 | 权限不足 |
| NOT_FOUND | 404 | 资源不存在 |
| RATE_LIMIT_EXCEEDED | 429 | 请求频率超限 |
| INTERNAL_ERROR | 500 | 服务器内部错误 |
| SERVICE_UNAVAILABLE | 503 | 服务暂不可用 |

### 业务错误代码

| 代码 | 说明 |
|------|------|
| INVALID_SYMBOL | 无效的交易对 |
| EXCHANGE_UNAVAILABLE | 交易所不可用 |
| DATA_NOT_FOUND | 数据不存在 |
| INVALID_TIME_RANGE | 无效的时间范围 |
| INSUFFICIENT_PERMISSIONS | 权限不足 |

## SDK 和工具

### 官方SDK

```python
# Python SDK
pip install funding-rate-monitor

from funding_rate_monitor import FundingRateClient

client = FundingRateClient(api_key="your_api_key")
rates = client.get_funding_rates(exchanges=["binance", "okx"])
```

```javascript
// JavaScript/Node.js SDK
npm install funding-rate-monitor-sdk

const { FundingRateClient } = require('funding-rate-monitor-sdk');

const client = new FundingRateClient({ apiKey: 'your_api_key' });
const rates = await client.getFundingRates({ exchanges: ['binance', 'okx'] });
```

```go
// Go SDK
go get github.com/funding-rate-monitor/go-sdk

import "github.com/funding-rate-monitor/go-sdk"

client := frmonitor.NewClient("your_api_key")
rates, err := client.GetFundingRates(&frmonitor.FundingRateRequest{
    Exchanges: []string{"binance", "okx"},
})
```

### Postman Collection

我们提供完整的Postman集合，包含所有API接口的示例：

```json
{
  "info": {
    "name": "Funding Rate Monitor API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    {
      "key": "baseUrl",
      "value": "https://api.funding-rate-monitor.com/v1"
    },
    {
      "key": "apiKey",
      "value": "your_api_key"
    }
  ]
}
```

## WebSocket 接口

### 连接信息

- **WebSocket URL**: `wss://ws.funding-rate-monitor.com/v1`
- **认证**: 连接时提供API Key

### 连接示例

```javascript
const ws = new WebSocket('wss://ws.funding-rate-monitor.com/v1');

// 认证
ws.onopen = function() {
    ws.send(JSON.stringify({
        action: 'auth',
        apiKey: 'your_api_key'
    }));
};

// 订阅数据
ws.send(JSON.stringify({
    action: 'subscribe',
    channel: 'funding_rates',
    params: {
        exchanges: ['binance', 'okx'],
        symbols: ['BTCUSDT', 'ETHUSDT']
    }
}));
```

### 数据格式

```json
{
  "channel": "funding_rates",
  "data": {
    "exchange": "binance",
    "symbol": "BTCUSDT",
    "funding_rate": 0.015,
    "timestamp": "2024-01-15T10:30:00.000Z"
  }
}
```

## 数据字典

### 交易所代码

| 代码 | 名称 | 状态 |
|------|------|------|
| binance | Binance | ✅ 可用 |
| okx | OKX | ✅ 可用 |
| bybit | Bybit | ✅ 可用 |
| huobi | Huobi | ✅ 可用 |
| ftx | FTX | ❌ 已下线 |

### 交易对格式

- **格式**: `{BASE}{QUOTE}`
- **示例**: `BTCUSDT`, `ETHUSDT`, `SOLUSDT`
- **支持币种**: BTC, ETH, SOL, DOT, AVAX, MATIC, LINK, UNI 等

### 字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| exchange | string | 交易所代码 |
| symbol | string | 交易对代码 |
| funding_rate | number | 资金费率（小数形式） |
| funding_rate_pct | number | 资金费率（百分比形式） |
| timestamp | string | 时间戳（ISO 8601格式） |
| next_funding_time | string | 下次结算时间 |

## 接口列表

### 实时数据接口

- `GET /funding-rates` - 获取实时资金费率数据
- `GET /arbitrage-opportunities` - 获取实时套利机会
- `GET /market-overview` - 获取市场概览
- `GET /exchange-status` - 获取交易所状态

### 实时分析接口

- `GET /analysis/real-time-correlation` - 获取实时相关性分析
- `GET /analysis/instant-risk-assessment` - 获取即时风险评估
- `GET /analysis/live-opportunity-score` - 获取实时机会评分

### 预警接口

- `GET /alerts` - 获取预警列表
- `POST /alerts` - 创建预警规则
- `PUT /alerts/{id}` - 更新预警规则
- `DELETE /alerts/{id}` - 删除预警规则

### 系统接口

- `GET /system/status` - 获取系统状态
- `GET /system/exchanges` - 获取交易所状态
- `GET /system/limits` - 获取使用限制
- `GET /system/health` - 健康检查

## 最佳实践

### 请求优化

1. **批量请求**
   - 使用数组参数一次性获取多个数据
   - 避免频繁的小请求

2. **缓存策略**
   - 合理使用本地缓存
   - 设置适当的缓存过期时间

3. **错误处理**
   - 实现重试机制
   - 处理网络超时和服务器错误

### 性能优化

1. **分页查询**
   - 使用limit和offset参数分页获取数据
   - 避免一次获取大量数据

2. **字段选择**
   - 使用fields参数只需要的字段
   - 减少网络传输量

3. **压缩传输**
   - 启用gzip压缩
   - 减少带宽使用

### 安全建议

1. **API Key管理**
   - 定期轮换API Key
   - 不要在代码中硬编码API Key
   - 使用环境变量存储敏感信息

2. **网络安全**
   - 使用HTTPS协议
   - 验证SSL证书
   - 实现请求签名

3. **访问控制**
   - 设置IP白名单
   - 限制API Key权限
   - 监控异常访问

## 更新日志

### v1.2.0 (2024-01-15)
- 新增批量数据接口
- 优化WebSocket性能
- 修复已知问题

### v1.1.0 (2024-01-01)
- 新增预测分析接口
- 支持更多交易所
- 改进错误处理

### v1.0.0 (2023-12-01)
- 初始版本发布
- 基础数据接口
- WebSocket实时推送