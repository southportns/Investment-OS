import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("请输入有效的邮箱地址"),
  password: z.string().min(1, "请输入密码"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "姓名至少 2 个字符").max(50, "姓名最多 50 个字符"),
  email: z.email("请输入有效的邮箱地址"),
  password: z
    .string()
    .min(8, "密码至少 8 个字符")
    .regex(/[a-zA-Z]/, "密码必须包含至少一个字母")
    .regex(/[0-9]/, "密码必须包含至少一个数字"),
  tenantName: z
    .string()
    .min(2, "企业名称至少 2 个字符")
    .max(100, "企业名称最多 100 个字符"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
