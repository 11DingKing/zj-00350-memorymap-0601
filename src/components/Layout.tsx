import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  Home,
  Users,
  PhoneCall,
  BarChart3,
  Menu,
  X,
  Camera,
  ClipboardList,
} from "lucide-react";

const navItems = [
  { path: "/", label: "工作台", icon: Home },
  { path: "/followup-tasks", label: "回访任务", icon: ClipboardList },
  { path: "/customers", label: "客户档案", icon: Users },
  { path: "/followups", label: "回访记录", icon: PhoneCall },
  { path: "/statistics", label: "数据统计", icon: BarChart3 },
];

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen bg-milk overflow-hidden">
      <aside
        className={`${
          sidebarOpen ? "w-60" : "w-16"
        } bg-gradient-to-b from-warm-brown to-[#6B4F0F] text-white transition-all duration-300 flex flex-col shadow-xl`}
      >
        <div className="p-4 border-b border-white/10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-old-gold/20 flex items-center justify-center flex-shrink-0">
            <Camera className="w-6 h-6 text-old-gold" />
          </div>
          {sidebarOpen && (
            <div className="overflow-hidden">
              <h1 className="font-display text-lg font-semibold whitespace-nowrap">
                光影记忆
              </h1>
              <p className="text-xs text-white/60 whitespace-nowrap">
                客户回访管理系统
              </p>
            </div>
          )}
        </div>

        <nav className="flex-1 py-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 mx-2 rounded-lg transition-all duration-200 ${
                  isActive
                    ? "bg-old-gold/30 text-old-gold font-medium"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {sidebarOpen && (
                <span className="whitespace-nowrap">{item.label}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-full flex items-center justify-center p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            {sidebarOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-hidden flex flex-col">
        <header className="h-16 bg-white/80 backdrop-blur-sm border-b border-cream flex items-center justify-between px-6 flex-shrink-0">
          <div>
            <h2 className="font-display text-warm-brown text-lg">
              {new Date().toLocaleDateString("zh-CN", {
                year: "numeric",
                month: "long",
                day: "numeric",
                weekday: "long",
              })}
            </h2>
          </div>
          <div className="flex items-center gap-2 text-sm text-warm-brown/70">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span>系统运行中</span>
          </div>
        </header>

        <div className="flex-1 overflow-auto scrollbar-thin">
          <div className="p-6 min-h-full">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
