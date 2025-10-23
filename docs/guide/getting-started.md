# 快速开始

本指南将帮助您快速上手资金费率监控平台，从注册到第一个套利机会的发现，全程仅需5分钟。

## 1. 系统要求

### 基础环境
- **操作系统**: Windows 10+、macOS 10.15+、Linux (Ubuntu 18.04+)
- **浏览器**: Chrome 90+、Firefox 88+、Safari 14+
- **网络**: 稳定的互联网连接

### 硬件要求
- **CPU**: 双核 2.0GHz 或更高
- **内存**: 4GB RAM 或更高
- **存储**: 1GB 可用空间
- **网络**: 带宽 10Mbps 或更高

## 2. 安装部署

### 方式一：Docker 部署（推荐）

```bash
# 1. 拉取镜像
docker pull funding-rate-monitor:latest

# 2. 启动服务
docker run -d \
  --name funding-monitor \
  -p 8080:8080 \
  -v /data:/app/data \
  funding-rate-monitor:latest
```

### 方式二：源码部署

```bash
# 1. 克隆代码
git clone https://github.com/your-org/funding-rate-monitor.git
cd funding-rate-monitor

# 2. 安装依赖
npm install

# 3. 配置环境变量
cp .env.example .env
# 编辑 .env 文件配置API密钥等

# 4. 启动服务
npm run dev
```

## 3. 基础配置

### 3.1 交易所配置

登录系统后，首先配置需要监控的交易所：

```json
{
  "exchanges": [
    {
      "name": "binance",
      "enabled": true,
      "api_key": "your_api_key",
      "api_secret": "your_api_secret"
    },
    {
      "name": "okx",
      "enabled": true,
      "api_key": "your_api_key",
      "api_secret": "your_api_secret",
      "passphrase": "your_passphrase"
    }
  ]
}
```

### 3.2 监控配置

设置需要监控的交易对和预警条件：

```json
{
  "monitoring": {
    "symbols": ["BTCUSDT", "ETHUSDT", "SOLUSDT"],
    "funding_rate_threshold": 0.01,
    "arbitrage_threshold": 0.005,
    "update_interval": 5000
  }
}
```

## 4. 使用界面

### 4.1 主界面概览

系统启动后，您将看到以下主要模块：

- **实时数据面板**: 显示当前各交易所资金费率
- **套利机会列表**: 高亮显示潜在套利机会
- **历史趋势图表**: 费率变化趋势分析
- **预警通知**: 重要事件和机会提醒

### 4.2 关键指标说明

| 指标 | 说明 | 正常范围 |
|------|------|----------|
| 当前费率 | 最新资金费率 | -0.01% ~ +0.01% |
| 预测费率 | 下次结算预测费率 | -0.02% ~ +0.02% |
| 套利空间 | 最大费率差异 | > 0.005% |
| 风险评级 | 套利风险评估 | A、B、C、D |

## 5. 第一个套利机会

### 5.1 识别机会

1. 查看"套利机会"面板
2. 寻找套利空间 > 0.5% 的机会
3. 确认风险评级为 A 或 B

### 5.2 执行套利

```
示例场景：
- Binance BTC/USDT 资金费率：+0.015%
- OKX BTC/USDT 资金费率：-0.010%
- 套利空间：0.025%

操作步骤：
1. 在 Binance 做空 BTC/USDT
2. 在 OKX 做多 BTC/USDT
3. 等待资金费率结算
4. 获得套利收益
```

### 5.3 风险控制

- 设置止损点位
- 控制仓位大小
- 监控市场波动
- 及时调整策略

## 6. 进阶功能

### 6.1 API 接口

```python
import requests

# 获取实时费率数据
response = requests.get('http://localhost:8080/api/funding-rates')
data = response.json()

# 获取套利机会
response = requests.get('http://localhost:8080/api/arbitrage-opportunities')
opportunities = response.json()
```

### 6.2 WebSocket 订阅

```javascript
const ws = new WebSocket('ws://localhost:8080/ws');

ws.onmessage = function(event) {
    const data = JSON.parse(event.data);
    console.log('实时数据更新:', data);
};
```

## 7. 常见问题

### Q: 为什么需要配置API密钥？
A: API密钥用于获取交易所的实时数据，只读取公开数据，不会进行任何交易操作。

### Q: 套利交易有风险吗？
A: 任何交易都存在风险，建议在充分了解市场机制的基础上谨慎操作。

### Q: 数据更新频率是多少？
A: 系统每5秒更新一次数据，确保信息的及时性。

### Q: 如何获得技术支持？
A: 可以通过 GitHub Issues 或官方客服获得技术支持。

## 下一步

- 查看 [核心概念](/guide/concepts) 深入了解系统原理
- 探索 [功能特性](/features/) 了解更多高级功能
- 阅读 [API文档](/api/) 集成到您的交易系统