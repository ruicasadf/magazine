export function parseProductMedia(images?: string | null): string[] {
  if (!images) return []

  try {
    const parsed = JSON.parse(images)
    if (Array.isArray(parsed)) {
      return parsed
        .filter((url): url is string => typeof url === 'string')
        .map(url => url.trim())
        .filter(Boolean)
    }

    if (typeof parsed === 'string') {
      const trimmed = parsed.trim()
      return trimmed ? [trimmed] : []
    }
  } catch {
    if (typeof images === 'string') {
      const trimmed = images.trim()
      return trimmed ? [trimmed] : []
    }
  }

  return []
}

export function isVideoSource(url: string): boolean {
  return /\.(mp4|webm|ogg)$/i.test(url)
}

