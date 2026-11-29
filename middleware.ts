import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: { signIn: "/admin/login" },
  callbacks: {
    authorized: ({ token }) => token?.role === "admin",
  },
});

export const config = {
  matcher: ["/admin", "/admin/products/:path*", "/admin/categories/:path*", "/admin/settings/:path*"],
};
