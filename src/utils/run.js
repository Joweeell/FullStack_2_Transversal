export function isValidRun(value) {
  const run = value.toUpperCase()

  if (!/^[0-9]{6,8}[0-9K]$/.test(run)) return false

  const body = run.slice(0, -1)

  if (Number(body) === 0) return false

  let sum = 0
  let factor = 2

  for (let i = body.length - 1; i >= 0; i--) {
    sum += Number(body[i]) * factor
    factor = factor === 7 ? 2 : factor + 1
  }

  const result = 11 - (sum % 11)
  const digit = result === 11 ? '0' : result === 10 ? 'K' : String(result)

  return digit === run.slice(-1)
}