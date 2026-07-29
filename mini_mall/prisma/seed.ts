import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // 创建管理员用户
  const adminPassword = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      name: "管理员",
      email: "admin@example.com",
      password: adminPassword,
      role: "ADMIN",
    },
  });
  console.log(`Admin user: ${admin.email}`);

  // 创建普通测试用户
  const userPassword = await bcrypt.hash("user123", 10);
  await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: {
      name: "测试用户",
      email: "user@example.com",
      password: userPassword,
    },
  });

  // 创建分类
  const categories = [
    { name: "服装" },
    { name: "数码" },
    { name: "食品" },
    { name: "家居" },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { name: cat.name },
      update: {},
      create: cat,
    });
  }
  console.log("Categories created");

  const allCategories = await prisma.category.findMany();
  const categoryMap = Object.fromEntries(
    allCategories.map((c) => [c.name, c.id])
  );

  // 创建示例商品
  const products = [
    {
      name: "纯棉 T 恤",
      description: "舒适纯棉，多色可选，适合日常穿着",
      price: 99,
      stock: 500,
      imageUrl: "https://picsum.photos/seed/tshirt/400/400",
      categoryId: categoryMap["服装"],
    },
    {
      name: "牛仔裤",
      description: "经典款牛仔裤，修身版型",
      price: 299,
      stock: 300,
      imageUrl: "https://picsum.photos/seed/jeans/400/400",
      categoryId: categoryMap["服装"],
    },
    {
      name: "无线蓝牙耳机",
      description: "续航 30 小时，降噪功能，佩戴舒适",
      price: 599,
      stock: 200,
      imageUrl: "https://picsum.photos/seed/earbuds/400/400",
      categoryId: categoryMap["数码"],
    },
    {
      name: "机械键盘",
      description: "84 键紧凑布局，红轴，RGB 背光",
      price: 399,
      stock: 150,
      imageUrl: "https://picsum.photos/seed/keyboard/400/400",
      categoryId: categoryMap["数码"],
    },
    {
      name: "USB-C 充电线",
      description: "快充数据线，1.5 米，尼龙编织",
      price: 29.9,
      stock: 1000,
      imageUrl: "https://picsum.photos/seed/cable/400/400",
      categoryId: categoryMap["数码"],
    },
    {
      name: "坚果礼盒",
      description: "6 种坚果混合，每日一包，补充营养",
      price: 128,
      stock: 400,
      imageUrl: "https://picsum.photos/seed/nuts/400/400",
      categoryId: categoryMap["食品"],
    },
    {
      name: "有机绿茶",
      description: "高山茶园直供，清香回甘，250g 装",
      price: 68,
      stock: 600,
      imageUrl: "https://picsum.photos/seed/tea/400/400",
      categoryId: categoryMap["食品"],
    },
    {
      name: "记忆棉枕头",
      description: "慢回弹记忆棉，人体工学设计",
      price: 199,
      stock: 250,
      imageUrl: "https://picsum.photos/seed/pillow/400/400",
      categoryId: categoryMap["家居"],
    },
    {
      name: "LED 台灯",
      description: "无频闪护眼，三档色温，触控调光",
      price: 159,
      stock: 180,
      imageUrl: "https://picsum.photos/seed/lamp/400/400",
      categoryId: categoryMap["家居"],
    },
    {
      name: "运动鞋",
      description: "透气网面，缓震鞋底，轻便舒适",
      price: 459,
      stock: 220,
      imageUrl: "https://picsum.photos/seed/sneakers/400/400",
      categoryId: categoryMap["服装"],
    },
  ];

  for (const p of products) {
    await prisma.product.create({ data: p });
  }
  console.log(`${products.length} products created`);
}

main()
  .then(() => {
    console.log("Seed completed");
    process.exit(0);
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
