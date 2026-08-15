import { RegisterForm } from "@/components/auth/register-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";

export default function RegisterPage() {
  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">注册 Investment OS</CardTitle>
        <p className="text-sm text-muted-foreground">
          创建账户并将自动建立企业工作空间
        </p>
      </CardHeader>
      <CardContent>
        <RegisterForm />
        <Separator className="my-4" />
        <p className="text-center text-sm text-muted-foreground">
          已有账户？{" "}
          <Link
            href="/login"
            className="font-medium text-foreground hover:underline"
          >
            登录
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
