import type {
  CustomerTier,
  FollowupTaskStatus,
  FollowupTaskType,
  AnniversaryType,
  UrgencyLevel,
} from "../../shared/types";

export function formatCurrency(amount: number): string {
  return `¥${amount.toLocaleString("zh-CN")}`;
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  return date.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatDateShort(dateStr: string): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  return date.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

export function getDaysSince(dateStr: string): number {
  if (!dateStr) return -1;
  const now = new Date();
  const date = new Date(dateStr);
  const diff = now.getTime() - date.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export function getDaysUntilAnniversary(anniversaryStr: string): number | null {
  if (!anniversaryStr) return null;
  const now = new Date();
  const anniv = new Date(anniversaryStr);
  anniv.setFullYear(now.getFullYear());
  if (anniv < now) {
    anniv.setFullYear(now.getFullYear() + 1);
  }
  const diff = anniv.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function getTierLabel(tier: CustomerTier): string {
  switch (tier) {
    case "loyal":
      return "铁杆";
    case "regular":
      return "熟客";
    case "new":
      return "新客";
  }
}

export function getTierColor(tier: CustomerTier): string {
  switch (tier) {
    case "loyal":
      return "bg-[#8B2635] text-white";
    case "regular":
      return "bg-[#C17817] text-white";
    case "new":
      return "bg-[#2F4F4F] text-white";
  }
}

export function getTierBorderColor(tier: CustomerTier): string {
  switch (tier) {
    case "loyal":
      return "border-l-[#8B2635]";
    case "regular":
      return "border-l-[#C17817]";
    case "new":
      return "border-l-[#2F4F4F]";
  }
}

export function getAnniversaryLabel(type: string): string {
  switch (type) {
    case "wedding":
      return "结婚纪念日";
    case "birthday":
      return "生日";
    default:
      return "纪念日";
  }
}

export function getChannelLabel(channel: string): string {
  switch (channel) {
    case "phone":
      return "电话";
    case "wechat":
      return "微信";
    case "visit":
      return "到店";
    default:
      return channel;
  }
}

export function generatePlaceholderImage(seed: string, type: string): string {
  const prompts: Record<string, string> = {
    婚纱照: "wedding%20photography%20couple%20elegant%20studio",
    百天照: "baby%20photography%20newborn%20soft%20light",
    全家福: "family%20portrait%20studio%20photography%20warm",
    生日照: "birthday%20portrait%20celebration%20happy",
    纪念照: "anniversary%20couple%20portrait%20romantic",
    毕业照: "graduation%20portrait%20cap%20gown%20achievement",
    default: "portrait%20photography%20studio%20warm%20tone",
  };
  const prompt = prompts[type] || prompts["default"];
  return `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${prompt}&image_size=square_hd`;
}

export function getTaskStatusLabel(status: FollowupTaskStatus): string {
  switch (status) {
    case "pending":
      return "待处理";
    case "processing":
      return "处理中";
    case "completed":
      return "已完成";
    case "cancelled":
      return "已取消";
  }
}

export function getTaskStatusColor(status: FollowupTaskStatus): string {
  switch (status) {
    case "pending":
      return "bg-amber-100 text-amber-700";
    case "processing":
      return "bg-blue-100 text-blue-700";
    case "completed":
      return "bg-green-100 text-green-700";
    case "cancelled":
      return "bg-gray-100 text-gray-600";
  }
}

export function getTaskTypeLabel(type: FollowupTaskType): string {
  switch (type) {
    case "anniversary":
      return "纪念日回访";
    case "inactive":
      return "沉睡客户唤醒";
  }
}

export function getAnniversaryTypeLabel(type?: AnniversaryType): string {
  switch (type) {
    case "wedding":
      return "结婚纪念日";
    case "birthday":
      return "客户生日";
    case "child_birthday":
      return "孩子生日";
    default:
      return "纪念日";
  }
}

export function getUrgencyLabel(urgency: UrgencyLevel): string {
  switch (urgency) {
    case 1:
      return "低";
    case 2:
      return "较低";
    case 3:
      return "中";
    case 4:
      return "高";
    case 5:
      return "紧急";
  }
}

export function getUrgencyColor(urgency: UrgencyLevel): string {
  switch (urgency) {
    case 1:
      return "bg-gray-100 text-gray-600";
    case 2:
      return "bg-blue-100 text-blue-600";
    case 3:
      return "bg-yellow-100 text-yellow-700";
    case 4:
      return "bg-orange-100 text-orange-700";
    case 5:
      return "bg-red-100 text-red-700";
  }
}

export function getUrgencyDotColor(urgency: UrgencyLevel): string {
  switch (urgency) {
    case 1:
      return "bg-gray-400";
    case 2:
      return "bg-blue-500";
    case 3:
      return "bg-yellow-500";
    case 4:
      return "bg-orange-500";
    case 5:
      return "bg-red-500";
  }
}
