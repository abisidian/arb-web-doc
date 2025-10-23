# 预警系统功能

预警系统是资金费率监控平台的重要功能模块，通过智能算法实时监控市场变化，及时向用户推送重要的交易机会和风险提醒。

## 预警类型

### 套利机会预警

1. **高收益套利预警**
   - 费率差超过设定阈值
   - 预期收益率高于目标值
   - 风险等级在可接受范围内

2. **快速套利预警**
   - 短时间内出现的套利机会
   - 需要快速执行的时效性机会
   - 倒计时提醒功能

3. **趋势套利预警**
   - 费率变化趋势形成的机会
   - 基于预测模型的提前预警
   - 中长期套利策略提醒

### 风险预警

1. **市场异常预警**
   - 费率异常波动
   - 流动性急剧下降
   - 价格异常波动

2. **系统风险预警**
   - 交易所API异常
   - 数据源中断
   - 系统性能下降

3. **合规风险预警**
   - 交易所规则变更
   - 监管政策更新
   - 地区限制提醒

### 个性化预警

1. **目标价位预警**
   - 达到预设的目标收益
   - 触及止损点位
   - 仓位变化提醒

2. **时间相关预警**
   - 资金费率结算时间
   - 市场开闭时间
   - 重要经济事件提醒

## 预警配置

### 基础配置

```json
{
  "alert_settings": {
    "enabled": true,
    "global_thresholds": {
      "min_profit_rate": 0.005,
      "max_risk_score": 70,
      "min_liquidity": 500000
    },
    "notification_channels": {
      "email": {
        "enabled": true,
        "recipients": ["user@example.com"]
      },
      "webhook": {
        "enabled": true,
        "url": "https://your-webhook-url.com/alerts"
      },
      "telegram": {
        "enabled": false,
        "bot_token": "your-bot-token",
        "chat_id": "your-chat-id"
      },
      "browser": {
        "enabled": true,
        "sound": true,
        "desktop_notification": true
      }
    }
  }
}
```

### 高级配置

```json
{
  "advanced_alerts": {
    "custom_conditions": [
      {
        "name": "BTC高收益机会",
        "condition": {
          "symbol": "BTCUSDT",
          "profit_rate": "> 0.01",
          "risk_score": "< 50",
          "liquidity": "> 1000000"
        },
        "actions": ["email", "telegram", "sound"]
      },
      {
        "name": "市场异常波动",
        "condition": {
          "rate_change": "> 0.005",
          "timeframe": "5m",
          "affected_exchanges": "> 2"
        },
        "actions": ["webhook", "browser"]
      }
    ],
    "alert_filters": {
      "max_alerts_per_hour": 10,
      "cooldown_period": 300,
      "duplicate_suppression": true,
      "priority_filter": ["high", "critical"]
    }
  }
}
```

## 智能预警算法

### 异常检测算法

```python
class AnomalyDetectionEngine:
    def __init__(self):
        self.statistical_threshold = 2.5  # 标准差倍数
        self.ml_model = IsolationForest(contamination=0.1)
        self.time_window = 60  # 分钟

    def detect_rate_anomaly(self, current_data, historical_data):
        """
        检测资金费率异常
        """
        # 统计学方法检测
        mean_rate = np.mean(historical_data)
        std_rate = np.std(historical_data)
        z_score = abs(current_data - mean_rate) / std_rate

        statistical_anomaly = z_score > self.statistical_threshold

        # 机器学习方法检测
        features = self.extract_features(current_data, historical_data)
        ml_anomaly = self.ml_model.predict([features])[0] == -1

        # 综合判断
        is_anomaly = statistical_anomaly or ml_anomaly

        return {
            'is_anomaly': is_anomaly,
            'severity': self.calculate_severity(z_score, statistical_anomaly, ml_anomaly),
            'confidence': self.calculate_confidence(z_score, features),
            'details': {
                'z_score': z_score,
                'deviation': abs(current_data - mean_rate),
                'trend': self.calculate_trend(historical_data)
            }
        }

    def detect_liquidity_anomaly(self, current_liquidity, historical_liquidity):
        """
        检测流动性异常
        """
        liquidity_change = (current_liquidity - historical_liquidity[-1]) / historical_liquidity[-1]

        if liquidity_change < -0.5:  # 流动性下降超过50%
            return {
                'is_anomaly': True,
                'severity': 'high',
                'type': 'liquidity_drop',
                'change_percent': liquidity_change * 100
            }

        return {'is_anomaly': False}
```

### 预警优先级算法

```python
class AlertPriorityCalculator:
    def __init__(self):
        self.weights = {
            'profit_potential': 0.3,
            'risk_level': 0.25,
            'urgency': 0.2,
            'market_impact': 0.15,
            'user_preference': 0.1
        }

    def calculate_priority(self, alert_data, user_preferences):
        """
        计算预警优先级
        """
        scores = {
            'profit_potential': self.score_profit_potential(alert_data),
            'risk_level': self.score_risk_level(alert_data),
            'urgency': self.score_urgency(alert_data),
            'market_impact': self.score_market_impact(alert_data),
            'user_preference': self.score_user_preference(alert_data, user_preferences)
        }

        # 加权计算总分
        total_score = sum(
            score * self.weights[factor]
            for factor, score in scores.items()
        )

        # 转换为优先级等级
        if total_score >= 80:
            priority = 'critical'
        elif total_score >= 60:
            priority = 'high'
        elif total_score >= 40:
            priority = 'medium'
        else:
            priority = 'low'

        return {
            'priority': priority,
            'score': total_score,
            'breakdown': scores
        }

    def score_profit_potential(self, alert_data):
        """收益潜力评分"""
        profit_rate = alert_data.get('profit_rate', 0)
        return min(100, profit_rate * 5000)  # 0.02% = 100分

    def score_urgency(self, alert_data):
        """紧急程度评分"""
        time_to_expiration = alert_data.get('time_to_expiration', float('inf'))
        if time_to_expiration < 300:  # 5分钟内
            return 100
        elif time_to_expiration < 1800:  # 30分钟内
            return 80
        elif time_to_expiration < 3600:  # 1小时内
            return 60
        else:
            return 40
```

## 通知系统

### 多渠道通知

```python
class NotificationManager:
    def __init__(self):
        self.channels = {
            'email': EmailNotifier(),
            'webhook': WebhookNotifier(),
            'telegram': TelegramNotifier(),
            'browser': BrowserNotifier()
        }

    def send_alert(self, alert_data, target_channels):
        """
        发送预警通知
        """
        formatted_message = self.format_message(alert_data)

        results = {}
        for channel in target_channels:
            if channel in self.channels:
                try:
                    result = self.channels[channel].send(formatted_message)
                    results[channel] = {'status': 'success', 'details': result}
                except Exception as e:
                    results[channel] = {'status': 'error', 'error': str(e)}

        return results

    def format_message(self, alert_data):
        """
        格式化预警消息
        """
        templates = {
            'arbitrage_opportunity': """
🎯 套利机会提醒
交易所: {exchange_high} vs {exchange_low}
币种: {symbol}
预期收益: {profit_rate:.3%}
风险等级: {risk_level}
倒计时: {countdown}
立即查看: {link}
            """,
            'market_anomaly': """
⚠️ 市场异常预警
异常类型: {anomaly_type}
影响交易所: {affected_exchanges}
异常程度: {severity}
建议操作: {recommendation}
详情: {link}
            """
        }

        template = templates.get(alert_data['type'], templates['arbitrage_opportunity'])
        return template.format(**alert_data)
```

### 邮件通知模板

```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>资金费率监控预警</title>
    <style>
        .alert-container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .alert-header { background: #f8f9fa; padding: 15px; border-radius: 5px; }
        .alert-content { margin: 20px 0; }
        .alert-footer { color: #6c757d; font-size: 12px; }
        .priority-high { border-left: 4px solid #dc3545; }
        .priority-medium { border-left: 4px solid #ffc107; }
        .priority-low { border-left: 4px solid #28a745; }
    </style>
</head>
<body>
    <div class="alert-container priority-{{priority}}">
        <div class="alert-header">
            <h2>{{alert_title}}</h2>
            <p>{{timestamp}}</p>
        </div>
        <div class="alert-content">
            {{alert_content}}
        </div>
        <div class="alert-footer">
            <p>此邮件由资金费率监控系统自动发送</p>
            <p>如需停止接收此类邮件，请<a href="{{unsubscribe_link}}">点击此处</a></p>
        </div>
    </div>
</body>
</html>
```

## 预警界面

### 预警中心

```
┌─────────────────────────────────────────────────────────────┐
│ 预警中心                                    [设置] [历史]    │
├─────────────────────────────────────────────────────────────┤
│ 筛选: [全部▼] [未处理▼] [高优先级▼]  时间: [今天▼]        │
├─────────────────────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ 🔴 高优先级  BTC/USDT 套利机会   2分钟前         [处理] │ │
│ │    Binance: 0.015% vs OKX: -0.010%                    │ │
│ │    预期收益: 0.018% | 风险: 中等                     │ │
│ └─────────────────────────────────────────────────────────┘ │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ 🟡 中优先级  ETH/USDT 异常波动    15分钟前        [处理] │ │
│ │    费率变化: +0.008% | 影响交易所: 3个              │ │
│ │    建议: 密切关注，谨慎操作                           │ │
│ └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### 预警设置界面

```typescript
interface AlertSettings {
  // 通知设置
  notifications: {
    email: {
      enabled: boolean;
      recipients: string[];
      frequency: 'immediate' | 'hourly' | 'daily';
    };
    telegram: {
      enabled: boolean;
      botToken: string;
      chatId: string;
    };
    browser: {
      enabled: boolean;
      sound: boolean;
      desktop: boolean;
    };
  };

  // 预警条件
  conditions: {
    arbitrage: {
      minProfitRate: number;
      maxRiskScore: number;
      minLiquidity: number;
    };
    market: {
      rateChangeThreshold: number;
      volumeChangeThreshold: number;
      volatilityThreshold: number;
    };
  };

  // 过滤设置
  filters: {
    exchanges: string[];
    symbols: string[];
    timeRange: {
      start: string;
      end: string;
    };
    maxAlertsPerHour: number;
  };
}
```

## 使用示例

### 基础预警设置

```python
# 创建预警规则
alert_rule = {
    "name": "高收益BTC套利",
    "conditions": {
        "symbol": "BTCUSDT",
        "min_profit_rate": 0.01,
        "max_risk_score": 50,
        "min_liquidity": 1000000
    },
    "actions": ["email", "telegram"],
    "priority": "high"
}

# 添加到系统
alert_manager.add_rule(alert_rule)
```

### 高级预警策略

```python
class AdvancedAlertStrategy:
    def __init__(self):
        self.pattern_detector = PatternDetector()
        self.ml_predictor = MLPredictor()

    def predictive_alerts(self, market_data):
        """
        基于预测的预警
        """
        # 预测未来1小时的费率变化
        predictions = self.ml_predictor.predict(market_data, horizon='1h')

        # 检测潜在套利机会
        potential_opportunities = self.pattern_detector.detect_emerging_patterns(
            market_data, predictions
        )

        alerts = []
        for opportunity in potential_opportunities:
            if opportunity.probability > 0.7:  # 70%以上概率
                alerts.append({
                    'type': 'predictive_arbitrage',
                    'data': opportunity,
                    'confidence': opportunity.probability,
                    'time_horizon': '1h'
                })

        return alerts
```

## 性能优化

### 预警去重算法

```python
class AlertDeduplicator:
    def __init__(self):
        self.similarity_threshold = 0.8
        self.time_window = 300  # 5分钟
        self.recent_alerts = []

    def deduplicate(self, new_alert):
        """
        去重处理
        """
        # 检查是否与最近的预警相似
        for recent_alert in self.recent_alerts:
            if self.calculate_similarity(new_alert, recent_alert) > self.similarity_threshold:
                # 更新现有预警而不是创建新的
                self.update_existing_alert(recent_alert, new_alert)
                return True

        # 添加到最近预警列表
        self.recent_alerts.append(new_alert)
        self.cleanup_old_alerts()
        return False

    def calculate_similarity(self, alert1, alert2):
        """
        计算预警相似度
        """
        factors = {
            'symbol_similarity': alert1['symbol'] == alert2['symbol'],
            'type_similarity': alert1['type'] == alert2['type'],
            'time_proximity': abs(alert1['timestamp'] - alert2['timestamp']) < self.time_window,
            'value_similarity': abs(alert1.get('value', 0) - alert2.get('value', 0)) < 0.001
        }

        return sum(factors.values()) / len(factors)
```

## 最佳实践

### 预警配置建议

1. **分层设置**
   - 关键预警：立即通知，多渠道推送
   - 重要预警：延迟5分钟，主要渠道推送
   - 一般预警：每小时汇总，邮件推送

2. **避免预警疲劳**
   - 设置合理的预警频率上限
   - 使用智能去重算法
   - 允许用户自定义过滤条件

3. **精准预警**
   - 基于用户行为优化预警条件
   - 使用机器学习提高预警准确性
   - 定期回顾和调整预警参数

### 响应策略

1. **快速响应**
   - 关键预警需要立即处理
   - 准备好标准操作流程
   - 自动化处理机制

2. **分级处理**
   - 不同优先级采用不同响应策略
   - 建立升级处理机制
   - 记录处理结果供后续分析

3. **持续改进**
   - 收集预警效果反馈
   - 分析预警准确性
   - 不断优化预警算法和参数