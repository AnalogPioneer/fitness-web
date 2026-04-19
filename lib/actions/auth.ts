'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { loginSchema, registerSchema } from '@/lib/validations/auth'

/**
 * 用户注册 Server Action
 *
 * 流程 (per CONTEXT.md D-08):
 * 1. 验证表单输入
 * 2. 调用 Supabase Auth signUp
 * 3. 自动登录并跳转到主页
 *
 * 错误处理 (per CONTEXT.md D-04):
 * - 使用具体错误消息(如"该邮箱已被使用")
 */
export async function register(formData: FormData) {
  const supabase = await createClient()

  // 1. 提取表单数据
  const rawData = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
    confirmPassword: formData.get('confirmPassword') as string,
  }

  // 2. 验证输入
  const validated = registerSchema.safeParse(rawData)
  if (!validated.success) {
    return {
      error: validated.error.errors[0].message,
    }
  }

  const { email, password } = validated.data

  // 3. 调用 Supabase Auth
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // 开发环境：禁用邮箱验证以避免速率限制
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/`,
    },
  })

  if (error) {
    // 临时显示详细错误信息用于调试
    console.error('Supabase signUp error:', error)
    // 具体错误消息 (per CONTEXT.md D-04)
    if (error.message.includes('already registered')) {
      return { error: '该邮箱已被使用' }
    }
    // 临时返回详细错误信息
    return { error: `注册失败: ${error.message}` }
  }

  // 4. 注册成功,自动登录并跳转 (per CONTEXT.md D-08)
  revalidatePath('/', 'layout')
  redirect('/')
}

/**
 * 用户登录 Server Action
 *
 * 流程:
 * 1. 验证表单输入
 * 2. 调用 Supabase Auth signInWithPassword
 * 3. 跳转到 callbackUrl 或主页 (per CONTEXT.md D-10)
 *
 * 错误处理 (per CONTEXT.md D-04):
 * - 使用通用错误消息("邮箱或密码错误"),防止账号探测
 */
export async function login(formData: FormData) {
  const supabase = await createClient()

  // 1. 提取表单数据
  const rawData = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  // 获取 callbackUrl (如果有)
  const callbackUrl = formData.get('callbackUrl') as string | null

  // 2. 验证输入
  const validated = loginSchema.safeParse(rawData)
  if (!validated.success) {
    return {
      error: validated.error.errors[0].message,
    }
  }

  const { email, password } = validated.data

  // 3. 调用 Supabase Auth
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    // 通用错误消息 (per CONTEXT.md D-04)
    return { error: '邮箱或密码错误,请重试' }
  }

  // 4. 登录成功,跳转到 callbackUrl 或主页 (per CONTEXT.md D-10)
  revalidatePath('/', 'layout')
  redirect(callbackUrl && callbackUrl.startsWith('/') ? callbackUrl : '/')
}

/**
 * 用户登出 Server Action
 *
 * 流程:
 * 1. 调用 Supabase Auth signOut
 * 2. 清除会话 cookie
 * 3. 跳转到登录页
 */
export async function logout() {
  const supabase = await createClient()

  // 1. 调用 Supabase Auth
  const { error } = await supabase.auth.signOut()

  if (error) {
    return { error: '退出登录失败,请重试' }
  }

  // 2. 清除缓存并跳转到登录页
  revalidatePath('/', 'layout')
  redirect('/login')
}
