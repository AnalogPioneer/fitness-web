-- Migration: Extend workouts RLS for team visibility
-- Purpose: Allow team members to view each other's workouts
-- Phase: 03-团队协作, Plan: 03

-- ============================================================================
-- DROP OLD POLICIES
-- ============================================================================

-- Remove the old FOR ALL policy that only allowed viewing own workouts
DROP POLICY IF EXISTS "Users can manage own workouts" ON workouts;

-- ============================================================================
-- CREATE NEW GRANULAR POLICIES
-- ============================================================================

-- SELECT: Users can view their own workouts + team members' workouts
CREATE POLICY "Users can view team workouts"
  ON workouts FOR SELECT
  USING (
    auth.uid() = user_id OR
    EXISTS (
      SELECT 1 FROM team_members tm1
      JOIN team_members tm2 ON tm1.team_id = tm2.team_id
      WHERE tm1.user_id = auth.uid()
      AND tm2.user_id = workouts.user_id
    )
  );

-- INSERT: Users can only create their own workouts
CREATE POLICY "Users can create own workouts"
  ON workouts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- UPDATE: Users can only update their own workouts
CREATE POLICY "Users can update own workouts"
  ON workouts FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- DELETE: Users can only delete their own workouts
CREATE POLICY "Users can delete own workouts"
  ON workouts FOR DELETE
  USING (auth.uid() = user_id);
