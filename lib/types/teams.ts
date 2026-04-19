export interface Team {
  id: string
  invite_code: string
  created_at: string
  updated_at: string
}

export interface TeamMember {
  id: string
  team_id: string
  user_id: string
  role: string
  joined_at: string
}

export interface TeamMemberWithEmail extends TeamMember {
  email: string // 从 profiles 表 join 获取
}
