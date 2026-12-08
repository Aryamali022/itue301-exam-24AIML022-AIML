// Formats a date as DD/MM/YYYY.
// The API stores dates at midnight UTC, so read the UTC parts to avoid
// showing the previous day in time zones behind UTC.
export const formatDate = (value) => {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '--/--/----'
  const dd = String(d.getUTCDate()).padStart(2, '0')
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0')
  return `${dd}/${mm}/${d.getUTCFullYear()}`
}

// Today's local date as YYYY-MM-DD (used as the min value of the date input)
export const todayISO = () => {
  const d = new Date()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}
