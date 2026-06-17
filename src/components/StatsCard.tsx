import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon: LucideIcon;
  gradient: string;
  delay?: number;
}

export default function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  gradient,
  delay = 0,
}: StatsCardProps) {
  return (
    <div
      className={`photo-paper rounded-2xl p-6 shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1 opacity-0 animate-fade-in-up grain-overlay stagger-${delay}`}
      style={{ animationFillMode: 'forwards' }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-warm-brown/60 text-sm mb-1">{title}</p>
          <p className="font-display text-4xl font-bold text-warm-brown">
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-warm-brown/50 mt-2">{subtitle}</p>
          )}
        </div>
        <div
          className={`w-14 h-14 rounded-xl flex items-center justify-center ${gradient} shadow-lg`}
        >
          <Icon className="w-7 h-7 text-white" />
        </div>
      </div>
    </div>
  );
}
