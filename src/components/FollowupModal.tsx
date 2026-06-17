import { useState } from 'react';
import { X, Phone, MessageCircle, Users, Calendar, CheckCircle } from 'lucide-react';
import type { Customer } from '../../shared/types';
import { followupApi } from '../api/client';
import { getTierLabel, getTierColor } from '../utils';

interface FollowupModalProps {
  customer: Customer;
  followupType: 'anniversary' | 'inactive' | 'other';
  onClose: () => void;
  onSuccess?: () => void;
}

export default function FollowupModal({
  customer,
  followupType,
  onClose,
  onSuccess,
}: FollowupModalProps) {
  const [formData, setFormData] = useState({
    channel: 'phone' as 'phone' | 'wechat' | 'visit',
    content: '',
    feedback: '',
    hasAppointment: false,
    appointmentDate: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await followupApi.create({
        customerId: customer.id,
        followupDate: new Date().toISOString().split('T')[0],
        followupType,
        channel: formData.channel,
        content: formData.content,
        feedback: formData.feedback || undefined,
        hasAppointment: formData.hasAppointment,
        appointmentDate: formData.appointmentDate || undefined,
      });

      setSuccess(true);
      setTimeout(() => {
        onSuccess?.();
        onClose();
      }, 1500);
    } catch (error) {
      console.error('提交回访记录失败:', error);
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
        <div className="bg-white rounded-2xl p-8 text-center animate-slide-up max-w-sm mx-4">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="font-display text-xl font-semibold text-warm-brown mb-2">
            回访记录已保存
          </h3>
          <p className="text-warm-brown/60">感谢您的用心服务</p>
        </div>
      </div>
    );
  }

  const channelOptions = [
    { value: 'phone', label: '电话', icon: Phone },
    { value: 'wechat', label: '微信', icon: MessageCircle },
    { value: 'visit', label: '到店', icon: Users },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full mx-4 overflow-hidden animate-slide-up">
        <div className="bg-gradient-to-r from-warm-brown to-caramel p-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold">回访登记</h3>
              <p className="text-white/80 text-sm">
                {customer.name} · {getTierLabel(customer.tier)}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="flex items-center gap-3 p-3 bg-cream/30 rounded-xl">
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getTierColor(
                customer.tier
              )}`}
            >
              {getTierLabel(customer.tier)}
            </span>
            <span className="text-warm-brown/70">{customer.phone}</span>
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
                    setFormData({
                      ...formData,
                      channel: option.value as any,
                    })
                  }
                  className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 transition-all ${
                    formData.channel === option.value
                      ? 'border-caramel bg-caramel/10 text-caramel'
                      : 'border-cream hover:border-caramel/50 text-warm-brown/60'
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
              value={formData.content}
              onChange={(e) =>
                setFormData({ ...formData, content: e.target.value })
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
              value={formData.feedback}
              onChange={(e) =>
                setFormData({ ...formData, feedback: e.target.value })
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
                checked={formData.hasAppointment}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    hasAppointment: e.target.checked,
                  })
                }
                className="w-5 h-5 rounded text-caramel border-cream focus:ring-caramel"
              />
              <span className="text-warm-brown">已预约新拍摄</span>
            </label>
          </div>

          {formData.hasAppointment && (
            <div>
              <label className="block text-sm font-medium text-warm-brown mb-2">
                <Calendar className="w-4 h-4 inline mr-1" />
                预约日期
              </label>
              <input
                type="date"
                value={formData.appointmentDate}
                onChange={(e) =>
                  setFormData({ ...formData, appointmentDate: e.target.value })
                }
                className="w-full px-4 py-3 rounded-xl border-2 border-cream focus:border-caramel focus:outline-none transition-colors text-warm-brown"
                required={formData.hasAppointment}
              />
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-6 rounded-xl border-2 border-cream text-warm-brown/60 hover:bg-cream/50 transition-colors font-medium"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={submitting || !formData.content}
              className="flex-1 py-3 px-6 rounded-xl bg-gradient-to-r from-warm-brown to-caramel text-white hover:opacity-90 transition-opacity font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? '保存中...' : '保存回访记录'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
