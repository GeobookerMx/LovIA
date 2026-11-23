export function isLessonAvailable(lesson: { content_type?: string | null; content_url?: string | null }): boolean {
  if (lesson.content_type === 'audio') return false // No audio player is implemented yet.
  if (lesson.content_type === 'video') return Boolean(lesson.content_url)
  return true
}
