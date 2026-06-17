import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Phone,
  MapPin,
  Calendar,
  Users,
  PhoneCall,
  Gift,
  Cake,
  Heart,
  Clock,
} from 'lucide-react';
import Timeline from '../components/Timeline';
import FollowupModal from '../components/FollowupModal';
import { customerApi, followupApi } from '../api/client';
import type { Customer, Photoshoot, Followup, Family } from '../../shared/types';
import {
  formatCurrency,
  formatDate,
  formatDateShort,
  getTierLabel,
  getTierColor,
  getChannelLabel,
  getDaysUntilAnniversary,
} from '../utils';

export default function CustomerDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [photoshoots, setPhotoshoots] = useState<Photoshoot[]>([]);
  const [followups, setFollowups] = useState<Followup[]>([]);
  const [family, setFamily] = useState<Family | null>(null);
  const [loading, setLoading] = useState(true);
  const [showFollowupModal, setShowFollowupModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'photoshoots' | 'followups' | 'family'>('photoshoots');

  useEffect(() => {
    if (id) {
      loadData(Number(id));
    }
  }, [id]);

  const loadData = async (customerId: number) => {
    setLoading(true);
    try {
      const [customerData, photoshootsData, followupsData, familyData] = await Promise.all([
        customerApi.getDetail(customerId),
        customerApi.getPhotoshoots(customerId),
        followupApi.getList({ customerId }),
        customerApi.getFamily(customerId),
      ]);
      setCustomer(customerData);
      setPhotoshoots(photoshootsData);
      setFollowups(followupsData);
      setFamily(familyData);
    } catch (error) {
      console.error('加载客户详情失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFollowupSuccess = () => {
    if (id) {
      loadData(Number(id));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-pulse text-warm-brown">加载中...</div>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="text-center py-12">
        <p className="text-warm-brown/60">客户不存在</p>
        <button
          onClick={() => navigate('/customers')}
          className="mt-4 text-caramel hover:underline"
        >
          返回客户列表
        </button>
      </div>
    );
  }

  const weddingDaysLeft = getDaysUntilAnniversary(customer.weddingAnniversary || '');
  const birthdayDaysLeft = getDaysUntilAnniversary(customer.birthday || '');

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/customers')}
          className="p-2 hover:bg-cream rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-warm-brown" />
        </button>
        <div>
          <h1 className="font-display text-3xl font-bold text-warm-brown">
            {customer.name} 的档案
          </h1>
          <p className="text-warm-brown/60">
            {customer.familyRole && customer.familyRole}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="photo-paper rounded-2xl p-6 shadow-card grain-overlay">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-warm-brown to-caramel flex items-center justify-center text-white font-display font-bold text-3xl shadow-lg">
                  {customer.name.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h2 className="font-display text-2xl font-bold text-warm-brown">
                      {customer.name}
                    </h2>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${getTierColor(
                        customer.tier
                      )}`}
                    >
                      {getTierLabel(customer.tier)}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-warm-brown/60">
                    <div className="flex items-center gap-1">
                      <Phone className="w-4 h-4" />
                      <span>{customer.phone}</span>
                    </div>
                    {customer.address && (
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        <span>{customer.address}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setShowFollowupModal(true)}
                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-vintage-red to-[#A52A2A] text-white rounded-xl hover:opacity-90 transition-opacity font-medium"
              >
                <PhoneCall className="w-4 h-4" />
                发起回访
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-cream/40 rounded-xl p-4 text-center">
                <p className="text-warm-brown/50 text-sm mb-1">到店次数</p>
                <p className="font-display text-2xl font-bold text-warm-brown">
                  {customer.totalVisits}
                </p>
              </div>
              <div className="bg-cream/40 rounded-xl p-4 text-center">
                <p className="text-warm-brown/50 text-sm mb-1">累计消费</p>
                <p className="font-display text-2xl font-bold text-caramel">
                  {formatCurrency(customer.totalSpent)}
                </p>
              </div>
              <div className="bg-cream/40 rounded-xl p-4 text-center">
                <p className="text-warm-brown/50 text-sm mb-1">最近到店</p>
                <p className="font-display text-lg font-semibold text-warm-brown">
                  {customer.lastVisitDate ? formatDateShort(customer.lastVisitDate) : '-'}
                </p>
              </div>
              <div className="bg-cream/40 rounded-xl p-4 text-center">
                <p className="text-warm-brown/50 text-sm mb-1">会员时长</p>
                <p className="font-display text-lg font-semibold text-warm-brown">
                  {customer.createdAt ? `${new Date().getFullYear() - new Date(customer.createdAt).getFullYear()} 年` : '-'}
                </p>
              </div>
            </div>
          </div>

          <div className="photo-paper rounded-2xl shadow-card overflow-hidden">
            <div className="flex border-b border-cream/50">
              <button
                onClick={() => setActiveTab('photoshoots')}
                className={`flex-1 px-6 py-4 text-center transition-colors font-medium ${
                  activeTab === 'photoshoots'
                    ? 'text-caramel border-b-2 border-caramel bg-caramel/5'
                    : 'text-warm-brown/60 hover:text-warm-brown'
                }`}
              >
                拍摄记录 ({photoshoots.length})
              </button>
              <button
                onClick={() => setActiveTab('followups')}
                className={`flex-1 px-6 py-4 text-center transition-colors font-medium ${
                  activeTab === 'followups'
                    ? 'text-caramel border-b-2 border-caramel bg-caramel/5'
                    : 'text-warm-brown/60 hover:text-warm-brown'
                }`}
              >
                回访记录 ({followups.length})
              </button>
              {family && family.members.length > 0 && (
                <button
                  onClick={() => setActiveTab('family')}
                  className={`flex-1 px-6 py-4 text-center transition-colors font-medium ${
                    activeTab === 'family'
                      ? 'text-caramel border-b-2 border-caramel bg-caramel/5'
                      : 'text-warm-brown/60 hover:text-warm-brown'
                  }`}
                >
                  家族关系 ({family.members.length})
                </button>
              )}
            </div>

            <div className="p-6">
              {activeTab === 'photoshoots' && (
                <Timeline photoshoots={photoshoots} />
              )}

              {activeTab === 'followups' && (
                <div className="space-y-4">
                  {followups.length === 0 ? (
                    <div className="text-center py-12 text-warm-brown/50">
                      <PhoneCall className="w-12 h-12 mx-auto mb-3 opacity-30" />
                      <p>暂无回访记录</p>
                    </div>
                  ) : (
                    followups.map((followup, index) => (
                      <div
                        key={followup.id}
                        className="bg-cream/30 rounded-xl p-4 opacity-0 animate-fade-in-up"
                        style={{
                          animationFillMode: 'forwards',
                          animationDelay: `${index * 0.05}s`,
                        }}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-ink-green/10 text-ink-green">
                              {getChannelLabel(followup.channel)}
                            </span>
                            <span className="text-sm text-warm-brown/50">
                              {formatDate(followup.followupDate)}
                            </span>
                          </div>
                          {followup.hasAppointment && (
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-caramel/10 text-caramel">
                              已预约
                            </span>
                          )}
                        </div>
                        <p className="text-warm-brown mb-2">{followup.content}</p>
                        {followup.feedback && (
                          <p className="text-sm text-warm-brown/60 bg-white/50 rounded-lg p-2">
                            客户反馈：{followup.feedback}
                          </p>
                        )}
                        {followup.appointmentDate && (
                          <p className="text-sm text-caramel mt-2 flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            预约日期：{formatDate(followup.appointmentDate)}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'family' && family && (
                <div>
                  {family.familyName && (
                    <h3 className="font-display text-xl font-semibold text-warm-brown mb-4 flex items-center gap-2">
                      <Users className="w-5 h-5 text-old-gold" />
                      {family.familyName}
                    </h3>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {family.members.map((member, index) => (
                      <div
                        key={member.customerId}
                        onClick={() => navigate(`/customers/${member.customerId}`)}
                        className="bg-cream/30 rounded-xl p-4 cursor-pointer hover:bg-cream/50 transition-colors opacity-0 animate-fade-in-up"
                        style={{
                          animationFillMode: 'forwards',
                          animationDelay: `${index * 0.1}s`,
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-old-gold to-caramel flex items-center justify-center text-white font-display font-bold">
                            {member.name.charAt(0)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-semibold text-warm-brown">
                                {member.name}
                              </h4>
                              <span
                                className={`px-2 py-0.5 rounded text-xs font-medium ${getTierColor(
                                  member.tier
                                )}`}
                              >
                                {getTierLabel(member.tier)}
                              </span>
                            </div>
                            <p className="text-sm text-warm-brown/60">
                              {member.relationship} · {member.totalVisits} 次到店 · {formatCurrency(member.totalSpent)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="photo-paper rounded-2xl p-6 shadow-card">
            <h3 className="font-display text-lg font-semibold text-warm-brown mb-4 flex items-center gap-2">
              <Gift className="w-5 h-5 text-vintage-red" />
              重要纪念日
            </h3>
            <div className="space-y-3">
              {customer.weddingAnniversary && (
                <div className="flex items-center justify-between p-3 bg-cream/30 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-vintage-red/10 flex items-center justify-center">
                      <Heart className="w-5 h-5 text-vintage-red" />
                    </div>
                    <div>
                      <p className="font-medium text-warm-brown">结婚纪念日</p>
                      <p className="text-sm text-warm-brown/60">
                        {formatDate(customer.weddingAnniversary)}
                      </p>
                    </div>
                  </div>
                  {weddingDaysLeft !== null && (
                    <span className={`text-sm font-medium ${weddingDaysLeft <= 7 ? 'text-vintage-red' : 'text-warm-brown/60'}`}>
                      {weddingDaysLeft === 0 ? '今天' : `${weddingDaysLeft}天后`}
                    </span>
                  )}
                </div>
              )}
              {customer.birthday && (
                <div className="flex items-center justify-between p-3 bg-cream/30 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-caramel/10 flex items-center justify-center">
                      <Cake className="w-5 h-5 text-caramel" />
                    </div>
                    <div>
                      <p className="font-medium text-warm-brown">生日</p>
                      <p className="text-sm text-warm-brown/60">
                        {formatDate(customer.birthday)}
                      </p>
                    </div>
                  </div>
                  {birthdayDaysLeft !== null && (
                    <span className={`text-sm font-medium ${birthdayDaysLeft <= 7 ? 'text-caramel' : 'text-warm-brown/60'}`}>
                      {birthdayDaysLeft === 0 ? '今天' : `${birthdayDaysLeft}天后`}
                    </span>
                  )}
                </div>
              )}
              {!customer.weddingAnniversary && !customer.birthday && (
                <p className="text-center text-warm-brown/50 py-4">
                  暂无纪念日记录
                </p>
              )}
            </div>
          </div>

          <div className="photo-paper rounded-2xl p-6 shadow-card">
            <h3 className="font-display text-lg font-semibold text-warm-brown mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-ink-green" />
              近期活动
            </h3>
            <div className="space-y-3">
              {photoshoots.slice(0, 3).map((shoot, index) => (
                <div
                  key={shoot.id}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-cream/30 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 photo-frame">
                    <img
                      src={`https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=portrait&image_size=square`}
                      alt=""
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-warm-brown text-sm truncate">
                      {shoot.shootType}
                    </p>
                    <p className="text-xs text-warm-brown/50">
                      {formatDateShort(shoot.shootDate)}
                    </p>
                  </div>
                  <span className="text-caramel font-medium text-sm">
                    {formatCurrency(shoot.amount)}
                  </span>
                </div>
              ))}
              {photoshoots.length === 0 && (
                <p className="text-center text-warm-brown/50 py-4 text-sm">
                  暂无拍摄记录
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {showFollowupModal && (
        <FollowupModal
          customer={customer}
          followupType="other"
          onClose={() => setShowFollowupModal(false)}
          onSuccess={handleFollowupSuccess}
        />
      )}
    </div>
  );
}
