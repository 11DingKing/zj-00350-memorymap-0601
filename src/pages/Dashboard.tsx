import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, PhoneCall, TrendingUp, Star, ChevronRight, Sparkles } from 'lucide-react';
import StatsCard from '../components/StatsCard';
import CustomerCard from '../components/CustomerCard';
import FollowupModal from '../components/FollowupModal';
import { statisticsApi, followupApi, customerApi } from '../api/client';
import type { StatsOverview, PendingFollowupCustomer, Customer } from '../../shared/types';

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<StatsOverview | null>(null);
  const [pendingFollowups, setPendingFollowups] = useState<PendingFollowupCustomer[]>([]);
  const [topCustomers, setTopCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState<{
    customer: Customer; type: 'anniversary' | 'inactive' | 'other' } | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsData, pendingData, customersData] = await Promise.all([
        statisticsApi.getOverview(),
        followupApi.getPending({ anniversaryDays: 30, inactiveDays: 365 }),
        customerApi.getList({ tier: 'loyal' }),
      ]);
      setStats(statsData);
      setPendingFollowups(pendingData.slice(0, 6));
      setTopCustomers(customersData.slice(0, 3));
    } catch (error) {
      console.error('加载数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFollowupSuccess = () => {
    loadData();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-pulse text-warm-brown">加载中...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
      <div>
        <h1 className="font-display text-3xl font-bold text-warm-brown">
          工作台
        </h1>
        <p className="text-warm-brown/60 mt-1">
          今天也要用心维护每一位老主顾
        </p>
      </div>
      <button
        onClick={() => navigate('/followups')}
        className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-warm-brown to-caramel text-white rounded-xl hover:opacity-90 transition-opacity font-medium"
      >
        <PhoneCall className="w-4 h-4" />
        查看全部回访
      </button>
    </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatsCard
          title="今日待回访"
          value={stats?.todayFollowups || 0}
          subtitle="7天内纪念日客户"
          icon={Calendar}
          gradient="bg-gradient-to-br from-vintage-red to-[#A52A2A]"
          delay={1}
        />
        <StatsCard
          title="本月回访量"
          value={stats?.monthFollowups || 0}
          subtitle="累计回访记录"
          icon={PhoneCall}
          gradient="bg-gradient-to-br from-caramel to-[#A67C00]"
          delay={2}
        />
        <StatsCard
          title="预约转化率"
          value={`${stats?.conversionRate || 0}%`}
          subtitle="回访转预约比例"
          icon={TrendingUp}
          gradient="bg-gradient-to-br from-ink-green to-[#1A3A3A]"
          delay={3}
        />
        <StatsCard
          title="铁杆客户"
          value={stats?.loyalCustomerCount || 0}
          subtitle="最值得维护的老主顾"
          icon={Star}
          gradient="bg-gradient-to-br from-old-gold to-[#B8860B]"
          delay={4}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-semibold text-warm-brown">
              今日待回访
            </h2>
            <button
              onClick={() => navigate('/followups')}
              className="flex items-center gap-1 text-sm text-caramel hover:text-warm-brown transition-colors"
            >
              查看全部
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            {pendingFollowups.length === 0 ? (
              <div className="photo-paper rounded-xl p-8 text-center text-warm-brown/50">
              <Calendar className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p>今日暂无待回访客户</p>
              </div>
            ) : (
              pendingFollowups.map((customer, index) => (
                <div
                  key={customer.id}
                  className="relative"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <CustomerCard
                        customer={customer}
                        showFollowupInfo
                      />
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedCustomer({
                          customer,
                          type: customer.followupReason,
                        });
                      }}
                      className="px-4 py-2 bg-caramel/10 text-caramel rounded-lg hover:bg-caramel/20 transition-colors text-sm font-medium whitespace-nowrap"
                    >
                      回访
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-old-gold" />
            <h2 className="font-display text-xl font-semibold text-warm-brown">
              老主顾 Spotlight
            </h2>
          </div>
          <div className="space-y-3">
            {topCustomers.map((customer, index) => (
              <div
              key={customer.id}
              onClick={() => navigate(`/customers/${customer.id}`)}
              className="photo-paper rounded-xl p-4 shadow-card hover:shadow-card-hover transition-all cursor-pointer"
              style={{
                animationDelay: `${index * 0.1}s`,
              }}
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-old-gold to-caramel flex items-center justify-center text-white font-display font-bold text-lg">
                  {customer.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display font-semibold text-warm-brown">
                      {customer.name}
                    </h3>
                    <span className="px-2 py-0.5 rounded text-xs bg-vintage-red/10 text-vintage-red font-medium">
                      铁杆
                    </span>
                  </div>
                  <p className="text-sm text-warm-brown/60">
                    到店 {customer.totalVisits} 次 · 累计{' '}
                    {customer.totalSpent.toLocaleString()} 元
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-warm-brown/30" />
              </div>
              {customer.lastVisitDate && (
                <p className="text-xs text-warm-brown/50 mt-2">
                  最近到店：{new Date(customer.lastVisitDate).toLocaleDateString('zh-CN')}
                </p>
              )}
            </div>
          ))}
          </div>
        </div>
      </div>

      {selectedCustomer && (
        <FollowupModal
          customer={selectedCustomer.customer}
          followupType={selectedCustomer.type}
          onClose={() => setSelectedCustomer(null)}
          onSuccess={handleFollowupSuccess}
        />
      )}
    </div>
  );
}
