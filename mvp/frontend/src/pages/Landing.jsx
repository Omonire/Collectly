import { Link } from 'react-router-dom'

const features = [
  { title: 'AI-drafted follow-ups', text: 'Collectly writes the next message. You approve before it sends.' },
  { title: 'Promise-to-pay tracking', text: 'Know what was promised and when. Get alerted if it slips.' },
  { title: 'Overdue alerts', text: 'An escalation schedule that never forgets.' },
  { title: 'Payment dashboard', text: 'See every invoice and payment in one place.' },
  { title: 'CSV import', text: 'Import invoices from QuickBooks, Xero, or a CSV file.' },
  { title: 'Human in control', text: 'AI suggests. You decide what goes out.' },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <header className="bg-[#1B1464] text-white">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <span className="text-xl font-bold">Collectly</span>
          <div className="space-x-3">
            <Link to="/login" className="text-white/80 hover:text-white">Log in</Link>
            <Link to="/register" className="bg-[#00E676] text-[#1B1464] font-semibold px-4 py-2 rounded">Sign up</Link>
          </div>
        </div>
      </header>

      <section className="max-w-5xl mx-auto px-6 py-20 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-[#1B1464] mb-4">Stop chasing. Start collecting.</h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-8">
          Collectly drafts every follow-up, tracks every promise to pay, and tells you when to escalate — so you get paid without the awkwardness.
        </p>
        <div className="flex justify-center gap-4">
          <Link to="/register" className="bg-[#00E676] text-[#1B1464] font-semibold px-6 py-3 rounded-lg">Get started</Link>
          <Link to="/login" className="border border-[#1B1464] text-[#1B1464] font-semibold px-6 py-3 rounded-lg">Log in</Link>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-20">
        <h2 className="text-2xl font-bold text-[#1B1464] mb-6 text-center">What Collectly does</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {features.map((f) => (
            <div key={f.title} className="bg-white rounded-xl shadow p-5">
              <h3 className="font-semibold text-[#1B1464] mb-2">{f.title}</h3>
              <p className="text-sm text-slate-600">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="text-center text-slate-400 text-sm py-8">
        © 2026 Collectly. All rights reserved.
      </footer>
    </div>
  )
}
