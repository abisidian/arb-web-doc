# WebSocket 接口

WebSocket接口提供实时数据推送功能，支持资金费率更新、套利机会通知、预警提醒等实时信息的推送。

## 连接信息

### WebSocket URL

- **生产环境**: `wss://ws.funding-rate-monitor.com/v1`
- **测试环境**: `wss://test-ws.funding-rate-monitor.com/v1`
- **本地环境**: `ws://localhost:8080/v1`

### 连接参数

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| api_key | string | 是 | API密钥 |
| client_id | string | 否 | 客户端标识符，用于会话管理 |
| heartbeat_interval | integer | 否 | 心跳间隔（秒），默认30 |

## 认证流程

### 建立连接

```javascript
const ws = new WebSocket('wss://ws.funding-rate-monitor.com/v1?api_key=your_api_key');

ws.onopen = function(event) {
    console.log('WebSocket连接已建立');
};
```

### 发送认证消息

```json
{
  "action": "auth",
  "data": {
    "api_key": "your_api_key",
    "client_id": "client_12345",
    "timestamp": "2024-01-15T10:30:00.000Z",
    "signature": "generated_signature"
  }
}
```

### 认证响应

成功认证响应：
```json
{
  "action": "auth_response",
  "success": true,
  "data": {
    "session_id": "session_abc123",
    "expires_at": "2024-01-15T18:30:00.000Z",
    "permissions": [
      "funding_rates:read",
      "arbitrage_opportunities:read",
      "alerts:read"
    ]
  }
}
```

认证失败响应：
```json
{
  "action": "auth_response",
  "success": false,
  "error": {
    "code": "INVALID_API_KEY",
    "message": "API密钥无效"
  }
}
```

## 订阅频道

### 订阅资金费率数据

```json
{
  "action": "subscribe",
  "data": {
    "channel": "funding_rates",
    "params": {
      "exchanges": ["binance", "okx", "bybit"],
      "symbols": ["BTCUSDT", "ETHUSDT", "SOLUSDT"],
      "fields": ["funding_rate", "mark_price", "next_funding_time"]
    }
  }
}
```

### 订阅套利机会

```json
{
  "action": "subscribe",
  "data": {
    "channel": "arbitrage_opportunities",
    "params": {
      "min_profit_rate": 0.01,
      "max_risk_score": 50,
      "exchanges": ["binance", "okx"]
    }
  }
}
```

### 订阅预警通知

```json
{
  "action": "subscribe",
  "data": {
    "channel": "alerts",
    "params": {
      "alert_types": ["arbitrage_opportunity", "market_anomaly", "system_alert"],
      "priority": ["high", "critical"]
    }
  }
}
```

### 订阅市场统计

```json
{
  "action": "subscribe",
  "data": {
    "channel": "market_statistics",
    "params": {
      "update_interval": 60,
      "metrics": ["avg_funding_rate", "volatility", "volume"]
    }
  }
}
```

## 数据推送格式

### 资金费率更新

```json
{
  "channel": "funding_rates",
  "action": "update",
  "data": {
    "exchange": "binance",
    "symbol": "BTCUSDT",
    "funding_rate": 0.015,
    "funding_rate_pct": "1.50%",
    "mark_price": 42000.50,
    "index_price": 41995.25,
    "next_funding_time": "2024-01-15T16:00:00.000Z",
    "countdown_seconds": 19800,
    "volume_24h": 2500000000,
    "open_interest": 120000,
    "timestamp": "2024-01-15T10:30:00.000Z",
    "change": {
      "rate_change": 0.002,
      "rate_change_pct": "15.38%",
      "price_change": 150.25,
      "price_change_pct": "0.36%"
    }
  }
}
```

### 套利机会通知

```json
{
  "channel": "arbitrage_opportunities",
  "action": "new_opportunity",
  "data": {
    "opportunity_id": "arb_123456789",
    "exchange_high": {
      "name": "binance",
      "funding_rate": 0.015
    },
    "exchange_low": {
      "name": "okx",
      "funding_rate": -0.010
    },
    "symbol": "BTCUSDT",
    "rate_difference": 0.025,
    "estimated_profit_rate": 0.018,
    "risk_score": 45,
    "liquidity": 2500000,
    "time_to_expiration": 19800,
    "created_at": "2024-01-15T10:30:00.000Z",
    "expires_at": "2024-01-15T16:00:00.000Z"
  }
}
```

### 预警通知

```json
{
  "channel": "alerts",
  "action": "alert_triggered",
  "data": {
    "alert_id": "alert_987654321",
    "type": "arbitrage_opportunity",
    "priority": "high",
    "title": "高收益BTC套利机会",
    "message": "Binance与OKX之间BTC/USDT存在0.025%的费率差",
    "details": {
      "exchanges": ["binance", "okx"],
      "symbol": "BTCUSDT",
      "profit_rate": 0.018,
      "risk_level": "medium"
    },
    "actions": ["view_details", "execute_trade"],
    "timestamp": "2024-01-15T10:30:00.000Z"
  }
}
```

### 市场统计更新

```json
{
  "channel": "market_statistics",
  "action": "statistics_update",
  "data": {
    "timestamp": "2024-01-15T10:30:00.000Z",
    "global_avg_rate": 0.011,
    "total_opportunities": 15,
    "market_volatility": 0.003,
    "active_exchanges": 14,
    "top_opportunities": [
      {
        "symbol": "BTCUSDT",
        "profit_rate": 0.018,
        "exchanges": ["binance", "okx"]
      }
    ]
  }
}
```

## 连接管理

### 心跳机制

客户端需要定期发送心跳消息以维持连接：

```json
{
  "action": "ping",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

服务器响应：
```json
{
  "action": "pong",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### 重新连接

```json
{
  "action": "reconnect",
  "data": {
    "reason": "connection_lost",
    "last_sequence_id": 12345
  }
}
```

### 断开连接

```json
{
  "action": "disconnect",
  "data": {
    "reason": "client_initiated"
  }
}
```

## 错误处理

### 连接错误

```json
{
  "action": "error",
  "error": {
    "code": "CONNECTION_FAILED",
    "message": "连接建立失败",
    "details": "超过最大重试次数"
  }
}
```

### 订阅错误

```json
{
  "action": "error",
  "error": {
    "code": "SUBSCRIPTION_FAILED",
    "message": "订阅失败",
    "details": "channel参数无效",
    "channel": "invalid_channel"
  }
}
```

### 认证错误

```json
{
  "action": "error",
  "error": {
    "code": "AUTHENTICATION_FAILED",
    "message": "认证失败",
    "details": "API密钥已过期"
  }
}
```

## 状态管理

### 连接状态

```json
{
  "action": "connection_status",
  "data": {
    "status": "connected",
    "connected_at": "2024-01-15T10:30:00.000Z",
    "session_id": "session_abc123",
    "subscriptions": [
      {
        "channel": "funding_rates",
        "params": {...},
        "subscribed_at": "2024-01-15T10:31:00.000Z"
      }
    ],
    "statistics": {
      "messages_received": 1250,
      "messages_sent": 15,
      "last_message_at": "2024-01-15T10:30:55.000Z"
    }
  }
}
```

### 获取订阅列表

```json
{
  "action": "get_subscriptions"
}
```

响应：
```json
{
  "action": "subscriptions_list",
  "data": {
    "subscriptions": [
      {
        "channel": "funding_rates",
        "params": {
          "exchanges": ["binance", "okx"],
          "symbols": ["BTCUSDT", "ETHUSDT"]
        },
        "status": "active",
        "subscribed_at": "2024-01-15T10:31:00.000Z"
      }
    ]
  }
}
```

## 高级功能

### 数据压缩

启用数据压缩以减少带宽使用：

```json
{
  "action": "set_compression",
  "data": {
    "enabled": true,
    "algorithm": "gzip"
  }
}
```

### 消息过滤

设置消息过滤条件：

```json
{
  "action": "set_message_filter",
  "data": {
    "channel": "funding_rates",
    "filters": {
      "min_rate_change": 0.001,
      "exchanges": ["binance", "okx"],
      "symbols": ["BTCUSDT"]
    }
  }
}
```

### 重放历史数据

请求重放历史数据：

```json
{
  "action": "replay_history",
  "data": {
    "channel": "funding_rates",
    "start_time": "2024-01-15T09:00:00.000Z",
    "end_time": "2024-01-15T10:00:00.000Z",
    "params": {
      "exchanges": ["binance"],
      "symbols": ["BTCUSDT"]
    }
  }
}
```

## 客户端实现示例

### JavaScript 客户端

```javascript
class FundingRateWebSocket {
  constructor(apiKey, options = {}) {
    this.apiKey = apiKey;
    this.url = options.url || 'wss://ws.funding-rate-monitor.com/v1';
    this.reconnectInterval = options.reconnectInterval || 5000;
    this.heartbeatInterval = options.heartbeatInterval || 30000;
    this.subscriptions = new Map();
    this.eventHandlers = {};

    this.connect();
  }

  connect() {
    this.ws = new WebSocket(`${this.url}?api_key=${this.apiKey}`);

    this.ws.onopen = () => {
      console.log('WebSocket连接已建立');
      this.authenticate();
      this.startHeartbeat();
    };

    this.ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      this.handleMessage(message);
    };

    this.ws.onclose = () => {
      console.log('WebSocket连接已关闭');
      this.stopHeartbeat();
      this.scheduleReconnect();
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket错误:', error);
      this.emit('error', error);
    };
  }

  authenticate() {
    this.send({
      action: 'auth',
      data: {
        api_key: this.apiKey,
        timestamp: new Date().toISOString()
      }
    });
  }

  subscribe(channel, params = {}) {
    const subscriptionId = `${channel}_${JSON.stringify(params)}`;

    this.send({
      action: 'subscribe',
      data: {
        channel,
        params
      }
    });

    this.subscriptions.set(subscriptionId, { channel, params });
    return subscriptionId;
  }

  unsubscribe(subscriptionId) {
    const subscription = this.subscriptions.get(subscriptionId);
    if (subscription) {
      this.send({
        action: 'unsubscribe',
        data: subscription
      });
      this.subscriptions.delete(subscriptionId);
    }
  }

  send(message) {
    if (this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket未连接，消息发送失败');
    }
  }

  handleMessage(message) {
    const { action, data } = message;

    switch (action) {
      case 'auth_response':
        this.handleAuthResponse(data);
        break;
      case 'update':
      case 'new_opportunity':
      case 'alert_triggered':
        this.emit('data', message);
        break;
      case 'error':
        this.emit('error', data);
        break;
      default:
        console.log('未处理的消息:', message);
    }
  }

  startHeartbeat() {
    this.heartbeatTimer = setInterval(() => {
      this.send({
        action: 'ping',
        timestamp: new Date().toISOString()
      });
    }, this.heartbeatInterval);
  }

  stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  scheduleReconnect() {
    setTimeout(() => {
      console.log('尝试重新连接...');
      this.connect();
    }, this.reconnectInterval);
  }

  on(event, handler) {
    if (!this.eventHandlers[event]) {
      this.eventHandlers[event] = [];
    }
    this.eventHandlers[event].push(handler);
  }

  emit(event, data) {
    if (this.eventHandlers[event]) {
      this.eventHandlers[event].forEach(handler => handler(data));
    }
  }

  disconnect() {
    this.stopHeartbeat();
    this.send({
      action: 'disconnect',
      data: { reason: 'client_initiated' }
    });
    this.ws.close();
  }
}

// 使用示例
const client = new FundingRateWebSocket('your_api_key');

client.on('data', (message) => {
  console.log('收到数据:', message);
});

client.on('error', (error) => {
  console.error('连接错误:', error);
});

// 订阅资金费率数据
client.subscribe('funding_rates', {
  exchanges: ['binance', 'okx'],
  symbols: ['BTCUSDT', 'ETHUSDT']
});

// 订阅套利机会
client.subscribe('arbitrage_opportunities', {
  min_profit_rate: 0.01
});
```

### Python 客户端

```python
import asyncio
import websockets
import json
from typing import Dict, Callable, Any

class FundingRateWebSocket:
    def __init__(self, api_key: str, url: str = "wss://ws.funding-rate-monitor.com/v1"):
        self.api_key = api_key
        self.url = f"{url}?api_key={api_key}"
        self.websocket = None
        self.subscriptions = {}
        self.event_handlers = {}
        self.running = False

    async def connect(self):
        """建立WebSocket连接"""
        try:
            self.websocket = await websockets.connect(self.url)
            self.running = True
            print("WebSocket连接已建立")

            # 启动消息处理任务
            asyncio.create_task(self.message_handler())
            asyncio.create_task(self.heartbeat())

        except Exception as e:
            print(f"连接失败: {e}")
            await self.reconnect()

    async def authenticate(self):
        """发送认证消息"""
        auth_message = {
            "action": "auth",
            "data": {
                "api_key": self.api_key,
                "timestamp": asyncio.get_event_loop().time()
            }
        }
        await self.send_message(auth_message)

    async def subscribe(self, channel: str, params: Dict[str, Any] = None):
        """订阅频道"""
        message = {
            "action": "subscribe",
            "data": {
                "channel": channel,
                "params": params or {}
            }
        }
        await self.send_message(message)

        subscription_id = f"{channel}_{json.dumps(params or {}, sort_keys=True)}"
        self.subscriptions[subscription_id] = {"channel": channel, "params": params}
        return subscription_id

    async def unsubscribe(self, subscription_id: str):
        """取消订阅"""
        if subscription_id in self.subscriptions:
            message = {
                "action": "unsubscribe",
                "data": self.subscriptions[subscription_id]
            }
            await self.send_message(message)
            del self.subscriptions[subscription_id]

    async def send_message(self, message: Dict[str, Any]):
        """发送消息"""
        if self.websocket and self.running:
            await self.websocket.send(json.dumps(message))

    async def message_handler(self):
        """消息处理器"""
        try:
            async for message in self.websocket:
                data = json.loads(message)
                await self.handle_message(data)
        except websockets.exceptions.ConnectionClosed:
            print("WebSocket连接已关闭")
            await self.reconnect()

    async def handle_message(self, message: Dict[str, Any]):
        """处理接收到的消息"""
        action = message.get("action")

        if action == "auth_response":
            await self.handle_auth_response(message.get("data", {}))
        elif action in ["update", "new_opportunity", "alert_triggered"]:
            await self.emit("data", message)
        elif action == "error":
            await self.emit("error", message.get("error", {}))
        else:
            print(f"未处理的消息: {message}")

    async def heartbeat(self):
        """心跳机制"""
        while self.running:
            try:
                await asyncio.sleep(30)
                await self.send_message({
                    "action": "ping",
                    "timestamp": asyncio.get_event_loop().time()
                })
            except Exception as e:
                print(f"心跳发送失败: {e}")
                break

    async def reconnect(self):
        """重新连接"""
        await asyncio.sleep(5)
        if self.running:
            print("尝试重新连接...")
            await self.connect()

    def on(self, event: str, handler: Callable):
        """注册事件处理器"""
        if event not in self.event_handlers:
            self.event_handlers[event] = []
        self.event_handlers[event].append(handler)

    async def emit(self, event: str, data: Any):
        """触发事件"""
        if event in self.event_handlers:
            for handler in self.event_handlers[event]:
                if asyncio.iscoroutinefunction(handler):
                    await handler(data)
                else:
                    handler(data)

    async def disconnect(self):
        """断开连接"""
        self.running = False
        await self.send_message({
            "action": "disconnect",
            "data": {"reason": "client_initiated"}
        })
        if self.websocket:
            await self.websocket.close()

# 使用示例
async def main():
    client = FundingRateWebSocket("your_api_key")

    # 注册事件处理器
    def on_data(message):
        print(f"收到数据: {message}")

    def on_error(error):
        print(f"连接错误: {error}")

    client.on("data", on_data)
    client.on("error", on_error)

    # 建立连接
    await client.connect()

    # 订阅数据
    await client.subscribe("funding_rates", {
        "exchanges": ["binance", "okx"],
        "symbols": ["BTCUSDT", "ETHUSDT"]
    })

    await client.subscribe("arbitrage_opportunities", {
        "min_profit_rate": 0.01
    })

    # 保持连接
    try:
        while client.running:
            await asyncio.sleep(1)
    except KeyboardInterrupt:
        await client.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

## 性能优化

### 连接池管理

```javascript
class WebSocketPool {
  constructor(maxConnections = 5) {
    this.maxConnections = maxConnections;
    this.connections = [];
    this.connectionQueue = [];
  }

  async getConnection() {
    if (this.connections.length < this.maxConnections) {
      const connection = new FundingRateWebSocket(apiKey);
      this.connections.push(connection);
      return connection;
    }

    // 等待可用连接
    return new Promise((resolve) => {
      this.connectionQueue.push(resolve);
    });
  }

  releaseConnection(connection) {
    const index = this.connections.indexOf(connection);
    if (index > -1) {
      this.connections.splice(index, 1);

      if (this.connectionQueue.length > 0) {
        const resolve = this.connectionQueue.shift();
        resolve(this.getConnection());
      }
    }
  }
}
```

### 消息缓冲

```javascript
class MessageBuffer {
  constructor(maxSize = 1000, flushInterval = 1000) {
    this.maxSize = maxSize;
    this.flushInterval = flushInterval;
    this.buffer = [];
    this.flushTimer = null;
  }

  add(message) {
    this.buffer.push(message);

    if (this.buffer.length >= this.maxSize) {
      this.flush();
    } else if (!this.flushTimer) {
      this.flushTimer = setTimeout(() => this.flush(), this.flushInterval);
    }
  }

  flush() {
    if (this.buffer.length > 0) {
      const messages = [...this.buffer];
      this.buffer = [];

      if (this.flushTimer) {
        clearTimeout(this.flushTimer);
        this.flushTimer = null;
      }

      this.processMessages(messages);
    }
  }

  processMessages(messages) {
    // 批量处理消息
    console.log(`处理${messages.length}条消息`);
  }
}
```

## 最佳实践

### 连接管理

1. **自动重连**
   - 实现指数退避重连策略
   - 设置最大重试次数
   - 处理网络异常情况

2. **心跳机制**
   - 定期发送心跳消息
   - 监控连接状态
   - 及时发现连接异常

3. **资源清理**
   - 及时关闭无用连接
   - 清理定时器
   - 释放内存资源

### 消息处理

1. **消息验证**
   - 验证消息格式
   - 检查消息完整性
   - 处理重复消息

2. **错误处理**
   - 分类处理不同错误
   - 实现降级策略
   - 记录错误日志

3. **性能优化**
   - 使用消息缓冲
   - 批量处理消息
   - 避免频繁的DOM操作

### 安全考虑

1. **认证安全**
   - 定期更新API密钥
   - 使用安全的传输协议
   - 实现权限控制

2. **数据安全**
   - 验证数据来源
   - 防止注入攻击
   - 保护敏感信息