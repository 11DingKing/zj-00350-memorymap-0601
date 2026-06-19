import { useState, useEffect } from "react";
import {
  ClipboardList,
  RefreshCw,
  Filter,
  PhoneCall,
  MessageCircle,
  Users,
  Calendar,
  CheckCircle,
  AlertCircle,
  Clock,
  Gift,
  Moon,
  X,
  Zap,
  Target,
  TrendingUp,
} from "lucide-react";
import { followupTaskApi } from "../api/client";
import type {
  FollowupTaskWithCustomer,
  FollowupTaskStats,
  FollowupTaskStatus,
  FollowupTaskType,
  UrgencyLevel,
} from "../../shared/types";
import {
  formatDate,
  getChannelLabel,
  getTaskStatusLabel,
  getTaskStatusColor,
  getTaskTypeLabel,
  getAnniversaryTypeLabel,
  getUrgencyLabel,
  getUrgencyColor,
  getUrgencyDotColor,
  getTierLabel,
  getTierColor,
} from "../utils";

export default function FollowupTasks() {
  const [tasks, setTasks] = useState<FollowupTaskWithCustomer[]>([]);
  const [stats, setStats] = useState<FollowupTaskStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [filterStatus, setFilterStatus] = useState<
    "all" | FollowupTaskStatus
  >("all");
  const [filterType, setFilterType] = useState<"all" | FollowupTaskType>("all");
  const [filterUrgency, setFilterUrgency] = useState<"all" | UrgencyLevel>(
    "all",
  );
  const [selectedTask, setSelectedTask] =
    useState<FollowupTaskWithCustomer | null>(null);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [completeForm, setCompleteForm] = useState({
    channel: "phone" as "phone" | "wechat" | "visit",
    content: "",
    feedback: "",
    hasAppointment: false,
    appointmentDate: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [tasksData, statsData] = await Promise.all([
        followupTaskApi.getToday(),
        followupTaskApi.getStats(),
      ]);
      setTasks(tasksData);
      setStats(statsData);
    } catch (error) {
      console.error("加载回访任务失败:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateTasks = async () => {
    setGenerating(true);
    try {
      const result = await followupTaskApi.generate();
      alert(result.message);
      loadData();
    } catch (error) {
      console.error("生成任务失败:", error);
      alert("生成任务失败，请重试");
    } finally {
      setGenerating(false);
    }
  };

  const handleStartTask = async (task: FollowupTaskWithCustomer) => {
    try {
      await followupTaskApi.updateStatus(task.id, "processing");
      loadData();
    } catch (error) {
      console.error("更新任务状态失败:", error);
    }
  };

  const handleOpenCompleteModal = (task: FollowupTaskWithCustomer) => {
    setSelectedTask(task);
    setCompleteForm({
      channel: "phone",
      content: "",
      feedback: "",
      hasAppointment: false,
      appointmentDate: "",
    });
    setSuccess(false);
    setShowCompleteModal(true);
  };

  const handleCompleteTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask) return;

    setSubmitting(true);
    try {
      await followupTaskApi.complete(selectedTask.id, completeForm);
      setSuccess(true);
      setTimeout(() => {
        setShowCompleteModal(false);
        setSelectedTask(null);
        loadData();
      }, 1500);
    } catch (error) {
      console.error("完成任务失败:", error);
      alert("保存失败，请重试");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelTask = async (task: FollowupTaskWithCustomer) => {
    if (!confirm("确定要取消这个任务吗？")) return;
    try {
      await followupTaskApi.updateStatus(task.id, "cancelled");
      loadData();
    } catch (error) {
      console.error("取消任务失败:", error);
    }
  };

  const filteredTasks = tasks.filter((task) => {
    if (filterStatus !== "all" && task.status !== filterStatus) return false;
    if (filterType !== "all" && task.taskType !== filterType) return false;
    if (filterUrgency !== "all" && task.urgency !== filterUrgency)
      return false;
    return true;
  });

  const urgentTasks = filteredTasks.filter((t) => t.urgency >= 4);

  const channelOptions = [
    { value: "phone", label: "电话", icon: PhoneCall },
    { value: "wechat", label: "微信", icon: MessageCircle },
    { value: "visit", label: "到店", icon: Users },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-warm-brown">
            回访任务工作台
          </h1>
          <p className="text-warm-brown/60 mt-1">
            {new Date().toLocaleDateString("zh-CN", {
              year: "numeric",
              month: "long",
              day: "numeric",
              weekday: "long",
            })}
          </p>
        </div>
        <button
          onClick={handleGenerateTasks}
          disabled={generating}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-warm-brown to-caramel text-white rounded-xl hover:opacity-90 transition-opacity font-medium disabled:opacity-50"
        >
          <RefreshCw
            className={`w-4 h-4 ${generating ? "animate-spin" : ""}`}
          />
          {generating ? "生成中..." : "生成今日任务"}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="photo-paper rounded-xl p-5 shadow-card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-vintage-red/10 flex items-center justify-center">
              <ClipboardList className="w-6 h-6 text-vintage-red" />
            </div>
            <div>
              <p className="text-warm-brown/60 text-sm">今日任务总数</p>
              <p className="font-display text-2xl font-bold text-warm-brown">
                {stats?.totalTasks || 0}
              </p>
            </div>
          </div>
        </div>
        <div className="photo-paper rounded-xl p-5 shadow-card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
              <Clock className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <p className="text-warm-brown/60 text-sm">待处理</p>
              <p className="font-display text-2xl font-bold text-amber-600">
                {stats?.pendingTasks || 0}
              </p>
            </div>
          </div>
        </div>
        <div className="photo-paper rounded-xl p-5 shadow-card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center">
              <Target className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-warm-brown/60 text-sm">当日完成率</p>
              <p className="font-display text-2xl font-bold text-green-600">
                {stats?.completionRate || 0}%
              </p>
            </div>
          </div>
        </div>
        <div className="photo-paper rounded-xl p-5 shadow-card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-caramel/10 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-caramel" />
            </div>
            <div>
              <p className="text-warm-brown/60 text-sm">预约转化数</p>
              <p className="font-display text-2xl font-bold text-caramel">
                {stats?.conversionCount || 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {urgentTasks.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-red-700 mb-2">
            <AlertCircle className="w-5 h-5" />
            <span className="font-semibold">
              有 {urgentTasks.length} 个紧急任务需要优先处理
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {urgentTasks.slice(0, 5).map((task) => (
              <span
                key={task.id}
                className="px-3 py-1 bg-white rounded-full text-sm text-red-700 border border-red-200"
              >
                {task.customer.name} -{" "}
                {task.taskType === "anniversary"
                  ? getAnniversaryTypeLabel(task.anniversaryType)
                  : `沉睡${task.daysInactive}天`}
              </span>
            ))}
            {urgentTasks.length > 5 && (
              <span className="px-3 py-1 text-sm text-red-600">
                还有 {urgentTasks.length - 5} 个...
              </span>
            )}
          </div>
        </div>
      )}

      <div className="photo-paper rounded-xl shadow-card overflow-hidden">
        <div className="p-4 border-b border-cream/50">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-warm-brown/50" />
              <span className="text-sm text-warm-brown/60">筛选：</span>
            </div>

            <div className="flex items-center gap-1">
              <span className="text-xs text-warm-brown/50">状态</span>
              {[
                { value: "all", label: "全部" },
                { value: "pending", label: "待处理" },
                { value: "processing", label: "处理中" },
                { value: "completed", label: "已完成" },
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() =>
                    setFilterStatus(option.value as "all" | FollowupTaskStatus)
                  }
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    filterStatus === option.value
                      ? "bg-caramel text-white"
                      : "bg-cream/50 text-warm-brown/60 hover:bg-cream"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <span className="text-xs text-warm-brown/50">类型</span>
              {[
                { value: "all", label: "全部" },
                { value: "anniversary", label: "纪念日" },
                { value: "inactive", label: "久未到店" },
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() =>
                    setFilterType(option.value as "all" | FollowupTaskType)
                  }
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    filterType === option.value
                      ? "bg-ink-green text-white"
                      : "bg-cream/50 text-warm-brown/60 hover:bg-cream"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <span className="text-xs text-warm-brown/50">紧急程度</span>
              {[
                { value: "all", label: "全部" },
                { value: 5, label: "紧急" },
                { value: 4, label: "高" },
                { value: 3, label: "中" },
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() =>
                    setFilterUrgency(
                      option.value as "all" | UrgencyLevel,
                    )
                  }
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    filterUrgency === option.value
                      ? "bg-vintage-red text-white"
                      : "bg-cream/50 text-warm-brown/60 hover:bg-cream"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-pulse text-warm-brown">加载中...</div>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="text-center py-12 text-warm-brown/50">
              <ClipboardList className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>暂无回访任务</p>
              <p className="text-sm mt-1">点击上方「生成今日任务」按钮</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTasks.map((task, index) => (
                <div
                  key={task.id}
                  className={`bg-cream/30 rounded-xl p-4 opacity-0 animate-fade-in-up transition-all hover:bg-cream/50 ${
                    task.status === "completed" ? "opacity-70" : ""
                  }`}
                  style={{
                    animationFillMode: "forwards",
                    animationDelay: `${index * 0.03}s`,
                  }}
                >
                  <div className="flex items-start gap-4">
                    <div className="flex flex-col items-center gap-1">
                      <div
                        className={`w-3 h-3 rounded-full ${getUrgencyDotColor(
                          task.urgency,
                        )}`}
                      />
                      <div className="w-px h-full bg-cream" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          {task.taskType === "anniversary" ? (
                            <Gift className="w-4 h-4 text-caramel" />
                          ) : (
                            <Moon className="w-4 h-4 text-ink-green" />
                          )}
                          <span className="font-semibold text-warm-brown">
                            {task.customer.name}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-medium ${getTierColor(
                              task.customer.tier,
                            )}`}
                          >
                            {getTierLabel(task.customer.tier)}
                          </span>
                        </div>

                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getTaskStatusColor(
                            task.status,
                          )}`}
                        >
                          {getTaskStatusLabel(task.status)}
                        </span>

                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getUrgencyColor(
                            task.urgency,
                          )}`}
                        >
                          {getUrgencyLabel(task.urgency)}
                        </span>

                        <span className="px-2 py-0.5 rounded text-xs bg-warm-brown/10 text-warm-brown">
                          {getTaskTypeLabel(task.taskType)}
                        </span>

                        {task.taskType === "anniversary" && (
                          <span className="px-2 py-0.5 rounded text-xs bg-caramel/10 text-caramel">
                            {getAnniversaryTypeLabel(task.anniversaryType)}
                            {task.daysUntil !== undefined &&
                              task.daysUntil >= 0 &&
                              ` · ${task.daysUntil}天后`}
                          </span>
                        )}

                        {task.taskType === "inactive" && (
                          <span className="px-2 py-0.5 rounded text-xs bg-ink-green/10 text-ink-green">
                            沉睡 {task.daysInactive} 天
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-4 text-sm text-warm-brown/60 mb-3 flex-wrap">
                        <span className="flex items-center gap-1">
                          <PhoneCall className="w-3.5 h-3.5" />
                          {task.customer.phone}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          截止：{formatDate(task.dueDate)}
                        </span>
                        {task.followup && (
                          <span className="flex items-center gap-1 text-green-600">
                            <CheckCircle className="w-3.5 h-3.5" />
                            {getChannelLabel(task.followup.channel)}回访 ·{" "}
                            {task.followup.hasAppointment && "已预约"}
                          </span>
                        )}
                      </div>

                      {task.followup && (
                        <div className="bg-white/50 rounded-lg p-3 text-sm">
                          <p className="text-warm-brown mb-1">
                            <span className="font-medium">沟通内容：</span>
                            {task.followup.content}
                          </p>
                          {task.followup.feedback && (
                            <p className="text-warm-brown/60">
                              <span className="font-medium">客户反馈：</span>
                              {task.followup.feedback}
                            </p>
                          )}
                        </div>
                      )}

                      {task.status !== "completed" &&
                        task.status !== "cancelled" && (
                          <div className="flex items-center gap-2 mt-3">
                            {task.status === "pending" && (
                              <button
                                onClick={() => handleStartTask(task)}
                                className="flex items-center gap-1 px-4 py-2 bg-blue-500/10 text-blue-600 rounded-lg hover:bg-blue-500/20 transition-colors text-sm font-medium"
                              >
                                <Zap className="w-4 h-4" />
                                开始处理
                              </button>
                            )}
                            <button
                              onClick={() => handleOpenCompleteModal(task)}
                              className="flex items-center gap-1 px-4 py-2 bg-gradient-to-r from-warm-brown to-caramel text-white rounded-lg hover:opacity-90 transition-opacity text-sm font-medium"
                            >
                              <CheckCircle className="w-4 h-4" />
                              完成回访
                            </button>
                            <button
                              onClick={() => handleCancelTask(task)}
                              className="px-4 py-2 text-warm-brown/50 hover:text-warm-brown transition-colors text-sm"
                            >
                              取消任务
                            </button>
                          </div>
                        )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showCompleteModal && selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
          {success ? (
            <div className="bg-white rounded-2xl p-8 text-center animate-slide-up max-w-sm mx-4">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="font-display text-xl font-semibold text-warm-brown mb-2">
                回访任务已完成
              </h3>
              <p className="text-warm-brown/60">感谢您的用心服务</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full mx-4 overflow-hidden animate-slide-up">
              <div className="bg-gradient-to-r from-warm-brown to-caramel p-4 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                    <PhoneCall className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-semibold">
                      完成回访
                    </h3>
                    <p className="text-white/80 text-sm">
                      {selectedTask.customer.name} ·{" "}
                      {getTierLabel(selectedTask.customer.tier)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowCompleteModal(false)}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={handleCompleteTask}
                className="p-6 space-y-5"
              >
                <div className="flex items-center gap-3 p-3 bg-cream/30 rounded-xl">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getTierColor(
                      selectedTask.customer.tier,
                    )}`}
                  >
                    {getTierLabel(selectedTask.customer.tier)}
                  </span>
                  <span className="text-warm-brown/70">
                    {selectedTask.customer.phone}
                  </span>
                  <span className="text-warm-brown/70">
                    {getTaskTypeLabel(selectedTask.taskType)}
                  </span>
                </div>

                <div>
                  <label className="block text-sm font-medium text-warm-brown mb-2">
                    回访方式
                  </label>
                  <div className="flex gap-3">
                    {channelOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() =>
                          setCompleteForm({
                            ...completeForm,
                            channel: option.value as "phone" | "wechat" | "visit",
                          })
                        }
                        className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 transition-all ${
                          completeForm.channel === option.value
                            ? "border-caramel bg-caramel/10 text-caramel"
                            : "border-cream hover:border-caramel/50 text-warm-brown/60"
                        }`}
                      >
                        <option.icon className="w-4 h-4" />
                        <span>{option.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-warm-brown mb-2">
                    沟通内容
                  </label>
                  <textarea
                    value={completeForm.content}
                    onChange={(e) =>
                      setCompleteForm({
                        ...completeForm,
                        content: e.target.value,
                      })
                    }
                    placeholder="记录与客户的沟通内容..."
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl border-2 border-cream focus:border-caramel focus:outline-none resize-none transition-colors text-warm-brown placeholder:text-warm-brown/30"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-warm-brown mb-2">
                    客户反馈
                  </label>
                  <textarea
                    value={completeForm.feedback}
                    onChange={(e) =>
                      setCompleteForm({
                        ...completeForm,
                        feedback: e.target.value,
                      })
                    }
                    placeholder="客户的意见或建议（选填）"
                    rows={2}
                    className="w-full px-4 py-3 rounded-xl border-2 border-cream focus:border-caramel focus:outline-none resize-none transition-colors text-warm-brown placeholder:text-warm-brown/30"
                  />
                </div>

                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={completeForm.hasAppointment}
                      onChange={(e) =>
                        setCompleteForm({
                          ...completeForm,
                          hasAppointment: e.target.checked,
                        })
                      }
                      className="w-5 h-5 rounded text-caramel border-cream focus:ring-caramel"
                    />
                    <span className="text-warm-brown">已预约新拍摄</span>
                  </label>
                </div>

                {completeForm.hasAppointment && (
                  <div>
                    <label className="block text-sm font-medium text-warm-brown mb-2">
                      <Calendar className="w-4 h-4 inline mr-1" />
                      预约日期
                    </label>
                    <input
                      type="date"
                      value={completeForm.appointmentDate}
                      onChange={(e) =>
                        setCompleteForm({
                          ...completeForm,
                          appointmentDate: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 rounded-xl border-2 border-cream focus:border-caramel focus:outline-none transition-colors text-warm-brown"
                      required={completeForm.hasAppointment}
                    />
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCompleteModal(false)}
                    className="flex-1 py-3 px-6 rounded-xl border-2 border-cream text-warm-brown/60 hover:bg-cream/50 transition-colors font-medium"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || !completeForm.content}
                    className="flex-1 py-3 px-6 rounded-xl bg-gradient-to-r from-warm-brown to-caramel text-white hover:opacity-90 transition-opacity font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? "保存中..." : "完成任务"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
