---
status: testing
phase: 02-核心训练功能
source: [02-VERIFICATION.md]
started: 2026-04-20T03:30:00.000Z
updated: 2026-04-20T03:30:00.000Z
---

## Current Test

number: 1
name: 创建训练记录并添加动作
expected: |
  访问 /workouts/new 页面,选择训练日期,添加备注(可选),添加第一个动作(输入动作名称如"深蹲",设置休息时间,添加多组数据),点击"添加动作"按钮添加第二个动作,在第二个动作中添加多组数据,点击"保存训练"按钮。
  
  预期结果:
  - 表单验证通过(所有必填字段已填写)
  - 提交成功后跳转到 /workouts 列表页
  - 新创建的训练记录出现在列表顶部
  - 训练记录显示正确的日期和备注
awaiting: user response

## Tests

### 1. 创建训练记录并添加动作
expected: 访问 /workouts/new 页面,选择训练日期,添加备注(可选),添加第一个动作(输入动作名称如"深蹲",设置休息时间,添加多组数据),点击"添加动作"按钮添加第二个动作,在第二个动作中添加多组数据,点击"保存训练"按钮。表单验证通过,提交成功后跳转到 /workouts 列表页,新创建的训练记录出现在列表顶部,训练记录显示正确的日期和备注。
result: issue
reported: "点击保存训练后出现'创建训练记录失败'的错误消息。同时组间休息计时器应该需要能手动修改时间。"
severity: blocker

### 2. 使用休息计时器
expected: 在训练记录表单页面(/workouts/new),查看表单顶部的"组间休息计时器"区域,点击"开始"按钮观察倒计时,点击"暂停"按钮确认计时器停止,再次点击"开始"确认计时器继续,点击"重置"按钮确认计时器回到初始值(60秒),让计时器倒计时到0秒。计时器显示 MM:SS 格式,启动/暂停按钮正常切换,重置按钮将计时器恢复到60秒,倒计时到0时显示"休息时间到!"提示。
result: [pending]

### 3. 查看训练历史列表
expected: 访问 /workouts 页面,确认页面显示所有训练记录,检查训练记录按日期倒序排列(最新的在最上面),检查日期格式为中文(如"2026年04月20日 星期日"),点击任意训练记录卡片。列表显示所有训练记录,日期格式正确(中文年月日 + 星期),如果有备注则卡片显示备注内容,点击卡片跳转到对应的训练详情页(/workouts/[id]),如果没有训练记录则显示空状态提示和"开始记录第一次训练"按钮。
result: [pending]

### 4. 查看训练详情
expected: 从训练列表页点击任意训练记录,进入训练详情页(/workouts/[id]),检查页面显示的信息:训练日期(中文格式)、训练备注(如果有)、所有动作列表、每个动作的名称和休息时间、每个动作的所有组数(组数、次数、重量)。页面显示完整的训练数据,动作按添加顺序显示,每个动作的组数按顺序显示在表格中,表格列标题为"组数"、"次数"、"重量(kg)",页面顶部有"返回列表"按钮。
result: [pending]

### 5. 删除训练记录
expected: 在训练详情页(/workouts/[id]),点击"删除训练"按钮,确认删除对话框出现,点击"确认"按钮。删除成功后自动跳转到 /workouts 列表页,被删除的训练记录不再出现在列表中,如果删除的是最后一条记录则显示空状态。
result: [pending]

## Summary

total: 5
passed: 0
issues: 1
pending: 4
skipped: 0
blocked: 0

## Gaps

- truth: "用户可以创建新的训练记录并添加动作,表单验证通过,提交成功后跳转到列表页"
  status: failed
  reason: "User reported: 点击保存训练后出现'创建训练记录失败'的错误消息"
  severity: blocker
  test: 1
  root_cause: "表单验证失败 - Zod schema 要求 reps 和 weight 必须大于0,但表单默认值为0,导致验证失败"
  artifacts: 
    - lib/validations/workouts.ts (Zod schema 定义)
    - components/workout-form.tsx (表单默认值)
    - components/exercise-input.tsx (组数输入组件)
  missing: []

- truth: "休息计时器可以手动修改时间"
  status: failed
  reason: "User reported: 组间休息计时器应该需要能手动修改时间"
  severity: minor
  test: 2
  root_cause: "RestTimer 组件只提供开始/暂停/重置按钮,缺少手动输入时间的功能"
  artifacts:
    - components/rest-timer.tsx (计时器组件)
  missing:
    - 时间输入框或调整按钮
