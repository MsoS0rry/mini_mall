export { auth as default } from "@/auth";

export const config = {
  matcher: ["/cart/:path*", "/orders/:path*", "/admin/:path*"],
};
