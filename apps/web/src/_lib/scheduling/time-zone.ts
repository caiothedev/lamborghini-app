// Conversões de data e hora entre UTC e o fuso de cada concessionária usando apenas a API Intl

const formatterCache = new Map<string, Intl.DateTimeFormat>()

function getPartsFormatter(timeZone: string) {
    let formatter = formatterCache.get(timeZone)
    if (!formatter) {
        formatter = new Intl.DateTimeFormat("en-US", {
            timeZone,
            hourCycle: "h23",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
        })
        formatterCache.set(timeZone, formatter)
    }
    return formatter
}

export interface ZonedParts {
    year: number
    month: number
    day: number
    hour: number
    minute: number
}

// Data e hora de parede de um instante em um fuso
export function getZonedParts(date: Date, timeZone: string): ZonedParts {
    const parts = getPartsFormatter(timeZone).formatToParts(date)
    const read = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value)
    return { year: read("year"), month: read("month"), day: read("day"), hour: read("hour"), minute: read("minute") }
}

// Diferença em milissegundos entre o horário de parede do fuso e o UTC naquele instante
function getOffsetMs(date: Date, timeZone: string) {
    const { year, month, day, hour, minute } = getZonedParts(date, timeZone)
    const seconds = date.getUTCSeconds()
    const asUtc = Date.UTC(year, month - 1, day, hour, minute, seconds)
    return asUtc - (date.getTime() - date.getUTCMilliseconds())
}

// Converte "AAAA-MM-DD" e uma hora cheia no fuso informado para o instante em UTC
export function zonedTimeToUtc(date: string, hour: number, timeZone: string) {
    const [year, month, day] = date.split("-").map(Number) as [number, number, number]
    const wallClock = Date.UTC(year, month - 1, day, hour)
    const firstGuess = wallClock - getOffsetMs(new Date(wallClock), timeZone)
    // Recalcula com o offset do resultado para acertar os dias de troca de horário de verão
    const corrected = wallClock - getOffsetMs(new Date(firstGuess), timeZone)
    return new Date(corrected)
}

// Data no formato AAAA-MM-DD de um instante no fuso informado
export function toZonedDateString(date: Date, timeZone: string) {
    const { year, month, day } = getZonedParts(date, timeZone)
    return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`
}

// Dia da semana (0 = domingo) de uma data no formato AAAA-MM-DD
export function getWeekday(date: string) {
    const [year, month, day] = date.split("-").map(Number) as [number, number, number]
    return new Date(Date.UTC(year, month - 1, day)).getUTCDay()
}

export function formatHour(hour: number) {
    return `${String(hour).padStart(2, "0")}:00`
}

export function parseHour(time: string) {
    return Number(time.slice(0, 2))
}
