"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-utils";

// ---- 工具函数 ----

/** 校验图片 URL 格式：仅允许 http/https 或空字符串 */
function validateImageUrl(url: string): boolean {
  if (!url || url.trim() === "") return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/** 合法的订单状态流转规则 */
const ALLOWED_STATUS_TRANSITIONS: Record<string, string[]> = {
  PENDING: ["PAID", "CANCELLED"],
  PAID: ["SHIPPED", "CANCELLED"],
  SHIPPED: [],
  CANCELLED: [],
};

/** 订单状态中文标签 */
const STATUS_LABELS: Record<string, string> = {
  PENDING: "待支付",
  PAID: "已支付",
  SHIPPED: "已发货",
  CANCELLED: "已取消",
};

/** 逆映射：给定目标状态，哪些当前状态允许转过去（用于 updateMany 的 where 条件） */
function getAllowedPrevStatuses(newStatus: string): string[] {
  return Object.entries(ALLOWED_STATUS_TRANSITIONS)
    .filter(([, targets]) => targets.includes(newStatus))
    .map(([from]) => from);
}

// ---- 分类管理 ----

export async function createCategory(formData: FormData) {
  await requireAdmin();
  const name = formData.get("name") as string;
  if (!name || !name.trim()) {
    redirect("/admin/categories?error=分类名不能为空");
  }
  if (name.trim().length > 30) {
    redirect("/admin/categories?error=分类名不能超过 30 个字符");
  }

  await prisma.category.create({ data: { name: name.trim() } });
  revalidatePath("/admin/categories");
  redirect("/admin/categories");
}

export async function deleteCategory(id: string) {
  await requireAdmin();

  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0) {
    redirect(`/admin/categories?error=${encodeURIComponent(`该分类下还有 ${count} 件商品，无法删除`)}`);
  }

  await prisma.category.delete({ where: { id } });
  revalidatePath("/admin/categories");
  redirect("/admin/categories");
}

// ---- 商品管理 ----

export async function createProduct(formData: FormData) {
  await requireAdmin();

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const price = parseFloat(formData.get("price") as string);
  const stock = parseInt(formData.get("stock") as string);
  const imageUrl = formData.get("imageUrl") as string;
  const categoryId = formData.get("categoryId") as string;

  if (!name || !name.trim()) {
    redirect("/admin/products/new?error=商品名不能为空");
  }
  if (name.trim().length > 100) {
    redirect("/admin/products/new?error=商品名不能超过 100 个字符");
  }
  if (description.length > 2000) {
    redirect("/admin/products/new?error=描述不能超过 2000 个字符");
  }
  if (isNaN(price) || price < 0 || price > 99999999.99) {
    redirect("/admin/products/new?error=价格无效");
  }
  if (isNaN(stock) || stock < 0 || stock > 9999999) {
    redirect("/admin/products/new?error=库存数量无效");
  }
  if (!validateImageUrl(imageUrl)) {
    redirect("/admin/products/new?error=图片 URL 格式无效，请输入 http:// 或 https:// 开头的链接");
  }
  if (!categoryId) {
    redirect("/admin/products/new?error=请选择分类");
  }

  await prisma.product.create({
    data: {
      name: name.trim(),
      description: description || "",
      price,
      stock: isNaN(stock) ? 0 : stock,
      imageUrl: imageUrl || "",
      categoryId,
    },
  });

  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function updateProduct(id: string, formData: FormData) {
  await requireAdmin();

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const price = parseFloat(formData.get("price") as string);
  const stock = parseInt(formData.get("stock") as string);
  const imageUrl = formData.get("imageUrl") as string;
  const categoryId = formData.get("categoryId") as string;

  if (!name || !name.trim()) {
    redirect(`/admin/products/${id}/edit?error=商品名不能为空`);
  }
  if (name.trim().length > 100) {
    redirect(`/admin/products/${id}/edit?error=商品名不能超过 100 个字符`);
  }
  if (description.length > 2000) {
    redirect(`/admin/products/${id}/edit?error=描述不能超过 2000 个字符`);
  }
  if (isNaN(price) || price < 0 || price > 99999999.99) {
    redirect(`/admin/products/${id}/edit?error=价格无效`);
  }
  if (isNaN(stock) || stock < 0 || stock > 9999999) {
    redirect(`/admin/products/${id}/edit?error=库存数量无效`);
  }
  if (!validateImageUrl(imageUrl)) {
    redirect(`/admin/products/${id}/edit?error=图片 URL 格式无效，请输入 http:// 或 https:// 开头的链接`);
  }
  if (!categoryId) {
    redirect(`/admin/products/${id}/edit?error=请选择分类`);
  }

  await prisma.product.update({
    where: { id },
    data: {
      name: name.trim(),
      description: description || "",
      price,
      stock: isNaN(stock) ? 0 : stock,
      imageUrl: imageUrl || "",
      categoryId,
    },
  });

  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function deleteProduct(id: string) {
  await requireAdmin();
  await prisma.product.delete({ where: { id } });
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

// ---- 订单管理 ----

export async function updateOrderStatus(orderId: string, formData: FormData) {
  await requireAdmin();

  const newStatus = formData.get("status") as string;
  const VALID_STATUSES = ["PENDING", "PAID", "SHIPPED", "CANCELLED"];

  if (!VALID_STATUSES.includes(newStatus)) {
    redirect(`/admin/orders/${orderId}?error=无效的状态`);
  }

  // 使用 updateMany 原子化校验+更新，消除 TOCTOU 窗口
  const allowedPrevStatuses = getAllowedPrevStatuses(newStatus);
  const result = await prisma.order.updateMany({
    where: { id: orderId, status: { in: allowedPrevStatuses } },
    data: { status: newStatus },
  });

  if (result.count === 0) {
    // 更新失败，查询原因给出友好提示
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: { status: true },
    });

    if (!order) {
      redirect("/admin/orders?error=订单不存在");
    }

    redirect(
      `/admin/orders/${orderId}?error=${encodeURIComponent(
        `不允许从「${STATUS_LABELS[order.status]}」改为「${STATUS_LABELS[newStatus]}」`
      )}`
    );
  }

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  redirect(`/admin/orders/${orderId}`);
}
