import { LoginForm } from "@/components/auth/login-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";

export default function LoginPage() {
  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">登录 Investment OS</CardTitle>
        <p className="text-sm text-muted-foreground">
          AI 实体项目投资智能决策与支持平台
        </p>
      </CardHeader>
      <CardContent>
        <LoginForm />
        <Separator className="my-4" />
        <p className="text-center text-sm text-muted-foreground">
          没有账户？{" "}
          <Link
            href="/register"
            className="font-medium text-foreground hover:underline"
          >
            注册
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
