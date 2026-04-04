export function exportToCsv(applications) {
  const headers = [
    'Company', 'Role', 'Status', 'Location',
    'Salary Min', 'Salary Max', 'Job URL',
    'Applied Date', 'Follow-up Date', 'Contact Name', 'Notes',
  ]
  const rows = applications.map((app) => [
    app.company || '',
    app.role || '',
    app.status || '',
    app.location || '',
    app.salary_min || '',
    app.salary_max || '',
    app.job_url || '',
    app.applied_date || '',
    app.follow_up_date || '',
    app.contact_name || '',
    (app.notes || '').replace(/"/g, '""'),
  ])

  const csv = [headers, ...rows]
    .map((r) => r.map((v) => `"${v}"`).join(','))
    .join('\n')

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `jobtrackr-applications-${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function exportToJson(profile, applications) {
  const data = { profile, applications, exportedAt: new Date().toISOString() }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `jobtrackr-data-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
