import { useEffect, useState } from 'react'
import { albums } from './albums'
import { loadStats, recordResult } from './albumStats'

function AlbumPic({ album, blur }) {
  const [src, setSrc] = useState(null)

  useEffect(() => {
    setSrc(null)
    const title = encodeURIComponent(album.wiki.replaceAll(' ', '_'))
    fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${title}`)
      .then(res => res.json())
      .then(data => {
        setSrc(data.thumbnail?.source || data.originalimage?.source || null)
      })
      .catch(() => setSrc(null))
  }, [album])

  if (!src) return <div className="album-cover album-cover-loading">Loading cover...</div>

  return (
    <img
      className="album-cover"
      src={src}
      alt="Blurred album cover"
      style={{ filter: `blur(${blur}px)`,
      transform: blur > 0 ? 'scale(1.06)' : 'scale(1)' }}
    />
  )  
}

const albumPool = albums.filter(a => a?.title)

function getDateKey() {
  const now = new Date()
  return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`
}

function getDailyAlbum() {
  const now = new Date()
  const days = Math.floor(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) / 86400000)
  const index = ((days * 2654435761) >>> 0) % albumPool.length
  return albumPool[index]
}

export default function AlbumCoverGame() {
  const [target] = useState(() => getDailyAlbum())
  const [search, setSearch] = useState('')
  const [guesses, setGuesses] = useState(() => {
    try{
      const saved = localStorage.getItem(`album-daily-${getDateKey()}`)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })
  const [stats, setStats] = useState(() => loadStats)
  const [shareMessage, setShareMessage] = useState('')
  const [now, setNow] = useState(Date.now())


  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    localStorage.setItem(`album-daily-${getDateKey()}`, JSON.stringify(guesses))
  }, [guesses])

  const won = guesses.includes(target.title)
  const lost = !won && guesses.length >= 5
  const over = won || lost
  const wrong = guesses.filter(g => g !== target.title).length
  const blur = over ? 0 : [26, 20, 14, 8, 4][guesses.length]

  const suggestions = albums.filter(a =>
    a?.title &&
    search.length > 0 &&
    a.title.toLowerCase().includes(search.toLowerCase()) &&
    !guesses.includes(a.title)
  ).slice(0, 6)

  useEffect(() => {
    if (!over) return
    setStats(recordResult(won, guesses.length, new Date().toDateString()))
  }, [over])

  function makeGuess(album) {
    if (over) return
    setGuesses([...guesses, album.title])
    setSearch('')
  }

  function getCountDown() {
    const midnight = new Date()
    midnight.setHours(24, 0, 0, 0)

    const diff = midnight - now
    const hours = Math.floor(diff/3600000)
    const minutes = Math.floor(diff/60000) % 60
    const seconds = Math.floor(diff/1000) % 60

    const pad = n => String(n).padStart(2, '0')
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
  }

  function buildShareText() {
    const squares = guesses
        .map(g => (g === target.title ? '\u{1F7E9}' : '\u{1F7E5}' ))
        .join('')

    return [
        `Guess The Album Cover. ${new Date().toLocaleDateString('en-CA')}`,
        won ? `Got it in ${guesses.length}/5` : 'Did not get it today',
        squares,
        'Can you beat me?',
        window.location.origin + window.location.pathname
    ].join('\n')
  }

  async function shareResult() {
    const text = buildShareText()

    if (navigator.share) {
        try{
            await navigator.share({ text })
            return
        } catch (error) {
            if (error.name === 'AbortError') return
        }
    }

    try {
        await navigator.clipboard.writeText(text)
        setShareMessage('Result copied!')
    } catch {
        setShareMessage('Could not copy result.')
    }
  }

  const distribution = stats.distribution ?? [0, 0, 0, 0, 0]

  return (
    <>
      <div className="album-cover-wrap">
        <AlbumPic album={target} blur={blur} />
      </div>

      <p className="album-status">
        {over
          ? won
            ? `You got it in ${guesses.length}!`
            : 'Out of guesses'
          : `Guess ${guesses.length + 1} of 5`}
      </p>

      {wrong >= 3 && <p className="album-hint">Hint: The artist is {target.artist}</p>}
      {wrong >= 4 && <p className="album-hint">Hint: Released {target.year}</p>}

      {over ? (
        <div className="album-result">
          <h3>{target.title}</h3>
          <p>{target.artist} . {target.year}</p>
          <p>
            Played {stats.played} . Won {stats.wins} . Streak {stats.currentStreak} . Best {stats.maxStreak}
          </p>
          <div className="album-distribution">
            {distribution.map((count, i) => {
                const totalWins = distribution.reduce((sum, n) => sum + n, 0)
                const percentage = totalWins ? Math.round((count / totalWins) * 100) : 0
                const isToday = won && guesses.length === i + 1

                return (
                    <div className="album-distribution-row" key={i}>
                        <span>{i + 1}</span>
                        <div
                            className={isToday ? 'album-distribution-bar current' : 'album-distribution-bar'}
                            style={{width: `${Math.max((percentage, 8) * 100, 8)}%`}}
                        >
                            {percentage}%
                        </div>
                    </div>
                )
            })

            }
          </div>
          <button
            className="share-button" 
            onClick={shareResult}
          >
            Share result
          </button>
          {shareMessage && <p>{shareMessage}</p>}
          <p>Next album in {getCountDown()}</p>
        </div>
      ) : (
        <section className="search-box">
          <input
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Type an album title..."
            autoComplete="off"
          />
          {suggestions.length > 0 && (
            <div className="suggestions">
              {suggestions.map(a => (
                <button
                  key={a.title}
                  type="button"
                  className="suggestion-item"
                  onClick={() => makeGuess(a)}
                >
                  <span>{a.title}</span>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {guesses.length > 0 && (
        <div className="album-guesses">
          {guesses.map(g => (
            <p 
              key={g} 
              className={g === target.title ? 'album-guess correct' : 'album-guess'}
            >
              {g === target.title ? '+' : 'x'} {g}
            </p>
          ))}
        </div>
      )}
    </>
  )
}
