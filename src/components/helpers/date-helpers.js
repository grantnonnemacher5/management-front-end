export function getDateInOneMonth() {
    let d = new Date()
    d.setMonth(d.getMonth() + 1)
    return d.toLocaleString().split(",")[0]
}

export function getDateInTwelveMonths() {
    let d = new Date()
    d.setFullYear(d.getFullYear() + 1)
    return d.toLocaleString().split(",")[0]
}

export function olderThanDays(date, days) {
    const oneDayInMs = 1000 * 60 * 60 * 24;
    return (new Date() - new Date(date)) > (oneDayInMs * days)
}

export function getLaterDate(d1, d2) {
    if (!d1 && !d2) return null
    if (!d1) return d2
    if (!d2) return d1
    if (new Date(d1) > new Date(d2)) {
        return d1
    } 
    return d2
}

export const requestHasAlarm = request => {
    return  request.follow_up_date && new Date() > new Date(request.follow_up_date) || (request.last_received_date || request.last_sent_date) && olderThanDays( getLaterDate(request.last_sent_date, request.last_received_date), 14)
}