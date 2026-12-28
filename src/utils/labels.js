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

export function timeZoneId(conversionTimeZone) {
  return conversionTimeZone === 'UTC+0' ? 'UTC' : 'Asia/Shanghai'
}

export function todayInTimeZone(conversionTimeZone) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: timeZoneId(conversionTimeZone) }).format(new Date())
}

export function todayInShanghai() {
  return todayInTimeZone('UTC+8')
}

export function formatTime(value, conversionTimeZone) {
  if (!value) {
    return '-'
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return value
  }
  const pad = (number) => String(number).padStart(2, '0')
  if (!conversionTimeZone) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  }
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timeZoneId(conversionTimeZone),
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).formatToParts(date)
  const partValue = (type) => parts.find((part) => part.type === type)?.value || ''
  const hour = partValue('hour') === '24' ? '00' : partValue('hour')
  return `${partValue('year')}-${partValue('month')}-${partValue('day')} ${hour}:${partValue('minute')}:${partValue('second')}`
}

export async function copyText(text) {
  await navigator.clipboard.writeText(text)
}
