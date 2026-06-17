import { useState, useEffect } from 'react';
import { Search, Filter, Plus, Users } from 'lucide-react';
import CustomerCard from '../components/CustomerCard';
import { customerApi } from '../api/client';
import type { Customer } from '../../shared/types';
import { getTierLabel } from '../utils';

export default function CustomerList() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    keyword: '',
    tier: 'all',
    inactiveDays: '',
    minSpent: '',
    maxSpent: '',
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadCustomers();
  }, [filters]);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (filters.tier !== 'all') params.tier = filters.tier;
      if (filters.keyword) params.keyword = filters.keyword;
      if (filters.inactiveDays) params.inactiveDays = Number(filters.inactiveDays);
      if (filters.minSpent) params.minSpent = Number(filters.minSpent);
      if (filters.maxSpent) params.maxSpent = Number(filters.maxSpent);

      const data = await customerApi.getList(params);
      setCustomers(data);
    } catch (error) {
      console.error('加载客户列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const tierOptions = [
    { value: 'all', label: '全部' },
    { value: 'loyal', label: '铁杆' },
    { value: 'regular', label: '熟客' },
    { value: 'new', label: '新客' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-warm-brown">
            客户档案库
          </h1>
          <p className="text-warm-brown/60 mt-1">
            共 {customers.length} 位客户的珍贵记忆
          </p>
        </div>
        <button className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-warm-brown to-caramel text-white rounded-xl hover:opacity-90 transition-opacity font-medium">
          <Plus className="w-4 h-4" />
          新增客户
        </button>
      </div>

      <div className="photo-paper rounded-xl p-4 shadow-card">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px] relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-warm-brown/40" />
          <input
            type="text"
            placeholder="搜索客户姓名或电话..."
            value={filters.keyword}
            onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border-2 border-cream focus:border-caramel focus:outline-none transition-colors text-warm-brown placeholder:text-warm-brown/30 bg-white/50"
          />
        </div>

        <div className="flex items-center gap-3">
          <select
            value={filters.tier}
            onChange={(e) => setFilters({ ...filters, tier: e.target.value })}
            className="px-4 py-2.5 rounded-lg border-2 border-cream focus:border-caramel focus:outline-none transition-colors text-warm-brown bg-white/50 cursor-pointer"
          >
            {tierOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border-2 transition-colors ${
              showFilters
                ? 'border-caramel bg-caramel/10 text-caramel'
                : 'border-cream text-warm-brown hover:border-caramel/50'
            }`}
          >
            <Filter className="w-4 h-4" />
            筛选
          </button>
        </div>
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-cream/50 grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-in">
            <div>
              <label className="block text-sm font-medium text-warm-brown mb-1">
                未到店天数
              </label>
              <input
                type="number"
                placeholder="例如：365"
                value={filters.inactiveDays}
                onChange={(e) => setFilters({ ...filters, inactiveDays: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border-2 border-cream focus:border-caramel focus:outline-none text-warm-brown placeholder:text-warm-brown/30 bg-white/50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-warm-brown mb-1">
                最低消费 (元)
              </label>
              <input
                type="number"
                placeholder="例如：5000"
                value={filters.minSpent}
                onChange={(e) => setFilters({ ...filters, minSpent: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border-2 border-cream focus:border-caramel focus:outline-none text-warm-brown placeholder:text-warm-brown/30 bg-white/50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-warm-brown mb-1">
                最高消费 (元)
              </label>
              <input
                type="number"
                placeholder="例如：50000"
                value={filters.maxSpent}
                onChange={(e) => setFilters({ ...filters, maxSpent: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border-2 border-cream focus:border-caramel focus:outline-none text-warm-brown placeholder:text-warm-brown/30 bg-white/50"
              />
            </div>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-pulse text-warm-brown">加载中...</div>
        </div>
      ) : customers.length === 0 ? (
        <div className="photo-paper rounded-xl p-12 text-center">
          <Users className="w-16 h-16 mx-auto mb-4 text-warm-brown/20" />
          <p className="text-warm-brown/60">没有找到符合条件的客户</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {customers.map((customer, index) => (
            <div
              key={customer.id}
              style={{ animationDelay: `${(index % 8) * 0.05}s` }}
            >
              <CustomerCard customer={customer} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
