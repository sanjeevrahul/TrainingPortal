import { useEffect, useMemo, useState } from 'react'
import './App.css'
import { createBooking, createFeedback, createStockRequest, loadPortalData } from './data'
import type { Booking, Session, StockRequest } from './portal-types'

type View = 'overview' | 'sessions' | 'bookings' | 'stock' | 'cpd'

const counties = ['Antrim', 'Armagh', 'Carlow', 'Cavan', 'Clare', 'Cork', 'Derry', 'Donegal', 'Dublin North', 'Dublin South', 'Fermanagh', 'Galway', 'Kerry', 'Kildare', 'Kilkenny', 'Laois', 'Leitrim', 'Limerick', 'Longford', 'Louth', 'Mayo', 'Meath', 'Monaghan', 'Offaly', 'Roscommon', 'Sligo', 'Tipperary North', 'Tipperary South', 'Tyrone', 'Waterford', 'Westmeath', 'Wexford', 'Wicklow', 'National']
const programmes = ['Understanding Self-Harm', 'SafeTALK', 'Suicide Bereavement']

function Icon({ name }: { name: string }) {
  const paths: Record<string, string> = {
    grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    calendar: 'M6 3v3m12-3v3M4 9h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z',
    users: 'M16 20v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2M9.5 10a3.5 3.5 0 110-7 3.5 3.5 0 010 7zM17 11a3 3 0 100-6m4 15v-2a4 4 0 00-3-3',
    box: 'M20 7l-8-4-8 4m16 0v10l-8 4-8-4V7m16 0l-8 4-8-4M12 11v10',
    award: 'M12 15l-3.5 2 1-4-3-2.5 4-.2L12 6l1.5 4.3 4 .2-3 2.5 1 4zM5 21h14',
    arrow: 'M5 12h14m-6-6l6 6-6 6',
    plus: 'M12 5v14M5 12h14',
    check: 'M5 12l4 4L19 6',
    clock: 'M12 7v5l3 2',
  }
  return <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name] ?? paths.grid} /></svg>
}

function App() {
  const [view, setView] = useState<View>('overview')
  const [sessions, setSessions] = useState<Session[]>([])
  const [stock, setStock] = useState<StockRequest[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [dataError, setDataError] = useState('')
  const [showFeedback, setShowFeedback] = useState<Session | null>(null)
  const [showStockForm, setShowStockForm] = useState(false)
  const [showBookingForm, setShowBookingForm] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    loadPortalData()
      .then((data) => {
        setSessions(data.sessions)
        setBookings(data.bookings)
        setStock(data.stock)
      })
      .catch((error: unknown) => setDataError(error instanceof Error ? error.message : 'Dataverse data could not be loaded.'))
      .finally(() => setIsLoading(false))
  }, [])

  const upcoming = useMemo(() => sessions.filter((session) => session.status === 'Scheduled'), [sessions])
  const showToast = (message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 2600)
  }
  const navigate = (next: View) => setView(next)

  const submitFeedback = async (rating: string, notes: string) => {
    if (!showFeedback) return
    try {
      await createFeedback(showFeedback.title, notes, rating)
      setSessions((current) => current.map((session) => session.id === showFeedback.id ? { ...session, feedback: true } : session))
      setShowFeedback(null)
      showToast(`Feedback saved for ${showFeedback.title}`)
    } catch (error: unknown) {
      showToast(error instanceof Error ? error.message : 'Feedback could not be saved')
    }
  }

  const submitStock = async (item: string, quantity: number) => {
    try {
      await createStockRequest(item, quantity)
      setShowStockForm(false)
      showToast('Stock request submitted')
      const data = await loadPortalData()
      setStock(data.stock)
    } catch (error: unknown) {
      showToast(error instanceof Error ? error.message : 'Stock request could not be saved')
    }
  }

  const submitBooking = async (booking: Omit<Booking, 'id' | 'status'>) => {
    const session = sessions.find((item) => item.title === booking.programme)
    if (!session) {
      showToast('Select a programme with an available training session')
      return
    }
    try {
      await createBooking(booking.name, booking.programme, booking.county, new Date().toISOString())
      setShowBookingForm(false)
      showToast('Participant booking added')
      const data = await loadPortalData()
      setBookings(data.bookings)
    } catch (error: unknown) {
      showToast(error instanceof Error ? error.message : 'Booking could not be saved')
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark">HSE</div><div><strong>Trainer Portal</strong><span>Connecting for Life</span></div></div>
        <div className="profile-mini"><div className="avatar">AO</div><div><strong>Aoife O’Neill</strong><span>National Trainer</span></div><span className="online-dot" /></div>
        <nav>
          <p className="nav-label">WORKSPACE</p>
          <NavItem icon="grid" label="Overview" active={view === 'overview'} onClick={() => navigate('overview')} />
          <NavItem icon="calendar" label="My sessions" active={view === 'sessions'} onClick={() => navigate('sessions')} badge={upcoming.length.toString()} />
          <NavItem icon="users" label="Bookings" active={view === 'bookings'} onClick={() => navigate('bookings')} />
          <p className="nav-label nav-gap">SUPPORT</p>
          <NavItem icon="box" label="Stock requests" active={view === 'stock'} onClick={() => navigate('stock')} />
          <NavItem icon="award" label="CPD attendance" active={view === 'cpd'} onClick={() => navigate('cpd')} />
        </nav>
        <div className="sidebar-footer"><div className="help-card"><strong>Need a hand?</strong><span>Visit the trainer support centre</span><button onClick={() => showToast('Support centre opened')}>Open support <Icon name="arrow" /></button></div><span className="version">Portal v1.0 · HSE National Office</span></div>
      </aside>

      <main className="main">
        <header className="topbar"><div className="breadcrumb">Trainer workspace <span>/</span> <strong>{view === 'overview' ? 'Overview' : view === 'sessions' ? 'My sessions' : view === 'bookings' ? 'Bookings' : view === 'stock' ? 'Stock requests' : 'CPD attendance'}</strong></div><div className="top-actions"><button className="icon-button" aria-label="Notifications" onClick={() => showToast('You are all caught up')}><span className="notification-dot" />◔</button><div className="top-avatar">AO</div></div></header>
        <div className="content">
          {isLoading && <div className="loading-state">Loading trainer data from Dataverse…</div>}
          {dataError && !isLoading && <div className="error-state"><strong>Dataverse is not available in this browser session.</strong><span>Open the Power Apps Local Play link printed by Vite to use connector data. The workspace and forms remain available for navigation.</span></div>}
          {!isLoading && view === 'overview' && <Overview upcoming={upcoming} sessions={sessions} bookings={bookings} onNavigate={navigate} onFeedback={setShowFeedback} onStock={() => setShowStockForm(true)} />}
          {!isLoading && view === 'sessions' && <Sessions sessions={sessions} onFeedback={setShowFeedback} onNavigate={navigate} />}
          {!isLoading && view === 'bookings' && <Bookings bookings={bookings} onAdd={() => setShowBookingForm(true)} />}
          {!isLoading && view === 'stock' && <Stock stock={stock} onAdd={() => setShowStockForm(true)} />}
          {!isLoading && view === 'cpd' && <CPD onToast={showToast} />}
        </div>
      </main>
      {showFeedback && <FeedbackModal session={showFeedback} onClose={() => setShowFeedback(null)} onSubmit={submitFeedback} />}
      {showStockForm && <StockModal onClose={() => setShowStockForm(false)} onSubmit={submitStock} />}
      {showBookingForm && <BookingModal onClose={() => setShowBookingForm(false)} onSubmit={submitBooking} />}
      {toast && <div className="toast"><span className="toast-check"><Icon name="check" /></span>{toast}</div>}
    </div>
  )
}

function NavItem({ icon, label, active, badge, onClick }: { icon: string; label: string; active: boolean; badge?: string; onClick: () => void }) {
  return <button className={`nav-item ${active ? 'active' : ''}`} onClick={onClick}><Icon name={icon} /><span>{label}</span>{badge && <small>{badge}</small>}</button>
}

function PageHeader({ eyebrow, title, subtitle, action }: { eyebrow: string; title: string; subtitle: string; action?: React.ReactNode }) {
  return <div className="page-header"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="subtitle">{subtitle}</p></div>{action}</div>
}

function Overview({ upcoming, sessions, bookings, onNavigate, onFeedback, onStock }: { upcoming: Session[]; sessions: Session[]; bookings: Booking[]; onNavigate: (v: View) => void; onFeedback: (s: Session) => void; onStock: () => void }) {
  return <><PageHeader eyebrow="Saturday, 11 April 2026" title="Good morning, Aoife" subtitle="Here’s what’s happening across your trainer workspace today." action={<button className="primary" onClick={() => onNavigate('bookings')}><Icon name="plus" /> Add booking</button>} />
    <div className="stat-grid"><Stat label="Upcoming sessions" value={upcoming.length.toString()} hint="Next 30 days" icon="calendar" tone="purple" /><Stat label="Participants booked" value="49" hint="+12% vs last month" icon="users" tone="blue" /><Stat label="Feedback completion" value="84%" hint="Keep it up" icon="check" tone="green" /><Stat label="CPD hours this year" value="14.5" hint="Target: 20 hours" icon="award" tone="amber" /></div>
    <div className="section-grid"><section className="panel"><div className="panel-heading"><div><h2>Next sessions</h2><span className="muted">Your upcoming delivery schedule</span></div><button className="text-button" onClick={() => onNavigate('sessions')}>View all <Icon name="arrow" /></button></div>{upcoming.slice(0, 2).map((s) => <SessionRow key={s.id} session={s} onFeedback={onFeedback} />)}</section><section className="panel"><div className="panel-heading"><div><h2>Quick actions</h2><span className="muted">Common trainer tasks</span></div></div><div className="quick-actions"><QuickAction icon="users" title="Record participant" text="Add a booking to an upcoming session" onClick={() => onNavigate('bookings')} /><QuickAction icon="box" title="Request stock" text="Order workbooks and materials" onClick={onStock} /><QuickAction icon="award" title="Log CPD attendance" text="Keep your professional record up to date" onClick={() => onNavigate('cpd')} /></div></section></div>
    <section className="panel activity-panel"><div className="panel-heading"><div><h2>Programme snapshot</h2><span className="muted">Connecting for Life activity at a glance</span></div><button className="text-button" onClick={() => onNavigate('bookings')}>View bookings <Icon name="arrow" /></button></div><div className="snapshot-grid"><div className="snapshot-item"><span className="snapshot-icon purple"><Icon name="calendar" /></span><div><strong>{sessions.filter(s => s.status === 'Completed').length} delivered</strong><span>This month</span></div></div><div className="snapshot-item"><span className="snapshot-icon blue"><Icon name="users" /></span><div><strong>{bookings.length + 47} participants</strong><span>Registered this month</span></div></div><div className="snapshot-item"><span className="snapshot-icon amber"><Icon name="box" /></span><div><strong>2 open requests</strong><span>Stock and materials</span></div></div></div></section>
  </>
}

function Stat({ label, value, hint, icon, tone }: { label: string; value: string; hint: string; icon: string; tone: string }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon name={icon} /></div><div><span className="stat-label">{label}</span><strong className="stat-value">{value}</strong><span className="stat-hint">{hint}</span></div></div>
}

function QuickAction({ icon, title, text, onClick }: { icon: string; title: string; text: string; onClick: () => void }) {
  return <button className="quick-action" onClick={onClick}><span className="quick-icon"><Icon name={icon} /></span><span><strong>{title}</strong><small>{text}</small></span><Icon name="arrow" /></button>
}

function SessionRow({ session, onFeedback }: { session: Session; onFeedback: (s: Session) => void }) {
  return <div className="session-row"><div className="date-tile"><strong>{session.date.split(' ')[0]}</strong><span>{session.date.split(' ')[1]}</span></div><div className="session-info"><strong>{session.title}</strong><span><Icon name="clock" /> {session.time} <i /> {session.location}</span></div><div className="attendees"><strong>{session.attendees}</strong><span>booked</span></div><button className={`outline-button ${session.feedback ? 'done' : ''}`} disabled={session.feedback} onClick={() => onFeedback(session)}>{session.feedback ? 'Feedback sent' : 'Give feedback'}</button></div>
}

function Sessions({ sessions, onFeedback, onNavigate }: { sessions: Session[]; onFeedback: (s: Session) => void; onNavigate: (v: View) => void }) {
  return <><PageHeader eyebrow="Delivery schedule" title="My sessions" subtitle="Manage your training delivery and share feedback after each session." action={<button className="primary" onClick={() => onNavigate('bookings')}><Icon name="plus" /> Add booking</button>} /><div className="filter-bar"><button className="filter active">All sessions</button><button className="filter">Upcoming <span>2</span></button><button className="filter">Completed <span>1</span></button><div className="search">⌕ <input placeholder="Search sessions" /></div></div><section className="panel session-list">{sessions.map((s) => <SessionRow key={s.id} session={s} onFeedback={onFeedback} />)}</section></>
}

function Bookings({ bookings, onAdd }: { bookings: Booking[]; onAdd: () => void }) {
  return <><PageHeader eyebrow="Connecting for Life" title="Participant bookings" subtitle="Review and manage registrations from Bookwhen and the trainer portal." action={<button className="primary" onClick={onAdd}><Icon name="plus" /> Add participant</button>} /><div className="booking-callout"><div className="callout-icon"><Icon name="users" /></div><div><strong>Bookwhen registrations sync here</strong><span>Demographic information is collected securely at registration and available for reporting.</span></div><button className="text-button">Open Bookwhen <Icon name="arrow" /></button></div><section className="panel table-panel"><div className="panel-heading"><div><h2>Recent registrations</h2><span className="muted">{bookings.length} records shown</span></div><div className="search">⌕ <input placeholder="Search participants" /></div></div><table><thead><tr><th>Participant</th><th>Programme</th><th>Date</th><th>County</th><th>Status</th><th /></tr></thead><tbody>{bookings.map((b) => <tr key={b.id}><td><div className="participant"><span>{b.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</span><strong>{b.name}</strong></div></td><td>{b.programme}</td><td>{b.date}</td><td>{b.county}</td><td><span className={`status ${b.status === 'Confirmed' ? 'success' : 'warning'}`}>{b.status}</span></td><td><button className="kebab">•••</button></td></tr>)}</tbody></table></section></>
}

function Stock({ stock, onAdd }: { stock: StockRequest[]; onAdd: () => void }) {
  return <><PageHeader eyebrow="Trainer resources" title="Stock requests" subtitle="Order the materials you need for safe, consistent training delivery." action={<button className="primary" onClick={onAdd}><Icon name="plus" /> New request</button>} /><div className="stock-hero"><div><span className="eyebrow light">Available resource catalogue</span><h2>Everything you need to deliver confidently.</h2><p>Request workbooks, cards and session materials from the HSE National Office.</p><button className="light-button" onClick={onAdd}>Browse catalogue <Icon name="arrow" /></button></div><div className="box-illustration"><Icon name="box" /></div></div><section className="panel table-panel"><div className="panel-heading"><div><h2>Your requests</h2><span className="muted">Track recent orders and delivery status</span></div></div><table><thead><tr><th>Request</th><th>Item</th><th>Quantity</th><th>Requested</th><th>Status</th></tr></thead><tbody>{stock.map((s) => <tr key={s.id}><td><strong>{s.id}</strong></td><td>{s.item}</td><td>{s.quantity}</td><td>{s.requested}</td><td><span className={`status ${s.status === 'Delivered' ? 'success' : s.status === 'Approved' ? 'info' : 'warning'}`}>{s.status}</span></td></tr>)}</tbody></table></section></>
}

function CPD({ onToast }: { onToast: (message: string) => void }) {
  const [attended, setAttended] = useState(false)
  return <><PageHeader eyebrow="Professional development" title="CPD attendance" subtitle="Record the required continuing professional development sessions you attend." action={<button className="primary" onClick={() => onToast('CPD certificate download started')}><Icon name="award" /> Download record</button>} /><div className="cpd-grid"><div className="panel cpd-progress"><div className="progress-heading"><div className="ring"><strong>{attended ? '16.5' : '14.5'}</strong><span>/ 20 hrs</span></div><div><h2>2026 CPD progress</h2><span className="muted">You’re on track to meet your annual requirement.</span></div></div><div className="progress-track"><span style={{ width: attended ? '82.5%' : '72.5%' }} /></div><div className="progress-meta"><span>Required: 20 hours</span><strong>{attended ? '3.5' : '5.5'} hours remaining</strong></div></div><div className="panel next-cpd"><span className="stat-icon purple"><Icon name="calendar" /></span><div><span className="eyebrow">Next required session</span><h2>Trauma-informed practice</h2><p><Icon name="calendar" /> 16 May 2026 · Online</p><button className={`outline-button ${attended ? 'done' : ''}`} onClick={() => { setAttended(true); onToast('CPD attendance recorded') }}>{attended ? 'Attendance recorded' : 'Record attendance'}</button></div></div></div><section className="panel table-panel"><div className="panel-heading"><div><h2>Attendance history</h2><span className="muted">Your CPD record for 2026</span></div></div><table><thead><tr><th>Session</th><th>Date</th><th>Format</th><th>Hours</th><th>Status</th></tr></thead><tbody><tr><td><strong>Connecting for Life refresher</strong></td><td>22 Feb 2026</td><td>Online</td><td>2.0</td><td><span className="status success">Attended</span></td></tr><tr><td><strong>Clinical supervision for trainers</strong></td><td>18 Mar 2026</td><td>In person</td><td>4.0</td><td><span className="status success">Attended</span></td></tr><tr><td><strong>Self-harm prevention updates</strong></td><td>28 Mar 2026</td><td>Online</td><td>8.5</td><td><span className="status success">Attended</span></td></tr></tbody></table></section></>
}

function ModalShell({ title, subtitle, children, onClose }: { title: string; subtitle: string; children: React.ReactNode; onClose: () => void }) {
  return <div className="modal-backdrop"><div className="modal"><button className="modal-close" onClick={onClose}>×</button><p className="eyebrow">{title}</p><h2>{subtitle}</h2>{children}</div></div>
}

function FeedbackModal({ session, onClose, onSubmit }: { session: Session; onClose: () => void; onSubmit: (rating: string, notes: string) => void }) {
  const [rating, setRating] = useState('Excellent')
  const [notes, setNotes] = useState('')
  return <ModalShell title="Session feedback" subtitle={session.title} onClose={onClose}><p className="modal-context">{session.date} · {session.location}</p><label>How would you rate the session?<select value={rating} onChange={(e) => setRating(e.target.value)}><option>Excellent</option><option>Good</option><option>Needs improvement</option></select></label><label>Notes for the programme team<textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Share anything that would help us improve..." rows={4} /></label><div className="modal-actions"><button className="secondary" onClick={onClose}>Cancel</button><button className="primary" onClick={() => onSubmit(rating, notes)}>Save feedback</button></div></ModalShell>
}

function StockModal({ onClose, onSubmit }: { onClose: () => void; onSubmit: (item: string, quantity: number) => void }) {
  const [item, setItem] = useState('Connecting for Life workbooks')
  const [quantity, setQuantity] = useState(20)
  return <ModalShell title="Stock request" subtitle="Request training materials" onClose={onClose}><p className="modal-context">Materials are usually delivered within 5 working days.</p><label>Material<select value={item} onChange={(e) => setItem(e.target.value)}><option>Connecting for Life workbooks</option><option>SafeTALK cards</option><option>Suicide bereavement packs</option><option>Trainer lanyards</option></select></label><label>Quantity<input type="number" min="1" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} /></label><div className="modal-actions"><button className="secondary" onClick={onClose}>Cancel</button><button className="primary" onClick={() => onSubmit(item, quantity)}>Submit request</button></div></ModalShell>
}

function BookingModal({ onClose, onSubmit }: { onClose: () => void; onSubmit: (booking: Omit<Booking, 'id' | 'status'>) => void }) {
  const [name, setName] = useState('')
  const [programme, setProgramme] = useState(programmes[0])
  const [county, setCounty] = useState(counties[0])
  const [date, setDate] = useState('18 Apr 2026')
  return <ModalShell title="Participant registration" subtitle="Add a booking" onClose={onClose}><p className="modal-context">Demographic tabs can be completed by the participant through the secure booking flow.</p><label>Participant name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" /></label><div className="form-row"><label>Programme<select value={programme} onChange={(e) => setProgramme(e.target.value)}>{programmes.map(p => <option key={p}>{p}</option>)}</select></label><label>Training date<input value={date} onChange={(e) => setDate(e.target.value)} /></label></div><label>County attending<select value={county} onChange={(e) => setCounty(e.target.value)}>{counties.map(c => <option key={c}>{c}</option>)}</select></label><div className="demographic-note"><Icon name="users" /><span><strong>Demographic information</strong><small>Sex, age, ethnic background, referral source, attendance basis and profession are collected in the participant flow.</small></span></div><div className="modal-actions"><button className="secondary" onClick={onClose}>Cancel</button><button className="primary" disabled={!name.trim()} onClick={() => submitIfValid(name, () => onSubmit({ name, programme, date, county }))}>Save booking</button></div></ModalShell>
}

function submitIfValid(value: string, callback: () => void) { if (value.trim()) callback() }

export default App
