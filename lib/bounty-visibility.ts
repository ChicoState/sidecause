export type BountyViewerAttendance = 'JOINED' | 'WITHDRAWN' | null

export type BountyVisibilityInput = {
  status: 'OPEN' | 'FULL' | 'FINISHED' | 'CANCELLED' | 'EXPIRED'
  scheduledAt: Date
  expectedEndAt: Date | null
  posterId: string
  viewerId: string | null
  viewerAttendance: BountyViewerAttendance
  currentVolunteers: number
  maximumVolunteers: number
  now?: Date
}

export function canViewBounty({
  status,
  scheduledAt,
  expectedEndAt,
  posterId,
  viewerId,
  viewerAttendance,
  currentVolunteers,
  maximumVolunteers,
  now = new Date(),
}: BountyVisibilityInput): boolean {
  const viewerIsPoster = viewerId !== null && posterId === viewerId
  const viewerIsAttendee = viewerAttendance === 'JOINED'
  const restrictedViewer = viewerIsPoster || viewerIsAttendee

  if (status === 'OPEN') {
    if (!expectedEndAt) return false
    if (scheduledAt > now) return currentVolunteers < maximumVolunteers
    return restrictedViewer
  }
  if (status === 'FULL') return restrictedViewer
  if (status === 'FINISHED') return restrictedViewer
  return false
}
