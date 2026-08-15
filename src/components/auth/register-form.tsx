"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function RegisterForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    setMessage("");

    const formData = new FormData(e.currentTarget);
    const body = {
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
      tenantName: formData.get("tenantName"),
    };

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.details) {
          setErrors(data.details);
        } else if (data.error === "EMAIL_ALREADY_EXISTS") {
          setMessage("该邮箱已被注册");
        } else if (data.error === "TENANT_SLUG_EXISTS") {
          setMessage("企业标识冲突，请修改企业名称后重试");
        } else {
          setMessage("注册失败，请稍后重试");
        }
        setLoading(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setMessage("网络错误，请稍后重试");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">姓名</Label>
        <Input
          id="name"
          name="name"
          placeholder="投资经理"
          required
          disabled={loading}
        />
        {errors.name && (
          <p className="text-xs text-destructive">{errors.name[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">邮箱</Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="invest@company.com"
          required
          disabled={loading}
        />
        {errors.email && (
          <p className="text-xs text-destructive">{errors.email[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">密码</Label>
        <Input
          id="password"
          name="password"
          type="password"
          placeholder="至少 8 位，含字母和数字"
          required
          disabled={loading}
        />
        {errors.password && (
          <p className="text-xs text-destructive">{errors.password[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="tenantName">企业名称</Label>
        <Input
          id="tenantName"
          name="tenantName"
          placeholder="XX 投资管理有限公司"
          required
          disabled={loading}
        />
        {errors.tenantName && (
          <p className="text-xs text-destructive">{errors.tenantName[0]}</p>
        )}
      </div>

      {message && <p className="text-sm text-destructive">{message}</p>}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "注册中..." : "注册"}
      </Button>
    </form>
  );
}
