const STEPS = [
  {
    num: '01',
    title: 'Book or Walk In',
    desc: 'Fill our quick quote form or walk into Anjola House, beside Gastab Filling Station, Iyana Sele, Mokola directly.',
  },
  {
    num: '02',
    title: 'Free 30-Min Diagnosis',
    desc: 'We test the device thoroughly and give you a transparent, fixed quote before repair.',
  },
  {
    num: '03',
    title: 'Precision Repair',
    desc: 'Our certified technicians perform the fix with genuine OEM parts — mostly same day.',
  },
  {
    num: '04',
    title: 'Track & Pick Up',
    desc: 'Track progress online with your ticket ID and collect with repair warranty protection.',
  },
]

export default function HowWeWorkSection() {
  return (
    <section className="py-20 bg-[#faf8ff] border-y border-purple-100">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="font-mono text-xs font-bold text-purple-600 uppercase tracking-widest">
            SIMPLE PROCESS
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-2">
            How we fix your device in 4 easy steps
          </h2>
          <p className="text-slate-600 text-base mt-2.5">
            No long wait times, no hidden costs. Simple, reliable, and trackable.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((step) => (
            <div
              key={step.num}
              className="p-7 rounded-[22px] bg-white border border-purple-100 shadow-[0_4px_14px_-4px_rgba(124,58,237,0.06)] hover:-translate-y-1 hover:border-purple-300 hover:shadow-[0_16px_30px_-8px_rgba(124,58,237,0.12)] transition-all"
            >
              <div className="w-11 h-11 rounded-[14px] bg-purple-600 text-white font-mono text-base font-extrabold flex items-center justify-center mb-5 shadow-md shadow-purple-500/30">
                {step.num}
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 mb-2">{step.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
