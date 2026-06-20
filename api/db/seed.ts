import { db } from "./index";
import { recalculateCustomerStats } from "../utils/customerStats";

interface SeedCustomer {
  name: string;
  phone: string;
  address: string;
  weddingAnniversary?: string;
  birthday?: string;
  familyId: string;
  familyRole: string;
}

interface SeedPhotoshoot {
  customerIdx: number;
  shootDate: string;
  shootType: string;
  packageName: string;
  amount: number;
  photoCount: number;
  notes?: string;
}

const families = [
  { id: "family-wang", familyName: "王家" },
  { id: "family-li", familyName: "李家" },
  { id: "family-chen", familyName: "陈家" },
];

const customers: SeedCustomer[] = [
  {
    name: "王建国",
    phone: "13800138001",
    address: "北京市朝阳区建国路88号",
    weddingAnniversary: "1998-05-20",
    birthday: "1972-03-15",
    familyId: "family-wang",
    familyRole: "爷爷",
  },
  {
    name: "李秀兰",
    phone: "13800138002",
    address: "北京市朝阳区建国路88号",
    weddingAnniversary: "1998-05-20",
    birthday: "1974-08-22",
    familyId: "family-wang",
    familyRole: "奶奶",
  },
  {
    name: "王浩",
    phone: "13800138003",
    address: "北京市朝阳区建国路88号",
    weddingAnniversary: "2015-10-01",
    birthday: "1980-06-10",
    familyId: "family-wang",
    familyRole: "儿子",
  },
  {
    name: "张婷",
    phone: "13800138004",
    address: "北京市朝阳区建国路88号",
    weddingAnniversary: "2015-10-01",
    birthday: "1986-12-05",
    familyId: "family-wang",
    familyRole: "儿媳",
  },
  {
    name: "王梓轩",
    phone: "13800138005",
    address: "北京市朝阳区建国路88号",
    birthday: "2018-03-12",
    familyId: "family-wang",
    familyRole: "孙子",
  },
  {
    name: "李明",
    phone: "13900139001",
    address: "北京市海淀区中关村大街1号",
    weddingAnniversary: "2005-09-10",
    birthday: "1978-11-20",
    familyId: "family-li",
    familyRole: "父亲",
  },
  {
    name: "张芳",
    phone: "13900139002",
    address: "北京市海淀区中关村大街1号",
    weddingAnniversary: "2005-09-10",
    birthday: "1980-04-18",
    familyId: "family-li",
    familyRole: "母亲",
  },
  {
    name: "李思琪",
    phone: "13900139003",
    address: "北京市海淀区中关村大街1号",
    birthday: "2008-06-25",
    familyId: "family-li",
    familyRole: "女儿",
  },
  {
    name: "陈强",
    phone: "13700137001",
    address: "北京市西城区金融街15号",
    weddingAnniversary: "2000-02-14",
    birthday: "1975-09-08",
    familyId: "family-chen",
    familyRole: "父亲",
  },
  {
    name: "刘梅",
    phone: "13700137002",
    address: "北京市西城区金融街15号",
    weddingAnniversary: "2000-02-14",
    birthday: "1977-07-12",
    familyId: "family-chen",
    familyRole: "母亲",
  },
  {
    name: "陈宇飞",
    phone: "13700137003",
    address: "北京市西城区金融街15号",
    birthday: "2003-01-08",
    familyId: "family-chen",
    familyRole: "长子",
  },
  {
    name: "陈宇翔",
    phone: "13700137004",
    address: "北京市西城区金融街15号",
    birthday: "2003-01-08",
    familyId: "family-chen",
    familyRole: "次子（双胞胎）",
  },
];

const photoshoots: SeedPhotoshoot[] = [
  {
    customerIdx: 0,
    shootDate: "1998-05-18",
    shootType: "婚纱照",
    packageName: "经典婚纱套系",
    amount: 2880,
    photoCount: 48,
    notes: "第一对预约金婚套餐的客户",
  },
  {
    customerIdx: 1,
    shootDate: "1998-05-18",
    shootType: "婚纱照",
    packageName: "经典婚纱套系",
    amount: 2880,
    photoCount: 48,
  },
  {
    customerIdx: 0,
    shootDate: "2002-08-15",
    shootType: "百天照",
    packageName: "宝宝百天纪念",
    amount: 980,
    photoCount: 36,
    notes: "儿子王浩的宝宝照",
  },
  {
    customerIdx: 0,
    shootDate: "2010-05-20",
    shootType: "全家福",
    packageName: "全家福豪华套系",
    amount: 3680,
    photoCount: 60,
    notes: "结婚12周年全家福",
  },
  {
    customerIdx: 1,
    shootDate: "2010-05-20",
    shootType: "全家福",
    packageName: "全家福豪华套系",
    amount: 3680,
    photoCount: 60,
  },
  {
    customerIdx: 2,
    shootDate: "2015-09-28",
    shootType: "婚纱照",
    packageName: "钻石婚纱套系",
    amount: 8880,
    photoCount: 120,
    notes: "儿子结婚，老客户介绍",
  },
  {
    customerIdx: 3,
    shootDate: "2015-09-28",
    shootType: "婚纱照",
    packageName: "钻石婚纱套系",
    amount: 8880,
    photoCount: 120,
  },
  {
    customerIdx: 0,
    shootDate: "2015-10-02",
    shootType: "全家福",
    packageName: "三代同堂套系",
    amount: 5880,
    photoCount: 80,
    notes: "儿子婚礼当天全家福",
  },
  {
    customerIdx: 4,
    shootDate: "2018-06-15",
    shootType: "百天照",
    packageName: "高端宝宝套系",
    amount: 1680,
    photoCount: 45,
    notes: "孙子百天照",
  },
  {
    customerIdx: 0,
    shootDate: "2018-06-15",
    shootType: "全家福",
    packageName: "三代同堂套系",
    amount: 5880,
    photoCount: 80,
    notes: "孙子百天全家福",
  },
  {
    customerIdx: 0,
    shootDate: "2023-05-20",
    shootType: "纪念照",
    packageName: "金婚纪念套系",
    amount: 12800,
    photoCount: 150,
    notes: "结婚25周年银婚纪念",
  },
  {
    customerIdx: 1,
    shootDate: "2023-05-20",
    shootType: "纪念照",
    packageName: "金婚纪念套系",
    amount: 12800,
    photoCount: 150,
  },
  {
    customerIdx: 0,
    shootDate: "2023-05-20",
    shootType: "全家福",
    packageName: "四代同堂套系",
    amount: 8880,
    photoCount: 100,
    notes: "银婚纪念日全家福",
  },
  {
    customerIdx: 5,
    shootDate: "2005-09-08",
    shootType: "婚纱照",
    packageName: "经典婚纱套系",
    amount: 3680,
    photoCount: 60,
  },
  {
    customerIdx: 6,
    shootDate: "2005-09-08",
    shootType: "婚纱照",
    packageName: "经典婚纱套系",
    amount: 3680,
    photoCount: 60,
  },
  {
    customerIdx: 7,
    shootDate: "2008-09-20",
    shootType: "百天照",
    packageName: "宝宝成长套系",
    amount: 1280,
    photoCount: 40,
  },
  {
    customerIdx: 5,
    shootDate: "2013-09-10",
    shootType: "全家福",
    packageName: "全家福豪华套系",
    amount: 4280,
    photoCount: 70,
    notes: "结婚8周年",
  },
  {
    customerIdx: 7,
    shootDate: "2018-06-25",
    shootType: "生日照",
    packageName: "10岁生日写真",
    amount: 1980,
    photoCount: 50,
  },
  {
    customerIdx: 5,
    shootDate: "2023-09-10",
    shootType: "全家福",
    packageName: "全家福豪华套系",
    amount: 5280,
    photoCount: 80,
    notes: "结婚18周年",
  },
  {
    customerIdx: 7,
    shootDate: "2025-06-25",
    shootType: "生日照",
    packageName: "17岁青春写真",
    amount: 2580,
    photoCount: 60,
  },
  {
    customerIdx: 8,
    shootDate: "2000-02-12",
    shootType: "婚纱照",
    packageName: "经典婚纱套系",
    amount: 2680,
    photoCount: 40,
  },
  {
    customerIdx: 9,
    shootDate: "2000-02-12",
    shootType: "婚纱照",
    packageName: "经典婚纱套系",
    amount: 2680,
    photoCount: 40,
  },
  {
    customerIdx: 10,
    shootDate: "2003-04-10",
    shootType: "百天照",
    packageName: "双胞胎宝宝套系",
    amount: 1980,
    photoCount: 60,
    notes: "双胞胎百天照",
  },
  {
    customerIdx: 11,
    shootDate: "2003-04-10",
    shootType: "百天照",
    packageName: "双胞胎宝宝套系",
    amount: 1980,
    photoCount: 60,
  },
  {
    customerIdx: 8,
    shootDate: "2010-02-14",
    shootType: "全家福",
    packageName: "全家福豪华套系",
    amount: 4880,
    photoCount: 75,
    notes: "结婚10周年",
  },
  {
    customerIdx: 10,
    shootDate: "2015-01-08",
    shootType: "生日照",
    packageName: "12岁成长写真",
    amount: 2280,
    photoCount: 55,
    notes: "双胞胎12岁生日",
  },
  {
    customerIdx: 11,
    shootDate: "2015-01-08",
    shootType: "生日照",
    packageName: "12岁成长写真",
    amount: 2280,
    photoCount: 55,
  },
  {
    customerIdx: 8,
    shootDate: "2020-02-14",
    shootType: "全家福",
    packageName: "全家福豪华套系",
    amount: 6880,
    photoCount: 90,
    notes: "结婚20周年",
  },
  {
    customerIdx: 8,
    shootDate: "2025-02-14",
    shootType: "纪念照",
    packageName: "银婚纪念套系",
    amount: 15800,
    photoCount: 180,
    notes: "结婚25周年银婚",
  },
  {
    customerIdx: 9,
    shootDate: "2025-02-14",
    shootType: "纪念照",
    packageName: "银婚纪念套系",
    amount: 15800,
    photoCount: 180,
  },
  {
    customerIdx: 10,
    shootDate: "2025-06-15",
    shootType: "毕业照",
    packageName: "高中毕业写真",
    amount: 2880,
    photoCount: 65,
  },
  {
    customerIdx: 11,
    shootDate: "2025-06-15",
    shootType: "毕业照",
    packageName: "高中毕业写真",
    amount: 2880,
    photoCount: 65,
  },
];

export function seedDatabase(): void {
  const existingFamily = db.prepare("SELECT id FROM families LIMIT 1").get();
  if (existingFamily) {
    return;
  }

  const insertFamily = db.prepare(
    "INSERT INTO families (id, family_name) VALUES (?, ?)",
  );
  for (const family of families) {
    insertFamily.run(family.id, family.familyName);
  }

  const insertCustomer = db.prepare(`
    INSERT INTO customers (name, phone, address, wedding_anniversary, birthday, family_id, family_role, tier, total_visits, total_spent)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'new', 0, 0)
  `);

  const customerIds: number[] = [];
  for (const customer of customers) {
    const result = insertCustomer.run(
      customer.name,
      customer.phone,
      customer.address,
      customer.weddingAnniversary || null,
      customer.birthday || null,
      customer.familyId,
      customer.familyRole,
    );
    customerIds.push(Number(result.lastInsertRowid));
  }

  const insertPhotoshoot = db.prepare(`
    INSERT INTO photoshoots (customer_id, shoot_date, shoot_type, package_name, amount, photo_count, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  for (const shoot of photoshoots) {
    const customerId = customerIds[shoot.customerIdx];
    insertPhotoshoot.run(
      customerId,
      shoot.shootDate,
      shoot.shootType,
      shoot.packageName,
      shoot.amount,
      shoot.photoCount,
      shoot.notes || null,
    );
  }

  for (let i = 0; i < customerIds.length; i++) {
    recalculateCustomerStats(customerIds[i]);
  }
}
