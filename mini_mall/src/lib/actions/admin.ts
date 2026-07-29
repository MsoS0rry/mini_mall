"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-utils";

// ---- 分类管理 ----

export async function createCategory(formData: FormData) {
  await requireAdmin();
  const name = formData.get("name") as string;
  if (!name || !name.trim()) {
    redirect("/admin/categories?error=分类名不能为空");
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
  if (isNaN(price) || price < 0) {
    redirect("/admin/products/new?error=价格无效");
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
  if (isNaN(price) || price < 0) {
    redirect(`/admin/products/${id}/edit?error=价格无效`);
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

  const status = formData.get("status") as string;

  if (!["PENDING", "PAID", "SHIPPED", "CANCELLED"].includes(status)) {
    redirect(`/admin/orders/${orderId}?error=无效的状态`);
  }

  await prisma.order.update({
    where: { id: orderId },
    data: { status },
  });

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  redirect(`/admin/orders/${orderId}`);
}
