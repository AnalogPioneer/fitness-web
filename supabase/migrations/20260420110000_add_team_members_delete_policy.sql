-- Migration: Add DELETE policy for team_members to support single-team mode
-- Purpose: Allow users to leave their current team when joining a new one
-- Phase: 03-团队协作, Plan: 02

-- Team members: Users can delete their own membership (for single-team mode)
CREATE POLICY "Users can delete own membership"
  ON team_members FOR DELETE
  USING (auth.uid() = user_id);
