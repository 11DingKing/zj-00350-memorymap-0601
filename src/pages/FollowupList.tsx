import { useState, useEffect } from "react";
import {
  PhoneCall,
  History,
  Filter,
  CalendarDays,
  Clock,
  FileText,
} from "lucide-react";
import CustomerCard from "../components/CustomerCard";
import FollowupModal from "../components/FollowupModal";
import { followupApi } from "../api/client";
import type {
  PendingFollowupCustomer,
  Followup,
  Customer,
} from "../../shared/types";
import { formatDate, getChannelLabel, getAnniversaryLabel } from "../utils";

export default function FollowupList() {
  const [pendingCustomers, setPendingCustomers] = useState<
    PendingFollowupCustomer[]
  >([]);
  const [followupHistory, setFollowupHistory] = useState<Followup[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"pending" | "history">("pending");
  const [filterType, setFilterType] = useState<
    "all" | "anniversary" | "inactive"
  >("all");
  const [selectedCustomer, setSelectedCustomer] = useState<{
    customer: Customer;
    type: "anniversary" | "inactive" | "other";
  } | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [pendingData, historyData] = await Promise.all([
        followupApi.getPending({ anniversaryDays: 30, inactiveDays: 365 }),
        followupApi.getList(),
      ]);
      setPendingCustomers(pendingData);
      setFollowupHistory(historyData);
    } catch (error) {
      console.error("加载回访数据失败:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFollowupSuccess = () => {
    loadData();
  };

  const monthStart = new Date().toISOString().substring(0, 7) + "-01";
  const monthFollowups = followupHistory.filter(
    (f) => f.followupDate >= monthStart,
  );

  const filteredPending =
    filterType === "all"
      ? pendingCustomers
      : pendingCustomers.filter((c) => c.followupReason === filterType);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-warm-brown">
            回访管理
          </h1>
          <p className="text-warm-brown/60 mt-1">用心维护每一位老主顾</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="photo-paper rounded-xl p-5 shadow-card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-vintage-red/10 flex items-center justify-center">
              <PhoneCall className="w-6 h-6 text-vintage-red" />
            </div>
            <div>
              <p className="text-warm-brown/60 text-sm">待回访数</p>
              <p className="font-display text-2xl font-bold text-warm-brown">
                {pendingCustomers.length}
              </p>
            </div>
          </div>
        </div>
        <div className="photo-paper rounded-xl p-5 shadow-card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-ink-green/10 flex items-center justify-center">
              <FileText className="w-6 h-6 text-ink-green" />
            </div>
            <div>
              <p className="text-warm-brown/60 text-sm">累计回访记录</p>
              <p className="font-display text-2xl font-bold text-warm-brown">
                {followupHistory.length}
              </p>
            </div>
          </div>
        </div>
        <div className="photo-paper rounded-xl p-5 shadow-card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-caramel/10 flex items-center justify-center">
              <CalendarDays className="w-6 h-6 text-caramel" />
            </div>
            <div>
              <p className="text-warm-brown/60 text-sm">本月回访</p>
              <p className="font-display text-2xl font-bold text-warm-brown">
                {monthFollowups.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="photo-paper rounded-xl shadow-card overflow-hidden">
        <div className="flex border-b border-cream/50">
          <button
            onClick={() => setActiveTab("pending")}
            className={`flex-1 px-6 py-4 text-center transition-colors font-medium ${
              activeTab === "pending"
                ? "text-caramel border-b-2 border-caramel bg-caramel/5"
                : "text-warm-brown/60 hover:text-warm-brown"
            }`}
          >
            <span className="flex items-center justify-center gap-2">
              <PhoneCall className="w-4 h-4" />
              待回访 ({pendingCustomers.length})
            </span>
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`flex-1 px-6 py-4 text-center transition-colors font-medium ${
              activeTab === "history"
                ? "text-caramel border-b-2 border-caramel bg-caramel/5"
                : "text-warm-brown/60 hover:text-warm-brown"
            }`}
          >
            <span className="flex items-center justify-center gap-2">
              <History className="w-4 h-4" />
              回访历史 ({followupHistory.length})
            </span>
          </button>
        </div>

        <div className="p-6">
          {activeTab === "pending" && (
            <>
              <div className="flex items-center gap-3 mb-6">
                <Filter className="w-4 h-4 text-warm-brown/50" />
                {[
                  { value: "all", label: "全部" },
                  { value: "anniversary", label: "纪念日临近" },
                  { value: "inactive", label: "久未到店" },
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setFilterType(option.value as any)}
                    className={`px-4 py-1.5 rounded-full text-sm transition-colors ${
                      filterType === option.value
                        ? "bg-caramel text-white"
                        : "bg-cream/50 text-warm-brown/60 hover:bg-cream"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-pulse text-warm-brown">加载中...</div>
                </div>
              ) : filteredPending.length === 0 ? (
                <div className="text-center py-12 text-warm-brown/50">
                  <PhoneCall className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>暂无待回访客户</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredPending.map((customer, index) => (
                    <div
                      key={customer.id}
                      className="flex items-center gap-4 opacity-0 animate-fade-in-up"
                      style={{
                        animationFillMode: "forwards",
                        animationDelay: `${index * 0.05}s`,
                      }}
                    >
                      <div className="flex-1">
                        <CustomerCard customer={customer} showFollowupInfo />
                      </div>
                      <button
                        onClick={() =>
                          setSelectedCustomer({
                            customer,
                            type: customer.followupReason,
                          })
                        }
                        className="px-5 py-2.5 bg-gradient-to-r from-warm-brown to-caramel text-white rounded-xl hover:opacity-90 transition-opacity font-medium whitespace-nowrap"
                      >
                        发起回访
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {activeTab === "history" && (
            <>
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-pulse text-warm-brown">加载中...</div>
                </div>
              ) : followupHistory.length === 0 ? (
                <div className="text-center py-12 text-warm-brown/50">
                  <History className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>暂无回访记录</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {followupHistory.map((followup, index) => (
                    <div
                      key={followup.id}
                      className="bg-cream/30 rounded-xl p-4 opacity-0 animate-fade-in-up"
                      style={{
                        animationFillMode: "forwards",
                        animationDelay: `${index * 0.03}s`,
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
                          {followup.followupType !== "other" && (
                            <span className="px-2 py-0.5 rounded text-xs bg-caramel/10 text-caramel">
                              {followup.followupType === "anniversary"
                                ? "纪念日回访"
                                : "沉睡客户唤醒"}
                            </span>
                          )}
                        </div>
                        {followup.hasAppointment && (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-vintage-red/10 text-vintage-red">
                            已预约
                          </span>
                        )}
                      </div>
                      <p className="text-warm-brown">{followup.content}</p>
                      {followup.feedback && (
                        <p className="text-sm text-warm-brown/60 mt-2 bg-white/50 rounded-lg p-2">
                          客户反馈：{followup.feedback}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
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
