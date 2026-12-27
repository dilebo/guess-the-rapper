const KEY = 'album-game-stats'

const empty = {
    played: 0,
    wins: 0,
    currentStreak: 0,
    maxStreak: 0,
    lastCompleted: null,
    lastGuessCount: null,
    distribution: [0, 0, 0, 0, 0]
}

export function loadStats() {
    try {
        const saved = JSON.parse(localStorage.getItem(KEY))
        if (!saved) return { ...empty, distribution: [...empty.distribution] }

        return {
            ...empty,
            ...saved,
            distribution: Array.isArray(saved.distribution)
                ? saved.distribution
                : [...empty.distribution]
        }
    } catch {
        return { ...empty, distribution: [...empty.distribution] }
    }
}

export function recordResult(won, guessedUsed, todayKey) {
    const stats = loadStats()

    if (stats.lastCompleted === todayKey) {
        if (won && !stats.lastGuessCount) {
            stats.lastGuessCount = guessedUsed
            localStorage.setItem(KEY, JSON.stringify(stats))
        }
        return stats
    }

    const previousDay = stats.lastCompleted

    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const yesterdayKey = yesterday.toDateString()

    stats.played += 1
    stats.lastCompleted = todayKey
    stats.lastGuessCount = won ? guessedUsed : null

    if (won) {
        stats.wins += 1
        stats.distribution[guessedUsed - 1] += 1
        stats.currentStreak =
            previousDay === yesterdayKey ? stats.currentStreak + 1 : 1
        stats.maxStreak = Math.max(stats.maxStreak, stats.currentStreak)
    } else {
        stats.currentStreak = 0
    }

    localStorage.setItem(KEY, JSON.stringify(stats))
    return stats
}