export function optionLabel(options, value) {
  if (!options || value === null || value === undefined || value === '') {
    return value || '-'
  }
  const matched = options.find((item) => item.value === value)
  return matched ? matched.label : value
}

export function statusTagType(value) {
  if (value === 'active' || value === 'synced' || value === 'matched' || value === 'Approved' || value === 'Paid') {
    return 'success'
  }
  if (value === 'pending' || value === 'Pending') {
    return 'warning'
  }
  if (value === 'failed' || value === 'disabled' || value === 'Rejected') {
    return 'danger'
  }
  if (value === 'skipped') {
    return 'info'
  }
  return ''
}

export function optionHint(options, value) {
  if (!options) {
    return ''
  }
  const matched = options.find((item) => item.value === value)
  return matched ? matched.hint : ''
}

export function todayInShanghai() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai' }).format(new Date())
}

export function formatTime(value) {
  if (!value) {
    return '-'
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return value
  }
  const pad = (number) => String(number).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

export async function copyText(text) {
  await navigator.clipboard.writeText(text)
}
