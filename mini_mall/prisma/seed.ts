import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // 管理员
  const adminPassword = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: { name: "管理员", email: "admin@example.com", password: adminPassword, role: "ADMIN" },
  });

  // 普通用户
  const userPassword = await bcrypt.hash("user123", 10);
  await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: { name: "测试用户", email: "user@example.com", password: userPassword },
  });

  // 分类
  const catNames = ["服装", "数码", "食品", "家居"];
  for (const name of catNames) {
    await prisma.category.upsert({ where: { name }, update: {}, create: { name } });
  }
  const cats = await prisma.category.findMany();
  const cid = (name: string) => cats.find((c) => c.name === name)!.id;

  // 32 个商品
  const products = [
    // 服装 (8)
    { name: "纯棉圆领 T 恤", desc: "100% 精梳棉，柔软透气，不起球不缩水", price: 99, stock: 520, img: "tshirt1", cat: cid("服装") },
    { name: "经典直筒牛仔裤", desc: "高弹力牛仔面料，修身显瘦，四季百搭", price: 299, stock: 310, img: "jeans1", cat: cid("服装") },
    { name: "轻奢风衣外套", desc: "中长款双排扣，防水面料，通勤必备", price: 599, stock: 80, img: "coat1", cat: cid("服装") },
    { name: "透气跑步运动鞋", desc: "飞织鞋面 + 爆米花中底，回弹缓震", price: 459, stock: 230, img: "sneakers1", cat: cid("服装") },
    { name: "真丝印花连衣裙", desc: "100% 桑蚕丝，优雅碎花，约会首选", price: 388, stock: 65, img: "dress1", cat: cid("服装") },
    { name: "加绒卫衣套装", desc: "摇粒绒内里，情侣款，秋冬保暖神器", price: 218, stock: 180, img: "hoodie1", cat: cid("服装") },
    { name: "冰丝阔腿裤", desc: "高腰垂感，凉爽透气，夏季爆款", price: 139, stock: 400, img: "pants1", cat: cid("服装") },
    { name: "日系条纹衬衫", desc: "牛津纺面料，职场休闲两穿", price: 199, stock: 150, img: "shirt1", cat: cid("服装") },

    // 数码 (8)
    { name: "降噪蓝牙耳机 Pro", desc: "ANC 主动降噪，40h 续航，Hi-Res 金标认证", price: 899, stock: 120, img: "earbuds1", cat: cid("数码") },
    { name: "机械键盘 84 键", desc: "热插拔红轴，RGB 背光，PBT 键帽", price: 399, stock: 160, img: "keyboard1", cat: cid("数码") },
    { name: "USB-C 编织快充线", desc: "100W 超级快充，尼龙编织，2 米加长", price: 29.9, stock: 800, img: "cable1", cat: cid("数码") },
    { name: "便携蓝牙音箱", desc: "IPX7 防水，20h 续航，360° 环绕立体声", price: 259, stock: 90, img: "speaker1", cat: cid("数码") },
    { name: "智能手环 7", desc: "血氧心率监测，14 天续航，50 米防水", price: 199, stock: 350, img: "band1", cat: cid("数码") },
    { name: "无线充电鼠标垫", desc: "支持 Qi 协议的手机耳机手表通用快充", price: 149, stock: 200, img: "pad1", cat: cid("数码") },
    { name: "27 寸 4K 显示器", desc: "IPS 面板，HDR400，Type-C 一线连", price: 2499, stock: 30, img: "monitor1", cat: cid("数码") },
    { name: "手机三脚架自拍杆", desc: "铝合金伸缩，蓝牙遥控，360° 旋转", price: 79, stock: 600, img: "tripod1", cat: cid("数码") },

    // 食品 (8)
    { name: "每日坚果礼盒 30 包", desc: "核桃腰果杏仁开心果，独立小包装", price: 128, stock: 420, img: "nuts1", cat: cid("食品") },
    { name: "明前龙井绿茶 250g", desc: "杭州核心产区，一芽一叶，鲜爽甘醇", price: 168, stock: 300, img: "tea1", cat: cid("食品") },
    { name: "黑巧克力 85% 可可", desc: "比利时进口，纯可可脂，低糖健康零食", price: 45, stock: 500, img: "choco1", cat: cid("食品") },
    { name: "云南普洱茶饼 357g", desc: "古树春茶，陈香浓郁，回甘生津", price: 298, stock: 80, img: "puer1", cat: cid("食品") },
    { name: "精酿 IPA 啤酒 6 瓶装", desc: "手工酿造，柑橘花香，苦度适中", price: 89, stock: 250, img: "beer1", cat: cid("食品") },
    { name: "有机混合杂粮礼盒", desc: "小米黑米红豆燕麦，早餐健康搭配", price: 88, stock: 350, img: "grain1", cat: cid("食品") },
    { name: "和田大枣 500g 特级", desc: "新疆直供，皮薄肉厚核小，免洗即食", price: 39.9, stock: 700, img: "date1", cat: cid("食品") },
    { name: "进口牛奶 1L×12 箱", desc: "德国原装进口，全脂高钙，早餐必备", price: 118, stock: 200, img: "milk1", cat: cid("食品") },

    // 家居 (8)
    { name: "慢回弹记忆棉枕头", desc: "蝶形人体工学设计，透气抗菌枕套", price: 199, stock: 260, img: "pillow1", cat: cid("家居") },
    { name: "护眼 LED 台灯", desc: "三档色温无极调光，无频闪无蓝光危害", price: 159, stock: 190, img: "lamp1", cat: cid("家居") },
    { name: "日式纯棉四件套", desc: "60 支长绒棉，亲肤柔软，不起静电", price: 399, stock: 120, img: "bedding1", cat: cid("家居") },
    { name: "大容量保温壶 2L", desc: "316 不锈钢内胆，24 小时保温，家用车载", price: 129, stock: 340, img: "bottle1", cat: cid("家居") },
    { name: "北欧风地毯 140×200", desc: "短毛防滑底，可机洗，客厅卧室通用", price: 249, stock: 85, img: "rug1", cat: cid("家居") },
    { name: "陶瓷餐具 16 件套", desc: "高温釉下彩，简约白，微波炉洗碗机适用", price: 169, stock: 150, img: "dish1", cat: cid("家居") },
    { name: "多功能收纳箱 3 个装", desc: "可折叠，加厚 PP 材质，搬家收纳利器", price: 79, stock: 450, img: "box1", cat: cid("家居") },
    { name: "香薰加湿器 500ml", desc: "超声波静音喷雾，自动断电，卧室客厅用", price: 139, stock: 220, img: "humid1", cat: cid("家居") },
  ];

  for (const p of products) {
    await prisma.product.create({
      data: {
        name: p.name,
        description: p.desc,
        price: p.price,
        stock: p.stock,
        imageUrl: `https://picsum.photos/seed/${p.img}/400/400`,
        categoryId: p.cat,
      },
    });
  }
  console.log(`${products.length} products created`);
}

main()
  .then(() => { console.log("Seed done"); process.exit(0); })
  .catch((e) => { console.error(e); process.exit(1); });
