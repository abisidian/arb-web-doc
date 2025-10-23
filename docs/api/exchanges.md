# 交易所接口

交易所接口提供各交易所的实时数据、状态信息和配置管理功能。

## 获取交易所列表

获取所有支持的交易所信息。

### 请求

```http
GET /exchanges
```

### 查询参数

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| status | string | 否 | 交易所状态：`active`, `inactive`, `maintenance` |
| region | string | 否 | 地区筛选：`global`, `asia`, `europe`, `americas` |
| features | array | 否 | 功能特性筛选：`funding_rate`, `spot`, `futures` |

### 响应示例

```json
{
  "success": true,
  "data": {
    "exchanges": [
      {
        "code": "binance",
        "name": "Binance",
        "status": "active",
        "region": "global",
        "logo_url": "https://cdn.example.com/logos/binance.png",
        "features": {
          "funding_rate": true,
          "spot": true,
          "futures": true,
          "options": false
        },
        "funding_rate_info": {
          "settlement_interval": 8,
          "settlement_times": ["00:00", "08:00", "16:00"],
          "timezone": "UTC",
          "rate_precision": 4
        },
        "api_info": {
          "rate_limits": {
            "requests_per_minute": 1200,
            "requests_per_hour": 100000
          },
          "supported_symbols": ["BTCUSDT", "ETHUSDT", "SOLUSDT"],
          "data_quality": {
            "accuracy": 99.9,
            "latency_ms": 50,
            "uptime_percentage": 99.95
          }
        },
        "created_at": "2023-01-01T00:00:00.000Z",
        "updated_at": "2024-01-15T10:30:00.000Z"
      }
    ],
    "total_count": 1
  }
}
```

## 获取交易所详情

获取指定交易所的详细信息。

### 请求

```http
GET /exchanges/{exchange_code}
```

### 路径参数

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| exchange_code | string | 是 | 交易所代码 |

### 响应示例

```json
{
  "success": true,
  "data": {
    "code": "binance",
    "name": "Binance",
    "status": "active",
    "description": "全球领先的加密货币交易所",
    "website": "https://www.binance.com",
    "support_url": "https://support.binance.com",
    "api_documentation": "https://binance-docs.github.io/apidocs",
    "trading_rules": {
      "minimum_order_size": {
        "BTCUSDT": 0.001,
        "ETHUSDT": 0.01
      },
      "price_precision": {
        "BTCUSDT": 2,
        "ETHUSDT": 2
      },
      "fee_structure": {
        "maker_fee": 0.0002,
        "taker_fee": 0.0004,
        "funding_fee_interval": 8
      }
    },
    "connectivity": {
      "rest_api": {
        "base_url": "https://fapi.binance.com",
        "timeout_ms": 5000,
        "retry_attempts": 3
      },
      "websocket": {
        "url": "wss://fstream.binance.com/ws",
        "max_connections": 5,
        "reconnect_interval": 1000
      }
    },
    "statistics": {
      "24h_volume": 1500000000,
      "active_users": 28000000,
      "listed_tokens": 350,
      "trading_pairs": 1200
    }
  }
}
```

## 获取交易所状态

获取交易所的实时状态信息。

### 请求

```http
GET /exchanges/{exchange_code}/status
```

### 响应示例

```json
{
  "success": true,
  "data": {
    "exchange": "binance",
    "status": "active",
    "connectivity": {
      "api_status": "online",
      "websocket_status": "online",
      "last_check": "2024-01-15T10:30:00.000Z",
      "response_time_ms": 45,
      "success_rate_24h": 99.98
    },
    "data_quality": {
      "last_update": "2024-01-15T10:30:00.000Z",
      "update_frequency_ms": 5000,
      "data_points_24h": 17280,
      "error_rate_24h": 0.02
    },
    "maintenance": {
      "scheduled_maintenance": false,
      "maintenance_windows": [],
      "degraded_performance": false
    },
    "limitations": {
      "rate_limits": {
        "current_rpm": 45,
        "limit_rpm": 1200,
        "current_rph": 1200,
        "limit_rph": 100000
      },
      "data_retention": {
        "real_time_data": "7 days",
        "historical_data": "2 years"
      }
    }
  }
}
```

## 获取交易所支持的交易对

获取指定交易所支持的所有交易对。

### 请求

```http
GET /exchanges/{exchange_code}/symbols
```

### 查询参数

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| type | string | 否 | 交易类型：`spot`, `futures`, `swap` |
| status | string | 否 | 交易对状态：`active`, `inactive` |
| quote_asset | string | 否 | 计价币种筛选：`USDT`, `BUSD` |

### 响应示例

```json
{
  "success": true,
  "data": {
    "symbols": [
      {
        "symbol": "BTCUSDT",
        "base_asset": "BTC",
        "quote_asset": "USDT",
        "status": "active",
        "contract_type": "perpetual",
        "funding_rate_info": {
          "current_rate": 0.015,
          "next_funding_time": "2024-01-15T16:00:00.000Z",
          "settlement_interval": 8,
          "rate_precision": 4
        },
        "trading_info": {
          "price_precision": 2,
          "quantity_precision": 3,
          "min_quantity": 0.001,
          "max_quantity": 1000,
          "min_notional": 10,
          "tick_size": 0.01
        },
        "statistics": {
          "24h_volume": 250000000,
          "24h_trades": 150000,
          "24h_price_change": 2.5,
          "open_interest": 120000,
          "funding_rate_24h_avg": 0.012
        }
      }
    ],
    "total_count": 150,
    "page": 1,
    "limit": 100
  }
}
```

## 更新交易所配置

更新交易所的配置信息（需要管理员权限）。

### 请求

```http
PUT /exchanges/{exchange_code}/config
```

### 请求体

```json
{
  "api_settings": {
    "base_url": "https://new-api.example.com",
    "timeout_ms": 3000,
    "retry_attempts": 5,
    "api_key": "new_api_key",
    "api_secret": "new_api_secret"
  },
  "monitoring_settings": {
    "enabled": true,
    "update_interval_ms": 3000,
    "data_retention_days": 365,
    "quality_threshold": 99.5
  },
  "alert_settings": {
    "error_threshold": 5,
    "latency_threshold_ms": 1000,
    "notification_channels": ["email", "webhook"]
  }
}
```

### 响应示例

```json
{
  "success": true,
  "data": {
    "exchange_code": "binance",
    "config_updated": true,
    "applied_at": "2024-01-15T10:30:00.000Z",
    "changes": [
      {
        "field": "timeout_ms",
        "old_value": 5000,
        "new_value": 3000
      }
    ]
  }
}
```

## 测试交易所连接

测试与指定交易所的连接状态。

### 请求

```http
POST /exchanges/{exchange_code}/test-connection
```

### 请求体

```json
{
  "test_types": [
    "api_connectivity",
    "authentication",
    "data_retrieval",
    "websocket_connection"
  ],
  "test_symbol": "BTCUSDT"
}
```

### 响应示例

```json
{
  "success": true,
  "data": {
    "exchange": "binance",
    "test_results": {
      "api_connectivity": {
        "status": "passed",
        "response_time_ms": 45,
        "details": "API连接正常"
      },
      "authentication": {
        "status": "passed",
        "response_time_ms": 52,
        "details": "API认证成功"
      },
      "data_retrieval": {
        "status": "passed",
        "response_time_ms": 78,
        "details": "成功获取资金费率数据",
        "sample_data": {
          "symbol": "BTCUSDT",
          "funding_rate": 0.015,
          "timestamp": "2024-01-15T10:30:00.000Z"
        }
      },
      "websocket_connection": {
        "status": "passed",
        "connection_time_ms": 120,
        "details": "WebSocket连接建立成功"
      }
    },
    "overall_status": "passed",
    "total_test_time_ms": 295,
    "tested_at": "2024-01-15T10:30:00.000Z"
  }
}
```

## 获取交易所历史数据

获取指定交易所的历史数据统计。

### 请求

```http
GET /exchanges/{exchange_code}/history
```

### 查询参数

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| start_date | string | 是 | 开始日期 (YYYY-MM-DD) |
| end_date | string | 是 | 结束日期 (YYYY-MM-DD) |
| symbols | array | 否 | 指定交易对 |
| metrics | array | 否 | 统计指标：`funding_rate`, `volume`, `volatility` |
| granularity | string | 否 | 数据粒度：`1h`, `1d`, `1w` |

### 响应示例

```json
{
  "success": true,
  "data": {
    "exchange": "binance",
    "period": {
      "start_date": "2024-01-01",
      "end_date": "2024-01-15"
    },
    "statistics": {
      "funding_rates": {
        "avg_rate": 0.012,
        "min_rate": -0.008,
        "max_rate": 0.025,
        "volatility": 0.003,
        "rate_distribution": {
          "negative_rate_percentage": 15.2,
          "zero_rate_percentage": 8.5,
          "positive_rate_percentage": 76.3
        }
      },
      "volume": {
        "total_volume": 15000000000,
        "avg_daily_volume": 1000000000,
        "volume_trend": "increasing"
      },
      "reliability": {
        "data_completeness": 99.8,
        "api_uptime": 99.95,
        "data_latency_avg_ms": 48
      }
    },
    "daily_data": [
      {
        "date": "2024-01-15",
        "avg_funding_rate": 0.015,
        "total_volume": 1200000000,
        "data_points": 288,
        "error_count": 2
      }
    ]
  }
}
```

## 错误代码

### 交易所相关错误

| 代码 | 说明 |
|------|------|
| EXCHANGE_NOT_FOUND | 交易所不存在 |
| EXCHANGE_UNAVAILABLE | 交易所不可用 |
| EXCHANGE_IN_MAINTENANCE | 交易所维护中 |
| SYMBOL_NOT_SUPPORTED | 交易对不支持 |
| INVALID_EXCHANGE_CONFIG | 无效的交易所配置 |
| CONNECTION_FAILED | 连接失败 |
| AUTHENTICATION_FAILED | 认证失败 |
| RATE_LIMIT_EXCEEDED | 请求频率超限 |

### 错误响应示例

```json
{
  "success": false,
  "error": {
    "code": "EXCHANGE_UNAVAILABLE",
    "message": "交易所当前不可用",
    "details": "Binance API返回503错误",
    "retry_after": 300
  },
  "timestamp": "2024-01-15T10:30:00.000Z",
  "request_id": "req_123456789"
}
```

## SDK 使用示例

### Python SDK

```python
from funding_rate_monitor import ExchangeClient

# 初始化客户端
client = ExchangeClient(api_key="your_api_key")

# 获取交易所列表
exchanges = client.get_exchanges(status="active")

# 获取交易所详情
binance_info = client.get_exchange_details("binance")

# 获取支持的交易对
symbols = client.get_exchange_symbols("binance", type="futures")

# 测试连接
test_result = client.test_exchange_connection("binance")

# 获取历史数据
history = client.get_exchange_history(
    "binance",
    start_date="2024-01-01",
    end_date="2024-01-15",
    symbols=["BTCUSDT", "ETHUSDT"]
)
```

### JavaScript SDK

```javascript
const { ExchangeClient } = require('funding-rate-monitor-sdk');

// 初始化客户端
const client = new ExchangeClient({ apiKey: 'your_api_key' });

// 获取交易所列表
const exchanges = await client.getExchanges({ status: 'active' });

// 获取交易所详情
const binanceInfo = await client.getExchangeDetails('binance');

// 获取支持的交易对
const symbols = await client.getExchangeSymbols('binance', { type: 'futures' });

// 测试连接
const testResult = await client.testExchangeConnection('binance');

// 获取历史数据
const history = await client.getExchangeHistory('binance', {
  startDate: '2024-01-01',
  endDate: '2024-01-15',
  symbols: ['BTCUSDT', 'ETHUSDT']
});
```

## 最佳实践

### 连接管理

1. **连接池管理**
   - 复用HTTP连接
   - 设置合理的超时时间
   - 实现连接重试机制

2. **错误处理**
   - 区分临时性和永久性错误
   - 实现指数退避重试
   - 记录详细的错误日志

3. **性能优化**
   - 使用异步请求
   - 实现请求缓存
   - 批量获取数据

### 监控建议

1. **健康检查**
   - 定期测试交易所连接
   - 监控API响应时间
   - 跟踪数据质量指标

2. **告警设置**
   - 设置连接失败告警
   - 监控数据更新延迟
   - 异常数据模式检测

3. **容量规划**
   - 监控API使用量
   - 预估峰值负载
   - 准备备用数据源