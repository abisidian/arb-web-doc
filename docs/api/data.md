# 实时数据接口

实时数据接口提供资金费率、市场数据、套利机会等核心实时数据的查询功能，专注于即时数据获取和分析。

## 获取实时资金费率数据

获取当前实时的资金费率数据，数据更新延迟低于100ms。

### 请求

```http
GET /funding-rates
```

### 查询参数

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| exchanges | array | 否 | 交易所代码列表，默认获取所有交易所 |
| symbols | array | 否 | 交易对列表，默认获取所有交易对 |
| fields | array | 否 | 返回字段，默认返回所有字段 |
| limit | integer | 否 | 返回数量限制，默认100，最大1000 |
| sort_by | string | 否 | 排序字段：`funding_rate`, `exchange`, `symbol` |
| sort_order | string | 否 | 排序方向：`asc`, `desc`，默认`desc` |

### 响应示例

```json
{
  "success": true,
  "data": {
    "funding_rates": [
      {
        "exchange": "binance",
        "symbol": "BTCUSDT",
        "funding_rate": 0.015,
        "funding_rate_pct": "1.50%",
        "predicted_rate": 0.012,
        "predicted_rate_pct": "1.20%",
        "next_funding_time": "2024-01-15T16:00:00.000Z",
        "countdown_seconds": 19800,
        "last_updated": "2024-01-15T10:30:00.000Z",
        "market_data": {
          "mark_price": 42000.50,
          "index_price": 41995.25,
          "price_difference": 5.25,
          "funding_rate_impact": 0.0125
        },
        "volume_info": {
          "24h_volume": 250000000,
          "open_interest": 120000,
          "funding_rate_24h_avg": 0.012
        },
        "change_indicators": {
          "rate_change_5m": 0.002,
          "rate_change_1h": 0.003,
          "trend_direction": "upward",
          "volatility_score": 0.65
        }
      }
    ],
    "summary": {
      "total_records": 150,
      "exchanges_count": 3,
      "symbols_count": 50,
      "avg_funding_rate": 0.011,
      "update_timestamp": "2024-01-15T10:30:00.000Z",
      "data_latency_ms": 45
    }
  }
}
```

## 获取实时套利机会

获取当前实时可用的套利机会，数据每秒更新。

### 请求

```http
GET /arbitrage-opportunities
```

### 查询参数

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| min_profit_rate | number | 否 | 最小收益率，默认0.005 (0.5%) |
| max_risk_score | integer | 否 | 最大风险评分，默认70 |
| exchanges | array | 否 | 指定交易所列表 |
| symbols | array | 否 | 指定交易对列表 |
| real_time_only | boolean | 否 | 仅返回实时数据，默认true |
| sort_by | string | 否 | 排序字段：`profit_rate`, `risk_score`, `liquidity`, `urgency` |
| sort_order | string | 否 | 排序方向：`asc`, `desc`，默认`desc` |
| limit | integer | 否 | 返回数量限制，默认50 |

### 响应示例

```json
{
  "success": true,
  "data": {
    "opportunities": [
      {
        "id": "arb_123456789",
        "exchange_high": {
          "name": "binance",
          "funding_rate": 0.015,
          "settlement_time": "2024-01-15T16:00:00.000Z"
        },
        "exchange_low": {
          "name": "okx",
          "funding_rate": -0.010,
          "settlement_time": "2024-01-15T16:00:00.000Z"
        },
        "symbol": "BTCUSDT",
        "rate_difference": 0.025,
        "estimated_profit_rate": 0.018,
        "urgency_score": 85,
        "execution_window": "narrow",
        "trading_costs": {
          "total_cost_rate": 0.007,
          "fees_breakdown": {
            "trading_fees": 0.004,
            "slippage": 0.002,
            "transfer_fees": 0.001
          }
        },
        "risk_assessment": {
          "overall_score": 45,
          "risk_level": "medium",
          "factors": {
            "volatility_risk": 35,
            "liquidity_risk": 25,
            "execution_risk": 40,
            "correlation_risk": 30
          }
        },
        "liquidity_info": {
          "min_liquidity": 2500000,
          "avg_liquidity": 5000000,
          "liquidity_score": 85
        },
        "execution_details": {
          "recommended_position_size": 100000,
          "max_position_size": 500000,
          "time_sensitivity": "high",
          "countdown_seconds": 19800,
          "estimated_execution_time": "30s"
        },
        "real_time_indicators": {
          "trend_strength": "strong",
          "momentum_score": 78,
          "market_pressure": "high"
        },
        "created_at": "2024-01-15T10:30:00.000Z",
        "expires_at": "2024-01-15T16:00:00.000Z",
        "last_updated": "2024-01-15T10:30:45.000Z"
      }
    ],
    "summary": {
      "total_opportunities": 15,
      "high_opportunities": 3,
      "medium_opportunities": 8,
      "low_opportunities": 4,
      "avg_profit_rate": 0.012,
      "avg_risk_score": 52,
      "update_timestamp": "2024-01-15T10:30:00.000Z",
      "data_latency_ms": 35
    }
  }
}
```

## 获取实时市场概览

获取当前市场的实时概览信息，专注于即时数据展示。

### 请求

```http
GET /market-overview
```

### 查询参数

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| exchanges | array | 否 | 指定交易所列表，默认所有活跃交易所 |
| symbols | array | 否 | 指定交易对列表，默认主要币种 |
| include_predictions | boolean | 否 | 是否包含短期预测，默认false |

### 响应示例

```json
{
  "success": true,
  "data": {
    "timestamp": "2024-01-15T10:30:00.000Z",
    "data_latency_ms": 28,
    "market_summary": {
      "total_exchanges": 15,
      "active_exchanges": 14,
      "total_symbols": 120,
      "active_symbols": 118,
      "global_avg_rate": 0.011,
      "high_opportunity_count": 8
    },
    "top_opportunities": [
      {
        "exchange_pair": ["binance", "okx"],
        "symbol": "BTCUSDT",
        "profit_rate": 0.018,
        "urgency": "high",
        "countdown_seconds": 19800
      }
    ],
    "exchange_overview": [
      {
        "exchange": "binance",
        "avg_funding_rate": 0.012,
        "status": "active",
        "latency_ms": 35,
        "data_quality": 99.9
      },
      {
        "exchange": "okx",
        "avg_funding_rate": 0.010,
        "status": "active",
        "latency_ms": 42,
        "data_quality": 99.8
      }
    ],
    "market_sentiment": {
      "overall_direction": "bullish",
      "volatility_level": "moderate",
      "liquidity_status": "healthy"
    }
  }
}
```

## 获取实时交易所状态

获取所有交易所的实时连接状态和数据质量信息。

### 请求

```http
GET /exchange-status
```

### 响应示例

```json
{
  "success": true,
  "data": {
    "timestamp": "2024-01-15T10:30:00.000Z",
    "exchanges": [
      {
        "exchange": "binance",
        "status": "active",
        "connectivity": {
          "api_status": "online",
          "websocket_status": "online",
          "response_time_ms": 45,
          "success_rate_24h": 99.98
        },
        "data_quality": {
          "last_update": "2024-01-15T10:30:00.000Z",
          "update_frequency_ms": 5000,
          "data_points_24h": 17280,
          "error_rate_24h": 0.02
        },
        "performance": {
          "latency_p50": 35,
          "latency_p95": 85,
          "latency_p99": 150
        }
      }
    ],
    "summary": {
      "total_exchanges": 15,
      "active_exchanges": 14,
      "avg_latency_ms": 48,
      "overall_health_score": 95.2
    }
  }
}
```

## 实时批量查询

批量查询多个实时数据源的信息。

### 请求

```http
POST /data/batch-query
```

### 请求体

```json
{
  "queries": [
    {
      "type": "funding_rates",
      "params": {
        "exchanges": ["binance", "okx"],
        "symbols": ["BTCUSDT", "ETHUSDT"],
        "real_time_only": true
      }
    },
    {
      "type": "arbitrage_opportunities",
      "params": {
        "min_profit_rate": 0.01,
        "limit": 10,
        "sort_by": "urgency"
      }
    },
    {
      "type": "market_overview",
      "params": {
        "include_predictions": false
      }
    }
  ]
}
```

### 响应示例

```json
{
  "success": true,
  "data": {
    "results": [
      {
        "query_id": "q1",
        "type": "funding_rates",
        "success": true,
        "data": {
          "funding_rates": [...]
        },
        "data_timestamp": "2024-01-15T10:30:00.000Z",
        "latency_ms": 25
      },
      {
        "query_id": "q2",
        "type": "arbitrage_opportunities",
        "success": true,
        "data": {
          "opportunities": [...]
        },
        "data_timestamp": "2024-01-15T10:30:01.000Z",
        "latency_ms": 35
      },
      {
        "query_id": "q3",
        "type": "market_overview",
        "success": true,
        "data": {
          "market_summary": [...]
        },
        "data_timestamp": "2024-01-15T10:30:00.500Z",
        "latency_ms": 18
      }
    ],
    "execution_summary": {
      "total_queries": 3,
      "successful_queries": 3,
      "failed_queries": 0,
      "execution_time_ms": 85,
      "max_data_age_ms": 1500
    }
  }
}
```

## 错误代码

### 数据相关错误

| 代码 | 说明 |
|------|------|
| DATA_NOT_FOUND | 数据不存在 |
| INVALID_TIME_RANGE | 无效的时间范围 |
| EXCEEDS_DATA_LIMIT | 超出数据获取限制 |
| INVALID_GRANULARITY | 无效的数据粒度 |
| DATA_PROCESSING_ERROR | 数据处理错误 |
| PREDICTION_UNAVAILABLE | 预测服务不可用 |
| INSUFFICIENT_DATA | 数据量不足 |

## SDK 使用示例

### Python SDK

```python
from funding_rate_monitor import DataClient

# 初始化客户端
client = DataClient(api_key="your_api_key")

# 获取实时费率
rates = client.get_funding_rates(
    exchanges=["binance", "okx"],
    symbols=["BTCUSDT", "ETHUSDT"]
)

# 获取历史数据
history = client.get_funding_rate_history(
    exchange="binance",
    symbol="BTCUSDT",
    start_time="2024-01-01T00:00:00Z",
    end_time="2024-01-15T00:00:00Z",
    granularity="1h"
)

# 获取套利机会
opportunities = client.get_arbitrage_opportunities(
    min_profit_rate=0.01,
    max_risk_score=50
)

# 获取费率预测
predictions = client.get_funding_rate_predictions(
    exchange="binance",
    symbol="BTCUSDT",
    horizon="8h"
)

# 批量查询
batch_results = client.batch_query([
    {"type": "funding_rates", "params": {"exchanges": ["binance"]}},
    {"type": "arbitrage_opportunities", "params": {"limit": 10}}
])
```

### JavaScript SDK

```javascript
const { DataClient } = require('funding-rate-monitor-sdk');

// 初始化客户端
const client = new DataClient({ apiKey: 'your_api_key' });

// 获取实时费率
const rates = await client.getFundingRates({
  exchanges: ['binance', 'okx'],
  symbols: ['BTCUSDT', 'ETHUSDT']
});

// 获取历史数据
const history = await client.getFundingRateHistory({
  exchange: 'binance',
  symbol: 'BTCUSDT',
  startTime: '2024-01-01T00:00:00Z',
  endTime: '2024-01-15T00:00:00Z',
  granularity: '1h'
});

// 获取套利机会
const opportunities = await client.getArbitrageOpportunities({
  minProfitRate: 0.01,
  maxRiskScore: 50
});

// 获取费率预测
const predictions = await client.getFundingRatePredictions({
  exchange: 'binance',
  symbol: 'BTCUSDT',
  horizon: '8h'
});

// 批量查询
const batchResults = await client.batchQuery([
  { type: 'funding_rates', params: { exchanges: ['binance'] } },
  { type: 'arbitrage_opportunities', params: { limit: 10 } }
]);
```

## 最佳实践

### 数据查询优化

1. **合理使用参数**
   - 指定需要的字段减少数据传输
   - 使用适当的时间范围
   - 设置合理的limit参数

2. **缓存策略**
   - 对历史数据进行缓存
   - 实时数据设置短缓存时间
   - 使用ETag进行条件请求

3. **批量操作**
   - 使用批量查询减少请求次数
   - 合并相关的数据请求
   - 避免频繁的小请求

### 数据使用建议

1. **数据验证**
   - 验证数据完整性和准确性
   - 检查时间戳的连续性
   - 处理异常值和缺失值

2. **性能考虑**
   - 大数据量查询使用分页
   - 异步处理长时间查询
   - 实现数据预加载机制

3. **错误处理**
   - 实现重试机制
   - 处理部分失败的情况
   - 记录详细的错误日志