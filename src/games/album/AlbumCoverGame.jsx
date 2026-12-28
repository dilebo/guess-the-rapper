import { useEffect, useState } from 'react'
import { albums } from './albums'
import { supabase } from '../../supabaseClient'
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

function getPoints(guessCount) {
  if (guessCount <= 1) return 50
  if (guessCount === 2) return 40
  if (guessCount === 3) return 30
  if (guessCount === 4) return 20
  return 10
}

function getDailyAlbum() {
  const now = new Date()
  const days = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000)
  const index = ((days * 2654435761) >>> 0) % albumPool.length
  return albumPool[index]
}

export default function AlbumCoverGame({ user, profile, onScoreSaved}) {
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
  const [stats, setStats] = useState(() => loadStats())
  const [shareMessage, setShareMessage] = useState('')
  const [now, setNow] = useState(Date.now())
  const [showResult, setShowResult] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const [scoreMessage, setScoreMessage] = useState('')


  useEffect(() => {
    const startDay = getDateKey()

    const timer = setInterval(() => {
      if (getDateKey() !== startDay) {
        window.location.reload()
        return
      }

      setNow(Date.now())
    }, 1000)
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

  async function submitScore(points, guessCount, playedOn) {
    const { error } = await supabase.from('scores').upsert(
      {
        user_id: user.id,
        mode: 'cover',
        points,
        guesses: guessCount,
        played_on: playedOn,
      },
      {onConflict: 'user_id, mode, played_on', ignoreDuplicates: true }
    )
    if (!error) {
      setScoreMessage(`Score saved: ${points} points.`)
      onScoreSaved()
    } else {
      console.error(error)
      setScoreMessage('Could not save your score.')
    }
  }

  useEffect(() => {
    if (!won) return
    const points = getPoints(guesses.length)
    const playedOn = new Date().toLocaleDateString('en-CA')

    if (user && profile) {
      submitScore(points, guesses.length, playedOn)
    } else {
      localStorage.setItem(
        'pendingAlbumScore',
        JSON.stringify({ points, guesses: guesses.length, playedOn })
      )
      setScoreMessage(
        user
          ? 'Choose a display name above to save your score.'
          : 'Log in above to save your score to the leaderboard.'
      )
    }
  }, [won, user, profile])

  useEffect(() => {
    if (!user || !profile) return
    const pending = localStorage.getItem('pendingAlbumScore')
    if (!pending) return
    const { points, guesses: g, playedOn} = JSON.parse(pending)
    localStorage.removeItem('pendingAlbumScore')
    submitScore(points, g, playedOn)
  }, [user, profile])

  function makeGuess(album) {
    if (over) return

    const nextGuesses = [...guesses, album.title]
    setGuesses(nextGuesses)
    setSearch('')

    if (album.title === target.title || nextGuesses.length >= 5) {
      setTimeout(() => setShowResult(true), 700)
    }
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

  return (
    <>
      <section className="search-box">
        <div className='search-input-wrap'>
          <input
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Type an album title..."
          autoComplete="off"
          />

          <button
            className='help-button'
            onClick={() => setShowHelp(true)}
            aria-label='How to play'
          >
            ?
          </button>
        </div>
        
        {suggestions.length > 0 && (
          <div className="suggestions">
            {suggestions.map(a => (
              <div
                key={a.title}
                onClick={() => makeGuess(a)}
                className="suggestion"
              >
                {a.title}
              </div>
            ))}
          </div>
        )}
      </section>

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
      
      {wrong >= 3 && <p className="album-hint">Hint: Released {target.year}</p>}
      {wrong >= 4 && <p className="album-hint">Hint: The artist is {target.artist}</p>}

      {over && (
        <button
          className='share-button'
          onClick={() => setShowResult(true)}
        >
          View Result
        </button>
      )}

      {guesses.length > 0 && (
        <div className="album-guesses">
          {guesses.map(g => (
            <p 
              key={g} 
              className={g === target.title ? 'album-guess correct' : 'album-guess'}
            >
              {g === target.title ? <span className='guess-check'>{'\u2714\uFE0F'}</span> : '\u274C'} {g}
            </p>
          ))}
        </div>
      )}

      {showHelp && (
        <div className='modal-overlay' onClick={() => setShowHelp(false)}>
          <div
            className='modal-panel help-modal'
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className='modal-close'
              onClick={() => setShowHelp(false)}
            >
              {'\u2715'}
            </button>

            <h2>How to play</h2>

            <p>
              Guess the album from its blurred cover. You have 5 guesses,
              and every wrong guess makes the cover a little clearer.
            </p>

            <h3>How guessing works</h3>

            <ul>
              <li>
                Start typing an album title, then select one of the suggestions.
                Typing alone does not count as a guess.
              </li>
              <li>
                Albums you have already guessed will not show up again.
              </li>
            </ul>

            <h3>Hints</h3>

            <ul>
              <li>
                <strong>3 wrong guesses:</strong> the year the album was released is revealed
              </li>
              <li>
                <strong>4 wrong guesses:</strong> the artist is revealed
              </li>
            </ul>

            <p>
              A new album drops every day at midnight. Come back daily
              to build your streak.
            </p>
          </div>
        </div>
      )}

      {showResult && over && (
        <div
          className='modal-overlay'
          onClick={() => setShowResult(false)}
        >
          <div
            className='modal-panel result-modal'
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className='modal-close'
              onClick={() => setShowResult(false)}
            >
              {'\u2715'}
            </button>

            <h2>
              {won
                ? `You got it in ${guesses.length} ${guesses.length === 1 ? 'guess' : 'guesses'}!`
                : 'Out of guesses!'
              }
              <br />
              It was {target.title}
            </h2>

            <p>{target.artist} . {target.year}</p>

            {scoreMessage && <p className='auth-message'>{scoreMessage}</p>}
          
            <button 
              className='share-button'
              onClick={shareResult}
            >
              Share result
            </button>

            {shareMessage && <p className='auth-message'>{shareMessage}</p>}

            <div className='countdown'>
              <span className='countdown-label'>Next album in</span>
              <span className='countdown-time'>{getCountDown()}</span>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
