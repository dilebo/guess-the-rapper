import { useEffect, useState } from 'react'
import { supabase } from '../../supabaseClient'
import { rappers } from './rappers'

function getColor(guessValue, targetValue){
  if (guessValue === targetValue) return 'green'
  if (guessValue === 'Both' || targetValue === 'Both') return 'yellow'
  return 'red'
}

function getArrow(guessValue, targetValue){
  if (guessValue === targetValue) return ''
  return targetValue > guessValue ? ' ⬆️' : ' ⬇️'
}

function getPoints(guessCount) {
  if (guessCount <= 1) return 50
  if (guessCount === 2) return 40
  if (guessCount === 3) return 30
  if (guessCount === 4) return 20
  if (guessCount === 5) return 10
  if (guessCount === 6) return 5
  return 0
}

function RapperPic({name}) {
  const photoOverrides = {
    "The Notorious B.I.G." : "https://thumb.wikimedia.org/wikipedia/en/thumb/8/8c/Biggie_Smalls_1997.jpg/250px-Biggie_Smalls_1997.jpg",
    "Dr. Dre" : "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/Dr._Dre_in_2026_%28cropped%29_2.jpg/250px-Dr._Dre_in_2026_%28cropped%29_2.jpg",
    "Foxy Brown" : "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/Foxy_Brown_backstage.png/250px-Foxy_Brown_backstage.png",
    "Ransom" : "https://static.wikia.nocookie.net/nickiminaj/images/7/7e/Ransom.jpg/revision/latest?cb=20120430160756"
  }

  const [src, setSrc] = useState(photoOverrides[name] || null)

  const wikiTitles = {
    "Tupac": "Tupac Shakur",
    "Kanye West": "Ye (rapper)",
    "The Fugees": "Fugees",
    "Outkast": "Outkast",
    "Drake": "Drake (rapper)",
    "The Notorious B.I.G.": "The Notorious B.I.G.",
    "Common" : "Common (rapper)",
    "Redman" : "Redman (rapper)",
    "Scarface" : "Scarface (rapper)",
    "Bow Wow" : "Bow Wow (rapper)",
    "Wale" : "Wale (rapper)",
    "Gunna" : "Gunna (rapper)",
    "Offset" : "Offset (rapper)",
    "Takeoff" : "Takeoff (rapper)",
    "Eve" : "Eve (rapper)",
    "Noname" : "Noname (rapper)",
    "M.I.A." : "M.I.A (rapper)",
    "Malice" : "Malice (rapper)",
    "Ka" : "Ka (rapper)",
    "Evidence" : "Evidence (musician)",
    "Saba" : "Saba (rapper)",
    "Bas" : "Bas (rapper)",
    "Griselda" : "Griselda Records",
    "Atmosphere" : "Atmosphere (group)",
    "Armand Hammer" : "Armand Hammer (group)",
  }

  useEffect(() => {
    if (photoOverrides[name]) return
    const title = (wikiTitles[name] || name).replaceAll(' ', '_')
    fetch(`https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=pageimages&piprop=thumbnail&format=json&pithumbsize=200&redirects=1&origin=*`)
      .then(res => res.json())
      .then(data => {
        const page = Object.values(data.query.pages)[0]
        if (page.thumbnail) setSrc(page.thumbnail.source)
      })
    .catch(() => {})
  }, [name])

  if (!src) return <div className='rapper-pic fallback'>{name[0]}</div>
  return <img src={src} alt={name} className='rapper-pic' />
}

function getDailyRapper() {
  const today = new Date()
  const dateString = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`

  let hash = 0
  for (let i =0; i < dateString.length; i++) {
    hash = (hash * 31 + dateString.charCodeAt(i)) >>> 0
  }

  return rappers[hash % rappers.length]
}

function getTodayKey() {
  const today = new Date()
  return `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`
}

function loadDailyGuesses() {
  try {
    const saved = JSON.parse(localStorage.getItem('dailyGame'))
    if (saved && saved.date === getTodayKey() && Array.isArray(saved.guesses)) return saved.guesses
  } catch {}
  return []
}

function NextRapperCountdown() {
  const [msLeft, setMsLeft] = useState(() => msUntilMidnight())

  function msUntilMidnight() {
    const now = new Date()
    const midnight = new Date(now)
    midnight.setHours(24, 0, 0, 0)
    return midnight - now
  }

  useEffect(() => {
    const startDay = getTodayKey()
    const timer = setInterval(() => {
      if (getTodayKey() !== startDay) {
        window.location.reload()
        return
      }
      setMsLeft(msUntilMidnight())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const totalSeconds = Math.floor(msLeft / 1000)
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, '0')
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0')
  const seconds = String(totalSeconds % 60).padStart(2, '0')

  return (
    <div className='countdown'>
      <span className='countdown-label'>Next rapper in</span>
      <span className='countdown-time'>{hours}:{minutes}:{seconds}</span>
    </div>
  )
}

export default function RapperGame({ user, profile, onScoreSaved}) {
    const [target, setTarget] = useState(() => getDailyRapper())
    const [search, setSearch] = useState('')
    const [guesses, setGuesses] = useState(() => loadDailyGuesses())
    const won = guesses.some(g => g.name === target.name)
    const [isPractice, setIsPractice] = useState(false)
    const [scoreMessage, setScoreMessage] = useState('')
    const [shareMessage, setShareMessage] = useState('')
    const [showResult, setShowResult] = useState(false)
    const [showHelp, setShowHelp] = useState(false)
    const [statsMessage, setStatsMessage] = useState('')

    async function submitScore(points, guessCount, playedOn) {
    const {error} = await supabase.from('scores').upsert(
      {
        user_id: user.id,
        mode: 'rapper',
        points,
        guesses: guessCount,
        played_on: playedOn,
      },
      { onConflict: 'user_id, mode, played_on', ignoreDuplicates: true }
    )
    if (!error) {
      setScoreMessage(`Score saved: ${points} points.`)
      onScoreSaved()
    }
  }

  useEffect(() => {
    if (!won) return
    const timer = setTimeout(() => {
      setShowResult(true)
    }, 800)

    return () => clearTimeout(timer)
  }, [won])

  useEffect(() => {
    if (!won || isPractice) return
    const points = getPoints(guesses.length)
    const playedOn = new Date().toLocaleDateString('en-CA')

    if (user && profile) {
      submitScore(points, guesses.length, playedOn)
    } else {
      localStorage.setItem(
        'pendingScore',
        JSON.stringify({ points, guesses: guesses.length, playedOn })
      )
      setScoreMessage(
        user
          ? 'Choose a display name above to save your score.'
          : 'Log in above to save your score to the leaderboard.' 
      )
    }
  }, [won, isPractice, user, profile])

  useEffect(() => {
    if (!user || !profile) return
    const pending = localStorage.getItem('pendingScore')
    if (!pending) return
    const { points, guesses: g, playedOn } =JSON.parse(pending)
    localStorage.removeItem('pendingScore')
    submitScore(points, g, playedOn)
    }, [user, profile])

  useEffect(() => {
    if (!isPractice) {
      localStorage.setItem('dailyGame', JSON.stringify({
        date: getTodayKey(),
        guesses: guesses
      }))
    }
  }, [guesses, isPractice])

  const suggestions = rappers.filter(r => 
    r.name.toLowerCase().includes(search.toLowerCase()) &&
    search.length > 0 &&
    !guesses.some(g => g.name === r.name)
  )

  function makeGuesses(rapper) {
    setGuesses([rapper, ...guesses])
    setSearch('')

    const isStatsMatch = 
      rapper.albums === target.albums &&
      rapper.debut === target.debut &&
      rapper.gender === target.gender &&
      rapper.alive === target.alive &&
      rapper.type === target.type

    setStatsMessage(
      isStatsMatch && rapper.name !== target.name 
        ?  'All stats match, but that is not the artist.'
        : ''
    )
  }

  function newGame() {
    setTarget(rappers[Math.floor(Math.random() * rappers.length)])
    setGuesses([])
    setSearch('')
    setIsPractice(true)
    setStatsMessage('')
  }

  function backToDaily() {
    setTarget(getDailyRapper())
    setGuesses(loadDailyGuesses())
    setIsPractice(false)
    setStatsMessage('')
  }

  function buildShareText() {
    const emoji = {
      green: '\u{1F7E9}',
      yellow: '\u{1F7E8}',
      red: '\u{1F7E5}',
    }

    const rows = [...guesses].reverse().map((rapper) => {
    return [
      getColor(rapper.albums, target.albums),
      getColor(rapper.debut, target.debut),
      getColor(rapper.gender, target.gender),
      getColor(rapper.alive, target.alive),
      getColor(rapper.type, target.type),
    ]
      .map((color) => emoji[color])
      .join('')
  })

  const title = !isPractice
    ? `Daily Rapper . ${new Date().toLocaleDateString('en-ZA')}`
    : 'Practice Mode'

    return [
      title,
      `Won in ${guesses.length} ${guesses.length === 1 ? 'guess' : 'guesses'} . ${getPoints(guesses.length)} points`,
      '',
      ...rows,
      'Can you beat my score?',
      window.location.origin + window.location.pathname,
    ].join('\n')
  }

  async function shareResult() {
    const text = buildShareText()

    if (navigator.share) {
      try {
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

  return(
        <>
          {won ? (
            !showResult && (
              <button className='result-button' onClick={() => setShowResult(true)}>
                View Result
              </button>
            )
          ) : (
            <div className='search-box'>
              <div className='search-input-wrap'>  
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Type a rapper's name..."
              />

                <button
                  className='help-button'
                  onClick={() => setShowHelp(true)}
                  aria-label='How to play'
                >
                  ?
                </button>
              </div>

              <div className='suggestions'>
                {suggestions.slice(0, 6).map(r => (
                  <div key={r.name} onClick={() => makeGuesses(r)} 
                  className='suggestion'>
                      {r.name}
                  </div>
                ))}
              </div>
            </div>
          )}

          {statsMessage && <p className='auth-message'>{statsMessage}</p>}

          {guesses.length > 0 && (
            <div className='board'>
              <div className='row labels'>
                <div>Rapper</div>
                <div>Albums</div>
                <div>Debut</div>
                <div>Gender</div>
                <div>Alive</div>
                <div>Type</div>
              </div>

              {guesses.map(g => (
                <div className='row' key={g.name}>
                  <div className='cell name' title={g.name}>
                    <RapperPic name={g.name}/>
                  </div>
                  <div className={`cell ${getColor(g.albums, target.albums)}`}>{g.albums}{getArrow(g.albums, target.albums)}</div>
                  <div className={`cell ${getColor(g.debut, target.debut)}`}>{g.debut}{getArrow(g.debut, target.debut)}</div>
                  <div className={`cell ${getColor(g.gender, target.gender)}`}>{g.gender}</div>
                  <div className={`cell ${getColor(g.alive, target.alive)}`}>{g.alive ? 'Yes' : 'No'}</div>
                  <div className={`cell ${getColor(g.type, target.type)}`}>{g.type}</div>
                </div>
              ))}
            </div>
      )}

      {showHelp && (
        <div className="modal-overlay" onClick={() => setShowHelp(false)}>
         <div
            className="modal-panel help-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setShowHelp(false)}
              >
              {'\u2715'}
            </button>

            <h2>How to Play</h2>

            <p>
              Guess the mystery rapper. Every guess reveals clues comparing
              that rapper to the answer. There is no guess limit, so keep
              going until you get it.
            </p>

            <h3>What the clues mean</h3>

            <ul>
              <li>
                <strong>Albums:</strong> how many studio albums they have
                released. Mixtapes, EPs, and features do not count.
              </li>
              <li>
                <strong>Gender:</strong> male, female, or both for groups
                with both male and female members.
              </li>
              <li>
                <strong>Debut:</strong> the year they released their first
                studio album, not their first song or mixtape.
              </li>
              <li>
                <strong>Alive:</strong> if the artist is alive or has passed. In 
                cases where at least one member of the group is alive it is counted
                as the group being "alive".
              </li>
              <li>
                <strong>Type:</strong> solo artist, duo or group. Members
                and their groups are separate entries, so guessing Outkast
                when the answer is André 3000 gives red for Type, because a
                group is not a solo artist.
              </li>
            </ul>

            <h3>Reading the colours</h3>

            <ul>
              <li>
                <strong>Green</strong> means an exact match.
              </li>
              <li>
                <strong>Yellow</strong> only happens for Gender. It means a
                partial match, for example guessing a male rapper when the
                answer is a group with both male and female members.
              </li>
              <li>
                <strong>Red</strong> means no match.
              </li>
              <li>
                <strong>{'\u2191'}</strong> means the answer is higher: more
                albums, or a later debut year.
              </li>
              <li>
                <strong>{'\u2193'}</strong> means the answer is lower: fewer
                albums, or an earlier debut year.
              </li>
            </ul>

            <p>
              A new rapper drops every day. Practice Mode gives you random
              rappers whenever you want.
            </p>
        </div>
      </div>
      )}

      {showResult && won && (
        <div className='modal-overlay' onClick={() => setShowResult(false)}>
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
              You got it in {guesses.length}{' '}
              {guesses.length === 1 ? 'guess' : 'guesses'}! It was <br />{target.name}
            </h2>

            {scoreMessage && (
              <p className='auth-message'>{scoreMessage}</p>
            )}

            <button
              onClick={() => {
                setShowResult(false)
                newGame()
              }}
            >
              {isPractice ? 'Play Again' : 'Practice Mode'}
            </button>

            <button className='share-button' onClick={shareResult}>
              Share result
            </button>

            {shareMessage && <p className='auth-message'>{shareMessage}</p>}

            {isPractice && (
              <button
                onClick={() => {
                  setShowResult(false)
                  backToDaily()
                }}
              >
                Back to Daily
              </button>
            )}

            {isPractice ? (
              <p>Practice Mode</p>
            ) : (
              <NextRapperCountdown />
            )}

          </div>
        </div>
      )}
    </>
  )
}
