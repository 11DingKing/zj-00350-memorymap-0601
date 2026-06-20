## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层"
        A["React 18 + TypeScript"]
        B["Vite 构建工具"]
        C["TailwindCSS 3 样式"]
        D["React Router 路由"]
        E["Axios HTTP 客户端"]
        F["Recharts 图表库"]
    end

    subgraph "后端层"
        G["Node.js + Express 4"]
        H["TypeScript"]
        I["RESTful API 接口"]
        J["CORS 跨域处理"]
    end

    subgraph "数据层"
        K["SQLite 数据库"]
        L["better-sqlite3 驱动"]
        M["数据库初始化脚本"]
    end

    A --> E
    E --> I
    I --> J
    J --> G
    G --> L
    L --> K
    A --> D
    A --> C
    A --> F
    B --> A
```

## 2. 技术描述

- **前端**：React@18 + TypeScript + Vite + TailwindCSS@3 + React Router + Axios + Recharts
- **后端**：Node.js + Express@4 + TypeScript + better-sqlite3
- **数据库**：SQLite（文件型数据库，零配置，便于单机部署）
- **初始化工具**：Vite 脚手架初始化前端项目，手动搭建后端 Express 项目

**技术选型理由**：

- SQLite 无需单独安装数据库服务，单文件存储，适合中小规模影楼使用
- 前后端分离架构，前端负责界面交互，后端负责业务逻辑和数据持久化
- TypeScript 全栈使用，保证类型安全，减少运行时错误
- TailwindCSS 快速实现复古暖调的 UI 设计
- Recharts 实现数据统计图表

## 3. 目录结构

```
zj-00350-memorymap/
├── client/                    # 前端项目
│   ├── src/
│   │   ├── components/        # 公共组件
│   │   │   ├── Layout.tsx     # 布局组件（侧边栏+内容区）
│   │   │   ├── CustomerCard.tsx
│   │   │   ├── Timeline.tsx
│   │   │   └── StatsCard.tsx
│   │   ├── pages/             # 页面组件
│   │   │   ├── Dashboard.tsx  # 工作台
│   │   │   ├── CustomerList.tsx
│   │   │   ├── CustomerDetail.tsx
│   │   │   ├── FollowupList.tsx
│   │   │   └── Statistics.tsx
│   │   ├── types/             # TypeScript 类型定义
│   │   ├── api/               # API 请求封装
│   │   ├── utils/             # 工具函数
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css          # TailwindCSS 入口
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
├── server/                    # 后端项目
│   ├── src/
│   │   ├── routes/            # 路由定义
│   │   │   ├── customers.ts
│   │   │   ├── photoshoots.ts
│   │   │   ├── followups.ts
│   │   │   └── statistics.ts
│   │   ├── db/                # 数据库相关
│   │   │   ├── init.ts        # 数据库初始化和建表
│   │   │   ├── seed.ts        # 示例数据注入
│   │   │   └── index.ts       # 数据库连接
│   │   ├── types/             # 类型定义
│   │   ├── utils/             # 工具函数（客户分档计算等）
│   │   └── index.ts           # 服务入口
│   └── package.json
└── README.md
```

## 4. 路由定义

### 前端路由

| 路由路径         | 页面       | 说明                                     |
| ---------------- | ---------- | ---------------------------------------- |
| `/`              | 工作台     | 数据概览、待回访列表、老主顾 Spotlight   |
| `/customers`     | 客户档案库 | 客户列表、高级筛选                       |
| `/customers/:id` | 客户详情   | 档案信息、拍摄时间轴、家族图谱、回访记录 |
| `/followups`     | 回访管理   | 待回访池、回访历史                       |
| `/statistics`    | 数据统计   | 客户分档、月度报表                       |

### 后端 API 路由

| 方法 | 路径                             | 说明                     |
| ---- | -------------------------------- | ------------------------ |
| GET  | `/api/customers`                 | 获取客户列表（支持筛选） |
| GET  | `/api/customers/:id`             | 获取客户详情             |
| POST | `/api/customers`                 | 新增客户                 |
| PUT  | `/api/customers/:id`             | 更新客户信息             |
| GET  | `/api/customers/:id/photoshoots` | 获取客户拍摄记录         |
| POST | `/api/photoshoots`               | 新增拍摄记录             |
| GET  | `/api/followups/pending`         | 获取待回访客户列表       |
| GET  | `/api/followups`                 | 获取回访历史             |
| POST | `/api/followups`                 | 新增回访记录             |
| GET  | `/api/statistics/overview`       | 获取首页统计概览         |
| GET  | `/api/statistics/tier-breakdown` | 获取客户分档统计         |
| GET  | `/api/statistics/monthly`        | 获取月度统计数据         |
| GET  | `/api/customers/:id/family`      | 获取客户家族关系         |

## 5. API 定义

```typescript
// 客户分档类型
type CustomerTier = 'new' | 'regular' | 'loyal';

// 客户信息
interface Customer {
  id: number;
  name: string;
  phone: string;
  address?: string;
  weddingAnniversary?: string;
  birthday?: string;
  familyId?: string;
  familyRole?: string;
  tier: CustomerTier;
  totalVisits: number;
  totalSpent: number;
  lastVisitDate?: string;
  createdAt: string;
  updatedAt: string;
}

// 拍摄记录
interface Photoshoot {
  id: number;
  customerId: number;
  shootDate: string;
  shootType: string;
  packageName: string;
  amount: number;
  photoCount: number;
  notes?: string;
  thumbnailUrl?: string;
  createdAt: string;
}

// 回访记录
interface Followup {
  id: number;
  customerId: number;
  followupDate: string;
  followupType: 'anniversary' | 'inactive' | 'other';
  channel: 'phone' | 'wechat' | 'visit';
  content: string;
  feedback?: string;
  hasAppointment: boolean;
  appointmentDate?: string;
  createdAt: string;
}

// 家族关系
interface FamilyMember {
  customerId: number;
  name: string;
  relationship: string;
  tier: CustomerTier;
  totalVisits: number;
  totalSpent: number;
}

// 统计数据
interface StatsOverview {
  todayFollowups: number;
  monthFollowups: number;
  conversionRate: number;
  loyalCustomerCount: number;
}

interface TierBreakdown {
  tier: CustomerTier;
  count: number;
  percentage: number;
  totalSpent: number;
}

interface MonthlyStats {
  month: string;
  followupCount: number;
  appointmentCount: number;
  conversionRate: number;
  repeatCustomerCount: number;
  repeatCustomerRate: number;
}
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    CUSTOMER ||--o{ PHOTOSHOOT : has
    CUSTOMER ||--o{ FOLLOWUP : has
    CUSTOMER }o--o| FAMILY : belongs_to

    CUSTOMER {
        INTEGER id PK
        TEXT name
        TEXT phone
        TEXT address
        TEXT wedding_anniversary
        TEXT birthday
        TEXT family_id
        TEXT family_role
        TEXT tier
        INTEGER total_visits
        REAL total_spent
        TEXT last_visit_date
        TEXT created_at
        TEXT updated_at
    }

    PHOTOSHOOT {
        INTEGER id PK
        INTEGER customer_id FK
        TEXT shoot_date
        TEXT shoot_type
        TEXT package_name
        REAL amount
        INTEGER photo_count
        TEXT notes
        TEXT thumbnail_url
        TEXT created_at
    }

    FOLLOWUP {
        INTEGER id PK
        INTEGER customer_id FK
        TEXT followup_date
        TEXT followup_type
        TEXT channel
        TEXT content
        TEXT feedback
        INTEGER has_appointment
        TEXT appointment_date
        TEXT created_at
    }

    FAMILY {
        TEXT id PK
        TEXT family_name
        TEXT created_at
    }
```

### 6.2 DDL 语句

```sql
-- 客户表
CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT,
  wedding_anniversary TEXT,
  birthday TEXT,
  family_id TEXT,
  family_role TEXT,
  tier TEXT NOT NULL DEFAULT 'new',
  total_visits INTEGER NOT NULL DEFAULT 0,
  total_spent REAL NOT NULL DEFAULT 0,
  last_visit_date TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_customers_tier ON customers(tier);
CREATE INDEX IF NOT EXISTS idx_customers_family ON customers(family_id);
CREATE INDEX IF NOT EXISTS idx_customers_last_visit ON customers(last_visit_date);

-- 拍摄记录表
CREATE TABLE IF NOT EXISTS photoshoots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER NOT NULL,
  shoot_date TEXT NOT NULL,
  shoot_type TEXT NOT NULL,
  package_name TEXT NOT NULL,
  amount REAL NOT NULL,
  photo_count INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  thumbnail_url TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE INDEX IF NOT EXISTS idx_photoshoots_customer ON photoshoots(customer_id);
CREATE INDEX IF NOT EXISTS idx_photoshoots_date ON photoshoots(shoot_date);

-- 回访记录表
CREATE TABLE IF NOT EXISTS followups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER NOT NULL,
  followup_date TEXT NOT NULL,
  followup_type TEXT NOT NULL,
  channel TEXT NOT NULL,
  content TEXT NOT NULL,
  feedback TEXT,
  has_appointment INTEGER NOT NULL DEFAULT 0,
  appointment_date TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE INDEX IF NOT EXISTS idx_followups_customer ON followups(customer_id);
CREATE INDEX IF NOT EXISTS idx_followups_date ON followups(followup_date);

-- 家族表（用于家族分组）
CREATE TABLE IF NOT EXISTS families (
  id TEXT PRIMARY KEY,
  family_name TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### 6.3 客户分档规则

```typescript
// 客户分档逻辑
function calculateCustomerTier(visits: number, spent: number): CustomerTier {
  if (visits >= 5 || spent >= 20000) {
    return 'loyal'; // 铁杆客户
  } else if (visits >= 2 || spent >= 5000) {
    return 'regular'; // 熟客
  } else {
    return 'new'; // 新客
  }
}
```

## 7. 服务器架构

```mermaid
graph TD
    A["HTTP 请求"] --> B["CORS 中间件"]
    B --> C["Express 路由"]

    subgraph "路由层"
        C --> D["/api/customers"]
        C --> E["/api/photoshoots"]
        C --> F["/api/followups"]
        C --> G["/api/statistics"]
    end

    subgraph "服务层"
        D --> H["CustomerService"]
        E --> I["PhotoshootService"]
        F --> J["FollowupService"]
        G --> K["StatisticsService"]
    end

    subgraph "数据访问层"
        H --> L["Database (SQLite)"]
        I --> L
        J --> L
        K --> L
    end

    L --> M["数据文件 (memorymap.db)"]
```

## 8. 示例数据规划

预置 3 户经典老客户家族，每家都有 10-20 年的拍摄记录：

1. **王家**（三代同堂）：
   - 王建国 & 李秀兰：1998年结婚照 → 2002年儿子百天照 → 2010年全家福 → 2015年儿子婚纱照 → 2018年孙子百天照 → 2023年金婚纪念照
2. **李家**：
   - 李明 & 张芳：2005年结婚照 → 2008年女儿百天照 → 2013年全家福 → 2018年女儿10岁生日照 → 2023年全家福
3. **陈家**：
   - 陈强 & 刘梅：2000年结婚照 → 2003年双胞胎百天照 → 2010年全家福 → 2015年双胞胎12岁生日照 → 2020年全家福 → 2025年银婚纪念照
