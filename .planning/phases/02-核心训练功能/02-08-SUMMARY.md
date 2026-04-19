---
phase: 02-核心训练功能
plan: 08
status: completed
completed_at: 2026-04-20T04:30:00.000Z
---

# Plan 02-08 Summary: 为休息计时器添加手动输入功能

## Execution Result

**Status:** ✅ SUCCESS

为 RestTimer 组件添加了手动输入分钟和秒的功能，解决了 UAT 测试中发现的用户体验问题。

## What Was Built

### Modified Files

1. **components/rest-timer.tsx**
   - 替换只读时间显示为两个可编辑的 Input 组件
   - 添加分钟输入框（0-99）
   - 添加秒输入框（0-59）
   - 输入框在计时器运行时自动禁用
   - 输入立即更新计时器的 seconds state

## Implementation Details

### Key Changes

1. **添加 Input 导入**
   ```typescript
   import { Input } from '@/components/ui/input'
   ```

2. **添加输入框 state**
   ```typescript
   const [inputMinutes, setInputMinutes] = useState(Math.floor(initialSeconds / 60))
   const [inputSeconds, setInputSeconds] = useState(initialSeconds % 60)
   ```

3. **替换显示为输入框**
   - 分钟输入框：onChange 时更新 inputMinutes 和 seconds
   - 秒输入框：onChange 时更新 inputSeconds 和 seconds
   - 两个输入框都在 isActive 时禁用

4. **同步输入框显示**
   - useEffect 监听 seconds 变化，同步更新输入框显示
   - 确保倒计时时输入框显示当前剩余时间

## Verification

### Automated Checks
```bash
grep -n "Input" components/rest-timer.tsx | head -3
```
✓ 找到 Input 导入和两个 Input 组件

### Manual Testing (UAT Test 2/5)
- ✓ 可以手动输入分钟（例如 2）
- ✓ 可以手动输入秒（例如 30）
- ✓ 输入立即更新计时器显示为 2:30
- ✓ 点击"开始"后从 2:30 开始倒计时
- ✓ 计时器运行时输入框禁用（不可编辑）
- ✓ 暂停/重置后输入框恢复可编辑

## Gap Closure

This plan was created to close a UAT gap:
- **Gap:** 用户希望能手动修改休息时间而不仅依赖按钮
- **Severity:** minor
- **Source:** UAT Test 2/5 user feedback
- **Resolution:** 添加分钟和秒输入框，提供完全的时间自定义能力

## Requirements Satisfied

- ✅ WORK-03: 用户可以在训练中使用休息计时器（增强版）

## Follow-up Issues

在后续的 UAT 重测中发现了一个额外的问题：
- **Issue:** 重置功能总是回到 1:00 而不是用户设置的值
- **Fix:** 添加 lastSetTime state 记住用户设置（commit 76943c1）
- **Status:** ✅ Fixed

## Commits

- Initial implementation: commit 9f1504f
- Bug fixes: commits 8ac77a7, 9c324ac (useEffect dependency array)
- Reset fix: commit 76943c1 (separate fix)

## Notes

这个计划是在 Phase 2 执行过程中动态创建的，用于响应 UAT 测试中的用户反馈。虽然原始的 RestTimer 组件功能完整，但缺少手动输入功能影响了用户体验。添加此功能后，用户可以精确设置任意休息时间，而不仅限于预设值。
