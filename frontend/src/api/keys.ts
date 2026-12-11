export const queryKeys = {
  session: ['session'] as const,
  preferences: ['preferences'] as const,
  schedules: (view: 'full' | 'weekly' | 'summary' = 'full') => ['schedules', view] as const,
  scheduleEvents: (scheduleId: string) => ['schedules', scheduleId, 'events'] as const,
  teams: ['teams'] as const,
  team: (teamId: string) => ['teams', teamId] as const,
  teamWeek: (teamId: string) => ['teams', teamId, 'week'] as const,
  teamPreferences: (teamId: string) => ['teams', teamId, 'preferences'] as const,
};
