import { useNavigate } from 'react-router-dom';
import { Phone, Calendar, Clock, ChevronRight } from 'lucide-react';
import type { Customer, PendingFollowupCustomer } from '../../shared/types';
import {
  formatCurrency,
  formatDate,
  getTierLabel,
  getTierColor,
  getTierBorderColor,
  getAnniversaryLabel,
} from '../utils';

interface CustomerCardProps {
  customer: Customer | PendingFollowupCustomer;
  showFollowupInfo?: boolean;
}

export default function CustomerCard({ customer, showFollowupInfo }: CustomerCardProps) {
  const navigate = useNavigate();
  const pending = customer as PendingFollowupCustomer;

  return (
    <div
      onClick={() => navigate(`/customers/${customer.id}`)}
      className={`photo-paper rounded-xl p-4 shadow-card hover:shadow-card-hover transition-all duration-300 cursor-pointer border-l-4 ${getTierBorderColor(
        customer.tier
      )} group opacity-0 animate-fade-in-up`}
      style={{ animationFillMode: 'forwards' }}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="font-display text-lg font-semibold text-warm-brown">
              {customer.name}
            </h3>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getTierColor(
                customer.tier
              )}`}
            >
              {getTierLabel(customer.tier)}
            </span>
          </div>

          {showFollowupInfo && pending.followupReason === 'anniversary' && (
            <div className="flex items-center gap-2 text-sm text-vintage-red mb-2">
              <Calendar className="w-4 h-4" />
              <span>
                {pending.daysUntil === 0
                  ? '今天'
                  : `${pending.daysUntil}天后`}
                是{getAnniversaryLabel(pending.anniversaryType || '')}
              </span>
            </div>
          )}

          {showFollowupInfo && pending.followupReason === 'inactive' && (
            <div className="flex items-center gap-2 text-sm text-ink-green mb-2">
              <Clock className="w-4 h-4" />
              <span>已{pending.daysInactive}天未到店</span>
            </div>
          )}

          <div className="flex items-center gap-4 text-sm text-warm-brown/60">
            <div className="flex items-center gap-1">
              <Phone className="w-3.5 h-3.5" />
              <span>{customer.phone}</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>到店 {customer.totalVisits} 次</span>
            </div>
          </div>

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-cream/50">
            <div>
              <p className="text-xs text-warm-brown/50">累计消费</p>
              <p className="font-display text-lg font-semibold text-caramel">
                {formatCurrency(customer.totalSpent)}
              </p>
            </div>
            {customer.lastVisitDate && (
              <div className="text-right">
                <p className="text-xs text-warm-brown/50">最近到店</p>
                <p className="text-sm text-warm-brown">
                  {formatDate(customer.lastVisitDate)}
                </p>
              </div>
            )}
          </div>
        </div>

        <ChevronRight className="w-5 h-5 text-warm-brown/30 group-hover:text-caramel group-hover:translate-x-1 transition-all" />
      </div>
    </div>
  );
}
