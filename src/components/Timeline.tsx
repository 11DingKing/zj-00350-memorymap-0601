import { useState } from 'react';
import { Camera, Clock, DollarSign, Image } from 'lucide-react';
import type { Photoshoot } from '../../shared/types';
import {
  formatCurrency,
  formatDate,
  generatePlaceholderImage,
} from '../utils';

interface TimelineProps {
  photoshoots: Photoshoot[];
}

export default function Timeline({ photoshoots }: TimelineProps) {
  const [selectedShoot, setSelectedShoot] = useState<number | null>(null);
  const [hoveredShoot, setHoveredShoot] = useState<number | null>(null);

  if (photoshoots.length === 0) {
    return (
      <div className="text-center py-12 text-warm-brown/50">
        <Camera className="w-12 h-12 mx-auto mb-3 opacity-30" />
        <p>暂无拍摄记录</p>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-caramel via-warm-brown to-cream" />

      <div className="space-y-8">
        {photoshoots.map((shoot, index) => {
          const isHovered = hoveredShoot === shoot.id;
          const isSelected = selectedShoot === shoot.id;

          return (
            <div
              key={shoot.id}
              className="relative pl-16 opacity-0 animate-fade-in-up"
              style={{ animationFillMode: 'forwards', animationDelay: `${index * 0.1}s` }}
            >
              <div
                className={`absolute left-4 w-5 h-5 rounded-full border-4 transition-all duration-300 ${
                  isHovered || isSelected
                    ? 'bg-caramel border-old-gold timeline-node-active scale-125'
                    : 'bg-white border-warm-brown'
                }`}
                onMouseEnter={() => setHoveredShoot(shoot.id)}
                onMouseLeave={() => setHoveredShoot(null)}
                onClick={() => setSelectedShoot(isSelected ? null : shoot.id)}
              />

              <div
                className={`photo-paper rounded-xl p-4 shadow-card transition-all duration-300 cursor-pointer ${
                  isHovered || isSelected
                    ? 'shadow-photo-hover -translate-y-1'
                    : ''
                } ${isSelected ? 'ring-2 ring-caramel' : ''}`}
                onClick={() => setSelectedShoot(isSelected ? null : shoot.id)}
              >
                <div className="flex gap-4">
                  <div className="relative w-24 h-24 flex-shrink-0 overflow-hidden rounded-lg photo-frame">
                    <img
                      src={generatePlaceholderImage(
                        shoot.id.toString(),
                        shoot.shootType
                      )}
                      alt={shoot.packageName}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 hover:opacity-100 transition-opacity flex items-end justify-center pb-1">
                      <Image className="w-4 h-4 text-white" />
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-display text-lg font-semibold text-warm-brown">
                          {shoot.shootType}
                        </h4>
                        <p className="text-sm text-warm-brown/60">
                          {shoot.packageName}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-display text-xl font-bold text-caramel">
                          {formatCurrency(shoot.amount)}
                        </p>
                        <p className="text-xs text-warm-brown/50">
                          {shoot.photoCount} 张照片
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-warm-brown/60">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{formatDate(shoot.shootDate)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <DollarSign className="w-3.5 h-3.5" />
                        <span>{formatCurrency(shoot.amount)}</span>
                      </div>
                    </div>

                    {shoot.notes && (
                      <p className="mt-2 text-sm text-warm-brown/70 bg-cream/30 rounded-lg p-2">
                        {shoot.notes}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
