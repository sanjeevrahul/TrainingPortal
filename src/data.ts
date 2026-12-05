import { Hse_bookingsService } from './generated/services/Hse_bookingsService'
import { Hse_cpdrecordsService } from './generated/services/Hse_cpdrecordsService'
import { Hse_participantsService } from './generated/services/Hse_participantsService'
import { Hse_sessionfeedbacksService } from './generated/services/Hse_sessionfeedbacksService'
import { Hse_stockrequestsService } from './generated/services/Hse_stockrequestsService'
import { Hse_trainingsessionsService } from './generated/services/Hse_trainingsessionsService'
import type { Booking, Session, StockRequest } from './portal-types'

function ensureOperationSucceeded(
  result: { success: boolean; error?: unknown }
): void {
  if (!result.success) {
    if (result.error instanceof Error) {
      throw result.error;
    }

    throw new Error(
      typeof result.error === "object"
        ? JSON.stringify(result.error)
        : String(result.error)
    );
  }
}

const formatDate = (value?: string) => value
  ? new Intl.DateTimeFormat('en-IE', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value))
  : 'Date unavailable'

const formatTime = (start?: string, end?: string) => {
  if (!start) return 'Time to be confirmed'
  const formatter = new Intl.DateTimeFormat('en-IE', { hour: '2-digit', minute: '2-digit' })
  return `${formatter.format(new Date(start))}${end ? ` – ${formatter.format(new Date(end))}` : ''}`
}

export type PortalData = {
  sessions: Session[]
  bookings: Booking[]
  stock: StockRequest[]
  cpdHours: number
}

export async function loadPortalData(): Promise<PortalData> {
  const [sessions, bookings, stock, feedback, cpd] = await Promise.all([
    Hse_trainingsessionsService.getAll({ select: ['hse_trainingsessionid', 'hse_name', 'hse_start', 'hse_end', 'hse_location', 'hse_status', 'hse_capacity'] }),
    Hse_bookingsService.getAll({ select: ['hse_bookingid', 'hse_name', 'hse_programme', 'hse_sessiondate', 'hse_status'] }),
    Hse_stockrequestsService.getAll({ select: ['hse_stockrequestid', 'hse_name', 'hse_item', 'hse_quantity', 'hse_status'] }),
    Hse_sessionfeedbacksService.getAll({ select: ['hse_sessionfeedbackid', 'hse_name'] }),
    Hse_cpdrecordsService.getAll({ select: ['hse_cpdrecordid', 'hse_hours'] }),
  ])

  const feedbackNames = new Set((feedback.data ?? []).map((item) => item.hse_name).filter((name): name is string => Boolean(name)))
  const mappedSessions = (sessions.data ?? []).map((session): Session => ({
    id: session.hse_trainingsessionid,
    title: session.hse_name ?? 'Training session',
    date: formatDate(session.hse_start),
    time: formatTime(session.hse_start, session.hse_end),
    location: session.hse_location ?? 'Location to be confirmed',
    attendees: (bookings.data ?? []).filter((booking) => booking.hse_programme === session.hse_name).length,
    status: session.hse_status === 'Completed' || (session.hse_end ? new Date(session.hse_end).getTime() < Date.now() : false) ? 'Completed' : 'Scheduled',
    feedback: feedbackNames.has(session.hse_name ?? ''),
  }))

  return {
    sessions: mappedSessions,
    bookings: (bookings.data ?? []).map((booking): Booking => ({
      id: booking.hse_bookingid,
      name: booking.hse_name,
      programme: booking.hse_programme ?? 'Training programme',
      date: formatDate(booking.hse_sessiondate),
      county: 'Not recorded',
      status: booking.hse_status === 'Confirmed' ? 'Confirmed' : 'Needs review',
    })),
    stock: (stock.data ?? []).map((request): StockRequest => ({
      id: request.hse_stockrequestid,
      item: request.hse_item ?? request.hse_name ?? 'Training materials',
      quantity: request.hse_quantity ?? 0,
      requested: 'Dataverse record',
      status: request.hse_status === 'Approved' ? 'Approved' : request.hse_status === 'Completed' ? 'Delivered' : 'Submitted',
    })),
    cpdHours: (cpd.data ?? []).reduce((total, record) => total + (record.hse_hours ?? 0), 0),
  }
}

export async function createFeedback(sessionTitle: string, notes: string, rating: string) {
  const result = await Hse_sessionfeedbacksService.create({
    hse_name: sessionTitle,
    hse_notes: notes,
    hse_rating: rating === 'Excellent' ? 5 : rating === 'Good' ? 4 : 2,
    hse_submittedon: new Date().toISOString(),
    statecode: 0,
  })
  ensureOperationSucceeded(result)
}

export async function createStockRequest(item: string, quantity: number) {
  const result = await Hse_stockrequestsService.create({
    hse_name: item,
    hse_item: item,
    hse_quantity: quantity,
    hse_status: 'Pending',
    statecode: 0,
  })
  ensureOperationSucceeded(result)
}

export async function createBooking(name: string, programme: string, county: string, date: string) {
  const participant = await Hse_participantsService.create({
    hse_name: name,
    hse_county: county,
    statecode: 0,
  })
  ensureOperationSucceeded(participant)
  const result = await Hse_bookingsService.create({
    hse_name: name,
    hse_programme: programme,
    hse_sessiondate: date,
    hse_status: 'Confirmed',
    statecode: 0,
  })
  ensureOperationSucceeded(result)
}
