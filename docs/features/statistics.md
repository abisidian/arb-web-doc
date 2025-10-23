# 数据统计功能

数据统计功能为用户提供全面的市场数据分析、历史趋势追踪和投资绩效评估，帮助用户深入理解资金费率市场规律并优化交易策略。

## 统计维度

### 时间维度统计

1. **实时统计**
   - 当前费率快照
   - 实时套利机会
   - 市场活跃度指标

2. **日内统计**
   - 小时级费率变化
   - 日内波动幅度
   - 成交量分布

3. **历史统计**
   - 日/周/月/年趋势
   - 季节性规律分析
   - 长期均值回归

4. **对比统计**
   - 同比/环比分析
   - 不同周期对比
   - 交易所表现对比

### 交易所维度统计

1. **费率统计**
   - 平均费率水平
   - 费率波动性
   - 费率分布特征

2. **流动性统计**
   - 平均深度
   - 成交量趋势
   - 买卖盘平衡

3. **可靠性统计**
   - 数据更新及时性
   - API稳定性
   - 系统可用性

### 币种维度统计

1. **费率特征**
   - 不同币种费率特征
   - 币种间相关性
   - 风险收益比

2. **市场表现**
   - 价格与费率关系
   - 市值与费率相关性
   - 热度指标分析

## 核心指标

### 费率相关指标

```python
class FundingRateMetrics:
    def calculate_basic_metrics(self, rate_data):
        """
        计算基础费率指标
        """
        return {
            'mean_rate': np.mean(rate_data),
            'median_rate': np.median(rate_data),
            'std_rate': np.std(rate_data),
            'min_rate': np.min(rate_data),
            'max_rate': np.max(rate_data),
            'skewness': scipy.stats.skew(rate_data),
            'kurtosis': scipy.stats.kurtosis(rate_data)
        }

    def calculate_volatility_metrics(self, rate_data, window=24):
        """
        计算波动性指标
        """
        returns = np.diff(rate_data) / rate_data[:-1]

        return {
            'realized_volatility': np.std(returns) * np.sqrt(24),  # 年化波动率
            'atr': self.calculate_atr(rate_data, window),  # 平均真实波幅
            'volatility_ratio': np.std(returns[-window:]) / np.std(returns[:-window]),
            'volatility_trend': self.calculate_volatility_trend(returns)
        }

    def calculate_distribution_metrics(self, rate_data):
        """
        计算分布特征指标
        """
        return {
            'percentiles': {
                f'p{p}': np.percentile(rate_data, p)
                for p in [5, 10, 25, 75, 90, 95]
            },
            'value_at_risk': np.percentile(rate_data, 5),  # 5% VaR
            'conditional_var': np.mean(rate_data[rate_data <= np.percentile(rate_data, 5)]),
            'range_ratio': (np.max(rate_data) - np.min(rate_data)) / np.mean(rate_data)
        }
```

### 套利相关指标

```python
class ArbitrageMetrics:
    def __init__(self):
        self.min_profit_threshold = 0.005

    def calculate_opportunity_metrics(self, arbitrage_data):
        """
        计算套利机会指标
        """
        opportunities = [opp for opp in arbitrage_data if opp['profit_rate'] > self.min_profit_threshold]

        return {
            'opportunity_frequency': len(opportunities) / len(arbitrage_data),
            'average_profit': np.mean([opp['profit_rate'] for opp in opportunities]),
            'profit_distribution': self.analyze_profit_distribution(opportunities),
            'opportunity_duration': self.calculate_average_duration(opportunities),
            'success_rate': self.calculate_success_rate(opportunities)
        }

    def calculate_efficiency_metrics(self, trades_data):
        """
        计算执行效率指标
        """
        if not trades_data:
            return {}

        returns = [trade['actual_profit'] for trade in trades_data]
        expected_returns = [trade['expected_profit'] for trade in trades_data]

        return {
            'execution_efficiency': np.mean(returns) / np.mean(expected_returns),
            'sharpe_ratio': self.calculate_sharpe_ratio(returns),
            'max_drawdown': self.calculate_max_drawdown(returns),
            'profit_factor': sum([r for r in returns if r > 0]) / abs(sum([r for r in returns if r < 0])),
            'average_holding_period': np.mean([trade['holding_time'] for trade in trades_data])
        }
```

## 数据可视化

### 图表类型

1. **时间序列图**
   - 费率变化趋势
   - 多交易所对比
   - 移动平均线

2. **分布图**
   - 费率分布直方图
   - 箱线图
   - 散点图

3. **热力图**
   - 交易所-币种矩阵
   - 时间-费率热力图
   - 相关性热力图

4. **仪表盘**
   - 实时指标展示
   - 进度条和仪表
   - 预警状态

### 图表配置

```javascript
const chartConfig = {
  // 费率趋势图
  rateTrendChart: {
    type: 'line',
    data: {
      labels: [], // 时间标签
      datasets: [
        {
          label: 'Binance',
          data: [],
          borderColor: '#F7931A',
          backgroundColor: 'rgba(247, 147, 26, 0.1)',
          tension: 0.4
        },
        {
          label: 'OKX',
          data: [],
          borderColor: '#0095FF',
          backgroundColor: 'rgba(0, 149, 255, 0.1)',
          tension: 0.4
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'top' },
        tooltip: {
          mode: 'index',
          intersect: false,
          callbacks: {
            label: function(context) {
              return `${context.dataset.label}: ${context.parsed.y.toFixed(4)}%`;
            }
          }
        }
      },
      scales: {
        x: { type: 'time' },
        y: {
          title: { display: true, text: '资金费率 (%)' },
          ticks: {
            callback: function(value) {
              return value.toFixed(3) + '%';
            }
          }
        }
      }
    }
  },

  // 套利机会分布图
  opportunityDistribution: {
    type: 'scatter',
    data: {
      datasets: [{
        label: '套利机会',
        data: [], // {x: risk_score, y: profit_rate}
        backgroundColor: 'rgba(75, 192, 192, 0.6)',
        borderColor: 'rgba(75, 192, 192, 1)'
      }]
    },
    options: {
      scales: {
        x: {
          title: { display: true, text: '风险评分' },
          min: 0,
          max: 100
        },
        y: {
          title: { display: true, text: '收益率 (%)' },
          ticks: {
            callback: function(value) {
              return (value * 100).toFixed(2) + '%';
            }
          }
        }
      }
    }
  }
};
```

## 统计报表

### 日报模板

```markdown
# 资金费率监控日报 - {{date}}

## 市场概览

- **平均费率**: {{avg_rate}}%
- **费率范围**: {{min_rate}}% ~ {{max_rate}}%
- **波动率**: {{volatility}}%
- **套利机会**: {{opportunity_count}}个

## 交易所表现

| 交易所 | 平均费率 | 最高费率 | 最低费率 | 波动率 | 可用性 |
|--------|----------|----------|----------|--------|--------|
| Binance | {{binance_avg}}% | {{binance_max}}% | {{binance_min}}% | {{binance_vol}}% | 99.9% |
| OKX | {{okx_avg}}% | {{okx_max}}% | {{okx_min}}% | {{okx_vol}}% | 99.8% |
| Bybit | {{bybit_avg}}% | {{bybit_max}}% | {{bybit_min}}% | {{bybit_vol}}% | 99.9% |

## 主要币种分析

### BTC/USDT
- **当前费率**: {{btc_current_rate}}%
- **24小时变化**: {{btc_24h_change}}%
- **趋势**: {{btc_trend}}
- **历史对比**: 较{{historical_period}} {{historical_comparison}}

### ETH/USDT
- **当前费率**: {{eth_current_rate}}%
- **24小时变化**: {{eth_24h_change}}%
- **趋势**: {{eth_trend}}
- **历史对比**: 较{{historical_period}} {{historical_comparison}}

## 套利机会分析

### 最佳套利机会
- **交易所对**: {{best_pair}}
- **币种**: {{best_symbol}}
- **预期收益**: {{best_profit}}%
- **风险等级**: {{best_risk_level}}
- **建议仓位**: {{recommended_position}}

### 套利统计
- **总机会数**: {{total_opportunities}}
- **平均收益**: {{avg_profit}}%
- **平均风险**: {{avg_risk}}
- **成功率**: {{success_rate}}%

## 预警提醒
{{alerts_section}}

## 明日展望
{{outlook_section}}
```

### 周报和月报

```python
class ReportGenerator:
    def generate_weekly_report(self, start_date, end_date):
        """
        生成周报
        """
        data = self.get_data_for_period(start_date, end_date)

        report = {
            'summary': self.generate_summary(data),
            'trends': self.analyze_trends(data),
            'highlights': self.identify_highlights(data),
            'opportunities': self.analyze_opportunities(data),
            'risk_analysis': self.analyze_risks(data),
            'recommendations': self.generate_recommendations(data)
        }

        return self.render_template('weekly_report.html', report)

    def generate_monthly_report(self, year, month):
        """
        生成月报
        """
        data = self.get_monthly_data(year, month)

        return {
            'monthly_overview': self.create_monthly_overview(data),
            'performance_analysis': self.analyze_performance(data),
            'market_insights': self.generate_insights(data),
            'strategic_recommendations': self.generate_strategic_recommendations(data)
        }
```

## 高级分析

### 季节性分析

```python
class SeasonalityAnalyzer:
    def analyze_daily_seasonality(self, rate_data):
        """
        分析日内季节性规律
        """
        hourly_patterns = {}

        for hour in range(24):
            hour_data = [rate for rate, timestamp in zip(rate_data['rates'], rate_data['timestamps'])
                        if timestamp.hour == hour]

            if hour_data:
                hourly_patterns[hour] = {
                    'mean': np.mean(hour_data),
                    'std': np.std(hour_data),
                    'trend': self.calculate_trend(hour_data)
                }

        return {
            'patterns': hourly_patterns,
            'best_hours': self.find_best_hours(hourly_patterns),
            'worst_hours': self.find_worst_hours(hourly_patterns),
            'seasonality_strength': self.calculate_seasonality_strength(hourly_patterns)
        }

    def analyze_weekly_seasonality(self, rate_data):
        """
        分析周内季节性规律
        """
        daily_patterns = {}
        days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

        for day_idx, day_name in enumerate(days):
            day_data = [rate for rate, timestamp in zip(rate_data['rates'], rate_data['timestamps'])
                       if timestamp.weekday() == day_idx]

            if day_data:
                daily_patterns[day_name] = {
                    'mean': np.mean(day_data),
                    'volatility': np.std(day_data),
                    'range': np.max(day_data) - np.min(day_data)
                }

        return daily_patterns
```

### 相关性分析

```python
class CorrelationAnalyzer:
    def calculate_cross_exchange_correlation(self, data, exchanges):
        """
        计算跨交易所相关性
        """
        correlation_matrix = {}

        for exchange1 in exchanges:
            correlation_matrix[exchange1] = {}
            for exchange2 in exchanges:
                if exchange1 in data and exchange2 in data:
                    rates1 = data[exchange1]['rates']
                    rates2 = data[exchange2]['rates']

                    # 确保数据长度一致
                    min_length = min(len(rates1), len(rates2))
                    rates1 = rates1[-min_length:]
                    rates2 = rates2[-min_length:]

                    correlation = np.corrcoef(rates1, rates2)[0, 1]
                    correlation_matrix[exchange1][exchange2] = correlation

        return correlation_matrix

    def calculate_symbol_correlation(self, data, symbols):
        """
        计算币种间相关性
        """
        correlation_data = {}

        for symbol in symbols:
            if symbol in data:
                correlation_data[symbol] = data[symbol]['rates']

        correlation_matrix = np.corrcoef(list(correlation_data.values()))

        return {
            'matrix': correlation_matrix,
            'symbols': symbols,
            'high_correlations': self.find_high_correlations(correlation_matrix, symbols, threshold=0.7),
            'low_correlations': self.find_low_correlations(correlation_matrix, symbols, threshold=0.3)
        }
```

## 性能优化

### 数据聚合优化

```python
class DataAggregator:
    def __init__(self):
        self.aggregation_rules = {
            '1m': {'interval': 60, 'method': 'ohlc'},
            '5m': {'interval': 300, 'method': 'ohlc'},
            '1h': {'interval': 3600, 'method': 'ohlc'},
            '1d': {'interval': 86400, 'method': 'ohlc'}
        }
        self.cache = {}

    def aggregate_data(self, raw_data, timeframe):
        """
        聚合数据到指定时间周期
        """
        if timeframe in self.cache:
            cached_data = self.cache[timeframe]
            if self.is_cache_valid(cached_data):
                return cached_data['data']

        rule = self.aggregation_rules[timeframe]
        aggregated_data = self.perform_aggregation(raw_data, rule)

        # 缓存结果
        self.cache[timeframe] = {
            'data': aggregated_data,
            'timestamp': time.time(),
            'ttl': 300  # 5分钟缓存
        }

        return aggregated_data

    def perform_aggregation(self, data, rule):
        """
        执行数据聚合
        """
        interval = rule['interval']
        method = rule['method']

        # 按时间间隔分组
        grouped_data = {}
        for timestamp, rate in zip(data['timestamps'], data['rates']):
            bucket = int(timestamp.timestamp() // interval) * interval
            if bucket not in grouped_data:
                grouped_data[bucket] = []
            grouped_data[bucket].append(rate)

        # 计算聚合指标
        result = {'timestamps': [], 'open': [], 'high': [], 'low': [], 'close': []}

        for bucket in sorted(grouped_data.keys()):
            rates = grouped_data[bucket]
            result['timestamps'].append(datetime.fromtimestamp(bucket))
            result['open'].append(rates[0])
            result['high'].append(max(rates))
            result['low'].append(min(rates))
            result['close'].append(rates[-1])

        return result
```

## 使用示例

### 基础统计查询

```python
# 获取过去24小时的统计数据
stats = analyzer.get_daily_statistics(
    exchanges=['binance', 'okx', 'bybit'],
    symbols=['BTCUSDT', 'ETHUSDT'],
    date='2024-01-15'
)

print(f"平均费率: {stats['average_rate']:.4f}%")
print(f"波动率: {stats['volatility']:.4f}%")
print(f"套利机会: {stats['opportunity_count']}个")
```

### 自定义统计报告

```python
# 创建自定义统计报告
custom_report = StatisticalReport()
custom_report.add_section('市场概览', lambda data: generate_overview(data))
custom_report.add_section('趋势分析', lambda data: analyze_trends(data))
custom_report.add_section('风险评估', lambda data: assess_risks(data))

# 生成报告
report_data = analyzer.get_data_for_period(start_date, end_date)
report = custom_report.generate(report_data)
```

## 最佳实践

### 统计分析建议

1. **数据质量保证**
   - 使用多重数据源验证
   - 处理缺失值和异常值
   - 定期数据清洗

2. **统计方法选择**
   - 根据数据特征选择合适的统计方法
   - 考虑数据的非正态分布特性
   - 使用稳健统计方法

3. **结果解释**
   - 结合市场背景解释统计结果
   - 注意相关性与因果关系的区别
   - 考虑统计显著性与实际显著性的平衡

### 可视化建议

1. **图表选择**
   - 根据数据类型选择合适的图表
   - 避免过度复杂的可视化
   - 保持一致的颜色和样式

2. **交互设计**
   - 提供缩放和过滤功能
   - 支持数据钻取
   - 响应式设计适配不同设备

3. **性能优化**
   - 使用数据采样减少渲染负担
   - 实现增量更新
   - 缓存计算结果