import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  TrendingUp,
  Users,
  Star,
  Repeat,
  ClipboardList,
  Target,
  Zap,
} from "lucide-react";
import { statisticsApi } from "../api/client";
import type {
  TierBreakdown,
  MonthlyStats,
  StatsOverview,
} from "../../shared/types";
import { formatCurrency, getTierLabel } from "../utils";

export default function Statistics() {
  const [overview, setOverview] = useState<StatsOverview | null>(null);
  const [tierBreakdown, setTierBreakdown] = useState<TierBreakdown[]>([]);
  const [monthlyStats, setMonthlyStats] = useState<MonthlyStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [overviewData, tierData, monthlyData] = await Promise.all([
        statisticsApi.getOverview(),
        statisticsApi.getTierBreakdown(),
        statisticsApi.getMonthly(),
      ]);
      setOverview(overviewData);
      setTierBreakdown(tierData);
      setMonthlyStats(monthlyData);
    } catch (error) {
      console.error("加载统计数据失败:", error);
    } finally {
      setLoading(false);
    }
  };

  const tierColors: Record<string, string> = {
    loyal: "#8B2635",
    regular: "#C17817",
    new: "#2F4F4F",
  };

  const pieData = tierBreakdown.map((item) => ({
    name: getTierLabel(item.tier),
    value: item.count,
    percentage: item.percentage,
    color: tierColors[item.tier],
  }));

  const monthlyChartData = monthlyStats.map((item) => ({
    month: item.month.replace("-", "年") + "月",
    回访量: item.followupCount,
    预约量: item.appointmentCount,
    转化率: item.conversionRate,
    复购率: item.repeatCustomerRate,
  }));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-pulse text-warm-brown">加载中...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-warm-brown">
          数据统计
        </h1>
        <p className="text-warm-brown/60 mt-1">用数据洞察每一位老主顾的价值</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-5">
        <div
          className="photo-paper rounded-2xl p-6 shadow-card grain-overlay opacity-0 animate-fade-in-up stagger-1"
          style={{ animationFillMode: "forwards" }}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-warm-brown/60 text-sm mb-1">铁杆客户</p>
              <p className="font-display text-3xl font-bold text-vintage-red">
                {overview?.loyalCustomerCount || 0}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-vintage-red/10 flex items-center justify-center">
              <Star className="w-6 h-6 text-vintage-red" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-cream/50">
            <div className="flex items-center justify-between text-sm">
              <span className="text-warm-brown/50">累计消费贡献</span>
              <span className="font-semibold text-warm-brown">
                {formatCurrency(
                  tierBreakdown.find((t) => t.tier === "loyal")?.totalSpent ||
                    0,
                )}
              </span>
            </div>
          </div>
        </div>

        <div
          className="photo-paper rounded-2xl p-6 shadow-card grain-overlay opacity-0 animate-fade-in-up stagger-2"
          style={{ animationFillMode: "forwards" }}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-warm-brown/60 text-sm mb-1">本月回访量</p>
              <p className="font-display text-3xl font-bold text-caramel">
                {overview?.monthFollowups || 0}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-caramel/10 flex items-center justify-center">
              <Users className="w-6 h-6 text-caramel" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-cream/50">
            <div className="flex items-center justify-between text-sm">
              <span className="text-warm-brown/50">预约转化率</span>
              <span className="font-semibold text-caramel">
                {overview?.conversionRate || 0}%
              </span>
            </div>
          </div>
        </div>

        <div
          className="photo-paper rounded-2xl p-6 shadow-card grain-overlay opacity-0 animate-fade-in-up stagger-3"
          style={{ animationFillMode: "forwards" }}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-warm-brown/60 text-sm mb-1">客户总数</p>
              <p className="font-display text-3xl font-bold text-ink-green">
                {tierBreakdown.reduce((sum, t) => sum + t.count, 0)}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-ink-green/10 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-ink-green" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-cream/50">
            <div className="flex items-center justify-between text-sm">
              <span className="text-warm-brown/50">总消费额</span>
              <span className="font-semibold text-warm-brown">
                {formatCurrency(
                  tierBreakdown.reduce((sum, t) => sum + t.totalSpent, 0),
                )}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div
          className="photo-paper rounded-2xl p-6 shadow-card grain-overlay opacity-0 animate-fade-in-up stagger-1"
          style={{ animationFillMode: "forwards" }}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-warm-brown/60 text-sm mb-1">今日任务总数</p>
              <p className="font-display text-3xl font-bold text-vintage-red">
                {overview?.todayTasksTotal || 0}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-vintage-red/10 flex items-center justify-center">
              <ClipboardList className="w-6 h-6 text-vintage-red" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-cream/50">
            <div className="flex items-center justify-between text-sm">
              <span className="text-warm-brown/50">已完成</span>
              <span className="font-semibold text-warm-brown">
                {overview?.todayTasksCompleted || 0} 个
              </span>
            </div>
          </div>
        </div>

        <div
          className="photo-paper rounded-2xl p-6 shadow-card grain-overlay opacity-0 animate-fade-in-up stagger-2"
          style={{ animationFillMode: "forwards" }}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-warm-brown/60 text-sm mb-1">当日完成率</p>
              <p className="font-display text-3xl font-bold text-green-600">
                {overview?.todayCompletionRate || 0}%
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center">
              <Target className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-cream/50">
            <div className="w-full h-2 bg-cream rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500 rounded-full transition-all duration-500"
                style={{ width: `${overview?.todayCompletionRate || 0}%` }}
              />
            </div>
          </div>
        </div>

        <div
          className="photo-paper rounded-2xl p-6 shadow-card grain-overlay opacity-0 animate-fade-in-up stagger-3"
          style={{ animationFillMode: "forwards" }}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-warm-brown/60 text-sm mb-1">今日预约转化</p>
              <p className="font-display text-3xl font-bold text-caramel">
                {overview?.todayTaskConversions || 0}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-caramel/10 flex items-center justify-center">
              <Zap className="w-6 h-6 text-caramel" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-cream/50">
            <div className="flex items-center justify-between text-sm">
              <span className="text-warm-brown/50">回访促成新预约</span>
              <span className="font-semibold text-caramel">
                {overview?.todayTaskConversions || 0} 个
              </span>
            </div>
          </div>
        </div>

        <div
          className="photo-paper rounded-2xl p-6 shadow-card grain-overlay opacity-0 animate-fade-in-up stagger-4"
          style={{ animationFillMode: "forwards" }}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-warm-brown/60 text-sm mb-1">平均复购率</p>
              <p className="font-display text-3xl font-bold text-old-gold">
                {monthlyStats.length > 0
                  ? Math.round(
                      monthlyStats.reduce(
                        (sum, m) => sum + m.repeatCustomerRate,
                        0,
                      ) / monthlyStats.length,
                    )
                  : 0}
                %
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-old-gold/10 flex items-center justify-center">
              <Repeat className="w-6 h-6 text-old-gold" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-cream/50">
            <div className="flex items-center justify-between text-sm">
              <span className="text-warm-brown/50">近6个月平均</span>
              <span className="font-semibold text-warm-brown">
                {monthlyStats.length} 个月数据
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="photo-paper rounded-2xl p-6 shadow-card">
          <h2 className="font-display text-xl font-semibold text-warm-brown mb-6">
            客户分档构成
          </h2>
          <div className="flex items-center gap-8">
            <div className="w-48 h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      `${value} 人 (${pieData.find((d) => d.name === name)?.percentage}%)`,
                      name,
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-4">
              {tierBreakdown.map((item) => (
                <div
                  key={item.tier}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: tierColors[item.tier] }}
                    />
                    <span className="font-medium text-warm-brown">
                      {getTierLabel(item.tier)}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-warm-brown">
                      {item.count} 人 ({item.percentage}%)
                    </p>
                    <p className="text-sm text-warm-brown/60">
                      {formatCurrency(item.totalSpent)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="photo-paper rounded-2xl p-6 shadow-card">
          <h2 className="font-display text-xl font-semibold text-warm-brown mb-6">
            月度回访趋势
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F5E6D3" />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "#8B6914", fontSize: 12 }}
                />
                <YAxis tick={{ fill: "#8B6914", fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FDF8F0",
                    border: "1px solid #F5E6D3",
                    borderRadius: "8px",
                  }}
                />
                <Legend />
                <Bar dataKey="回访量" fill="#C17817" radius={[4, 4, 0, 0]} />
                <Bar dataKey="预约量" fill="#8B2635" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="photo-paper rounded-2xl p-6 shadow-card">
        <h2 className="font-display text-xl font-semibold text-warm-brown mb-6">
          转化率与复购率趋势
        </h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlyChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F5E6D3" />
              <XAxis dataKey="month" tick={{ fill: "#8B6914", fontSize: 12 }} />
              <YAxis tick={{ fill: "#8B6914", fontSize: 12 }} unit="%" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FDF8F0",
                  border: "1px solid #F5E6D3",
                  borderRadius: "8px",
                }}
                formatter={(value: number) => [`${value}%`]}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="转化率"
                stroke="#C17817"
                strokeWidth={3}
                dot={{ fill: "#C17817", strokeWidth: 2, r: 5 }}
                activeDot={{ r: 7 }}
              />
              <Line
                type="monotone"
                dataKey="复购率"
                stroke="#2F4F4F"
                strokeWidth={3}
                dot={{ fill: "#2F4F4F", strokeWidth: 2, r: 5 }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="photo-paper rounded-2xl p-6 shadow-card">
        <h2 className="font-display text-xl font-semibold text-warm-brown mb-6">
          客户分档明细
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-cream">
                <th className="text-left py-3 px-4 text-warm-brown/60 font-medium">
                  客户分档
                </th>
                <th className="text-center py-3 px-4 text-warm-brown/60 font-medium">
                  客户数
                </th>
                <th className="text-center py-3 px-4 text-warm-brown/60 font-medium">
                  人数占比
                </th>
                <th className="text-right py-3 px-4 text-warm-brown/60 font-medium">
                  累计消费
                </th>
                <th className="text-right py-3 px-4 text-warm-brown/60 font-medium">
                  消费占比
                </th>
              </tr>
            </thead>
            <tbody>
              {tierBreakdown.map((item) => {
                const totalSpent = tierBreakdown.reduce(
                  (sum, t) => sum + t.totalSpent,
                  0,
                );
                const spentPercentage =
                  totalSpent > 0
                    ? Math.round((item.totalSpent / totalSpent) * 100)
                    : 0;
                return (
                  <tr
                    key={item.tier}
                    className="border-b border-cream/50 hover:bg-cream/30 transition-colors"
                  >
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: tierColors[item.tier] }}
                        />
                        <span className="font-medium text-warm-brown">
                          {getTierLabel(item.tier)}
                        </span>
                      </div>
                    </td>
                    <td className="text-center py-4 px-4 text-warm-brown">
                      {item.count}
                    </td>
                    <td className="text-center py-4 px-4">
                      <div className="inline-flex items-center gap-2">
                        <div className="w-20 h-2 bg-cream rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${item.percentage}%`,
                              backgroundColor: tierColors[item.tier],
                            }}
                          />
                        </div>
                        <span className="text-warm-brown">
                          {item.percentage}%
                        </span>
                      </div>
                    </td>
                    <td className="text-right py-4 px-4 font-medium text-caramel">
                      {formatCurrency(item.totalSpent)}
                    </td>
                    <td className="text-right py-4 px-4 text-warm-brown">
                      {spentPercentage}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
