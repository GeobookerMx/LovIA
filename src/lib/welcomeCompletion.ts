export type WelcomeGoal = 'meet' | 'understand' | 'care'
export type WelcomeResult = 'complete' | 'session_changed' | 'goal_error' | 'profile_error'

interface WelcomeOperations {
  isCurrentAccount: () => boolean
  saveGoal: (goal: WelcomeGoal) => Promise<void>
  confirmWelcome: () => Promise<void>
}

// The preference is optional, never identity verification/discovery consent.
// Only mark completion after the signed-in owner explicitly continues and the profile write succeeds.
export async function completeWelcome(goal: WelcomeGoal | null, alreadySaved: WelcomeGoal | null, ops: WelcomeOperations): Promise<WelcomeResult> {
  if (!ops.isCurrentAccount()) return 'session_changed'
  if (goal && goal !== alreadySaved) {
    try { await ops.saveGoal(goal) } catch { return 'goal_error' }
  }
  if (!ops.isCurrentAccount()) return 'session_changed'
  try { await ops.confirmWelcome() } catch { return 'profile_error' }
  return ops.isCurrentAccount() ? 'complete' : 'session_changed'
}
