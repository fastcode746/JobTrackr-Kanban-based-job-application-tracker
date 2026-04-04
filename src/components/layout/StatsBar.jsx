import useAppStore from '../../store/useAppStore'

function StatCard({ label, value, lightClass, darkClass }) {
  return (
    <div className={`flex flex-col px-6 py-4 rounded-xl ${lightClass} ${darkClass}`}>
      <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
        {label}
      </span>
      <span className="text-2xl font-bold text-gray-800 dark:text-gray-100">{value}</span>
    </div>
  )
}

export default function StatsBar() {
  const applications = useAppStore((s) => s.applications)

  const total = applications.length
  const applied = applications.filter((a) => a.status === 'applied').length
  const interview = applications.filter((a) => a.status === 'interview').length
  const offer = applications.filter((a) => a.status === 'offer').length
  const rejected = applications.filter((a) => a.status === 'rejected').length
  const saved = applications.filter((a) => a.status === 'saved').length

  const responseRate =
    applied > 0 ? Math.round(((interview + offer + rejected) / applied) * 100) : 0

  const interviewRate =
    applied > 0 ? Math.round((interview / applied) * 100) : 0

  const active = saved + applied + interview

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 px-6 py-3">
      <StatCard
        label="Total Applications"
        value={total}
        lightClass="bg-gray-50"
        darkClass="dark:bg-gray-800"
      />
      <StatCard
        label="Response Rate"
        value={`${responseRate}%`}
        lightClass="bg-blue-50"
        darkClass="dark:bg-blue-950"
      />
      <StatCard
        label="Interview Rate"
        value={`${interviewRate}%`}
        lightClass="bg-violet-50"
        darkClass="dark:bg-violet-950"
      />
      <StatCard
        label="Active Applications"
        value={active}
        lightClass="bg-teal-50"
        darkClass="dark:bg-teal-950"
      />
    </div>
  )
}
