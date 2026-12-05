export type Session = {
  id: string
  title: string
  date: string
  time: string
  location: string
  attendees: number
  status: 'Scheduled' | 'Completed'
  feedback: boolean
}

export type StockRequest = {
  id: string
  item: string
  quantity: number
  requested: string
  status: 'Submitted' | 'Approved' | 'Delivered'
}

export type Booking = {
  id: string
  name: string
  programme: string
  date: string
  county: string
  status: 'Confirmed' | 'Needs review'
}
