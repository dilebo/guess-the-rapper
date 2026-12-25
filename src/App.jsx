import { useEffect, useState } from 'react'
import './App.css'
import { supabase } from './supabaseClient'

const rappers = [
  {name: "Jay-Z", albums: 13, debut: 1996, gender: "Male", alive: true, type: "Solo"},
  {name: "Eminem", albums: 12, debut: 1996, gender: "Male", alive: true, type: "Solo"},
  {name: "Nas", albums: 17, debut: 1994, gender: "Male", alive: true, type: "Solo"},
  {name: "Tupac", albums: 5, debut: 1991, gender: "Male", alive: false, type: "Solo"},
  {name: "The Notorious B.I.G.", albums: 2, debut: 1994, gender: "Male", alive: false, type: "Solo"},
  {name: "Snoop Dogg", albums: 19, debut: 1993, gender: "Male", alive: true, type: "Solo"},
  {name: "Lil Wayne", albums: 14, debut: 1999, gender: "Male", alive: true, type: "Solo"},
  {name: "Kanye West", albums: 10, debut: 2004, gender: "Male", alive: true, type: "Solo"},
  {name: "Drake", albums: 8, debut: 2010, gender: "Male", alive: true, type: "Solo"},
  {name: "Kendrick Lamar", albums: 6, debut: 2011, gender: "Male", alive: true, type: "Solo"},
  {name: "Nicki Minaj", albums: 5, debut: 2010, gender: "Female", alive: true, type: "Solo"},
  {name: "Cardi B", albums: 2, debut: 2018, gender: "Female", alive: true, type: "Solo"},
  {name: "Megan Thee Stallion", albums: 3, debut: 2020, gender: "Female", alive: true, type: "Solo"},
  {name: "Lauryn Hill", albums: 1, debut: 1998, gender: "Female", alive: true, type: "Solo"},
  {name: "Missy Elliot", albums: 6, debut: 1997, gender: "Female", alive: true, type: "Solo"},
  {name: "The Fugees", albums: 2, debut: 1994, gender: "Both", alive: true, type: "Group"},
  {name: "Outkast", albums: 6, debut: 1994, gender: "Male", alive: true, type: "Group"},
  {name: "Wu-Tang Clan", albums: 7, debut: 1993, gender: "Male", alive: true, type: "Group"},
  {name: "A Tribe Called Quest", albums: 6, debut: 1990, gender: "Male", alive: true, type: "Group"},
  {name: "Run-DMC", albums: 7, debut: 1984, gender: "Male", alive: true, type: "Group"},
  {name: "Ice Cube", albums: 10, debut: 1990, gender: "Male", alive: true, type: "Solo" },
  {name: "Dr. Dre", albums: 3, debut: 1992, gender: "Male", alive: true, type: "Solo" },
  {name: "LL Cool J", albums: 14, debut: 1985, gender: "Male", alive: true, type: "Solo" },
  {name: "50 Cent", albums: 5, debut: 2003, gender: "Male", alive: true, type: "Solo" },
  {name: "Ludacris", albums: 9, debut: 2000, gender: "Male", alive: true, type: "Solo" },
  {name: "T.I.", albums: 11, debut: 2001, gender: "Male", alive: true, type: "Solo" },
  {name: "Rick Ross", albums: 11, debut: 2006, gender: "Male", alive: true, type: "Solo" },
  {name: "DMX", albums: 8, debut: 1998, gender: "Male", alive: false, type: "Solo" },
  {name: "Busta Rhymes", albums: 11, debut: 1996, gender: "Male", alive: true, type: "Solo" },
  {name: "Common", albums: 14, debut: 1992, gender: "Male", alive: true, type: "Solo" },
  {name: "Method Man", albums: 5, debut: 1994, gender: "Male", alive: true, type: "Solo" },
  {name: "Redman", albums: 8, debut: 1992, gender: "Male", alive: true, type: "Solo" },
  {name: "J. Cole", albums: 6, debut: 2011, gender: "Male", alive: true, type: "Solo" },
  {name: "Tyler, The Creator", albums: 8, debut: 2011, gender: "Male", alive: true, type: "Solo" },
  {name: "Travis Scott", albums: 4, debut: 2015, gender: "Male", alive: true, type: "Solo" },
  {name: "Future", albums: 9, debut: 2012, gender: "Male", alive: true, type: "Solo" },
  {name: "A$AP Rocky", albums: 4, debut: 2013, gender: "Male", alive: true, type: "Solo" },
  {name: "Wiz Khalifa", albums: 7, debut: 2006, gender: "Male", alive: true, type: "Solo" },
  {name: "Childish Gambino", albums: 5, debut: 2011, gender: "Male", alive: true, type: "Solo" },
  {name: "Chance the Rapper", albums: 2, debut: 2019, gender: "Male", alive: true, type: "Solo" },
  {name: "Mac Miller", albums: 6, debut: 2011, gender: "Male", alive: false, type: "Solo" },
  {name: "Juice WRLD", albums: 5, debut: 2018, gender: "Male", alive: false, type: "Solo" },
  {name: "XXXTentacion", albums: 4, debut: 2017, gender: "Male", alive: false, type: "Solo" },
  {name: "Pop Smoke", albums: 2, debut: 2020, gender: "Male", alive: false, type: "Solo" },
  {name: "Lil Uzi Vert", albums: 3, debut: 2017, gender: "Male", alive: true, type: "Solo" },
  {name: "Playboi Carti", albums: 3, debut: 2018, gender: "Male", alive: true, type: "Solo" },
  {name: "DaBaby", albums: 4, debut: 2019, gender: "Male", alive: true, type: "Solo" },
  {name: "Pusha T", albums: 4, debut: 2013, gender: "Male", alive: true, type: "Solo" },
  {name: "Doja Cat", albums: 5, debut: 2018, gender: "Female", alive: true, type: "Solo" },
  {name: "Lizzo", albums: 4, debut: 2013, gender: "Female", alive: true, type: "Solo" },
  {name: "Queen Latifah", albums: 7, debut: 1989, gender: "Female", alive: true, type: "Solo" },
  {name: "MC Lyte", albums: 8, debut: 1988, gender: "Female", alive: true, type: "Solo" },
  {name: "Beastie Boys", albums: 8, debut: 1986, gender: "Male", alive: false, type: "Group" },
  {name: "Public Enemy", albums: 15, debut: 1987, gender: "Male", alive: true, type: "Group" },
  {name: "N.W.A", albums: 2, debut: 1988, gender: "Male", alive: true, type: "Group" },
  {name: "Salt-N-Pepa", albums: 5, debut: 1986, gender: "Female", alive: true, type: "Group" },
  {name: "Bone Thugs-N-Harmony", albums: 10, debut: 1994, gender: "Male", alive: true, type: "Group" },
  {name: "Cypress Hill", albums: 10, debut: 1991, gender: "Male", alive: true, type: "Group" },
  {name: "De La Soul", albums: 9, debut: 1989, gender: "Male", alive: false, type: "Group" },
  {name: "Mobb Deep", albums: 9, debut: 1993, gender: "Male", alive: false, type: "Group" },
]

const albums = [
{title: "Illmatic", artist: "Nas", year: 1994, wiki: "Illmatic" },
{title: "Ready to Die", artist: "The Notorious B.I.G.", year: 1994, wiki: "Ready to Die" },
{title: "The Chronic", artist: "Dr. Dre", year: 1992, wiki: "The Chronic" },
{title: "Doggystyle", artist: "Snoop Dogg", year: 1993, wiki: "Doggystyle" },
{title: "Enter the Wu-Tang (36 Chambers)", artist: "Wu-Tang Clan", year: 1993, wiki: "Enter the Wu-Tang (36 Chambers)" },
{title: "Reasonable Doubt", artist: "Jay-Z", year: 1996, wiki: "Reasonable Doubt (album)" },
{title: "The Blueprint", artist: "Jay-Z", year: 2001, wiki: "The Blueprint" },
{title: "All Eyez on Me", artist: "Tupac", year: 1996, wiki: "All Eyez on Me" },
{title: "The Marshall Mathers LP", artist: "Eminem", year: 2000, wiki: "The Marshall Mathers LP" },
{title: "Get Rich or Die Tryin'", artist: "50 Cent", year: 2003, wiki: "Get Rich or Die Tryin'" },
{title: "My Beautiful Dark Twisted Fantasy", artist: "Kanye West", year: 2010, wiki: "My Beautiful Dark Twisted Fantasy" },
{title: "good kid, m.A.A.d city", artist: "Kendrick Lamar", year: 2012, wiki: "Good Kid, M.A.A.D City" },
{title: "To Pimp a Butterfly", artist: "Kendrick Lamar", year: 2015, wiki: "To Pimp a Butterfly" },
{title: "DAMN.", artist: "Kendrick Lamar", year: 2017, wiki: "Damn (album)" },
{title: "The Low End Theory", artist: "A Tribe Called Quest", year: 1991, wiki: "The Low End Theory" },
{title: "Straight Outta Compton", artist: "N.W.A", year: 1988, wiki: "Straight Outta Compton" },
{title: "Paid in Full", artist: "Eric B. & Rakim", year: 1987, wiki: "Paid in Full (album)" },
{title: "Licensed to Ill", artist: "Beastie Boys", year: 1986, wiki: "Licensed to Ill" },
{title: "Aquemini", artist: "Outkast", year: 1998, wiki: "Aquemini" },
{title: "The Miseducation of Lauryn Hill", artist: "Lauryn Hill", year: 1998, wiki: "The Miseducation of Lauryn Hill" },
{itle: "Supa Dupa Fly", artist: "Missy Elliott", year: 1997, wiki: "Supa Dupa Fly" },
{title: "Pink Friday", artist: "Nicki Minaj", year: 2010, wiki: "Pink Friday" },
{title: "Astroworld", artist: "Travis Scott", year: 2018, wiki: "Astroworld (album)" },
{title: "IGOR", artist: "Tyler, The Creator", year: 2019, wiki: "Igor (album)" },
]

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
    "Dr. Dre" : "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/Dr._Dre_in_2026_%28cropped%29_2.jpg/250px-Dr._Dre_in_2026_%28cropped%29_2.jpg"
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
  return `${now.getUTCFullYear()}-${now.getUTCMonth() + 1}-${now.getUTCDate()})`
}

function getDailyAlbum() {
  const now = new Date()
  const days = Math.floor(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) / 86400000)
  const index = ((days * 2654435761) >>> 0) % albumPool.length
  return albumPool[index]
}

function AlbumCoverGame() {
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

  function makeGuess(album) {
    if (over) return
    setGuesses([...guesses, album.title])
    setSearch('')
  }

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
          <p>Come back tomorrow for a new cover</p>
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

export default function App() {
  const [mode, setMode] = useState('rapper')
  const [target, setTarget] = useState(() => getDailyRapper())
  const [search, setSearch] = useState('')
  const [guesses, setGuesses] = useState(() => loadDailyGuesses())
  const won = guesses.some(g => g.name === target.name)
  const [isPractice, setIsPractice] = useState(false)
  const [leaderboard, setLeaderBoard] = useState([])
  const [user, setUser] = useState(null)
  const [email, setEmail] = useState('')
  const [authMessage, setAuthMessage] = useState('')
  const [profile, setProfile] = useState(null)
  const [usernameInput, setUsernameInput] = useState('')
  const [profileMessage, setProfileMessage] = useState('')
  const [scoreMessage, setScoreMessage] = useState('')
  const [shareMessage, setShareMessage] = useState('')
  const [showStats, setShowStats] = useState(false)
  const [showResult, setShowResult] = useState(false)
  const [showAuth, setShowAuth] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const [statsRows, setStatsRows] = useState([])
  const [statsLoading, setStatsLoading] = useState(false)

  function pointsFor(guessCount) {
    return [50, 40, 30, 20, 10, 5][guessCount - 1] ?? 0
  }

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
      fecthLeaderboard()
    }
  }

  async function openStats() {
    setShowStats(true)
    if (!user) return

    setStatsLoading(true)

    const { data, error } = await supabase
      .from('scores')
      .select('points, guesses, played_on')
      .eq('user_id', user.id)
      .eq('mode', 'rapper')
      .order('played_on', { ascending: true})

    if (!error) setStatsRows(data || [])
    setStatsLoading(false)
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
    const points = pointsFor(guesses.length)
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

  async function fecthLeaderboard() {
    const {data, error} = await supabase
      .from('leaderboard')
      .select('*')
      .order('total_points', {ascending: false})
      .order('days_played', {ascending: true})
      .limit(10)
    if (error) {
      console.error(error)
    } else {
      setLeaderBoard(data)
    }
  }

  useEffect(() => {
    fecthLeaderboard()
  }, [])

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
  }

  function newGame() {
    setTarget(rappers[Math.floor(Math.random() * rappers.length)])
    setGuesses([])
    setSearch('')
    setIsPractice(true)
  }

  function backToDaily() {
    setTarget(getDailyRapper())
    setGuesses(loadDailyGuesses())
    setIsPractice(false)
  }

  useEffect(() => {
    supabase.auth.getSession().then(({data}) => {
      setUser(data.session?.use ?? null)
    })

    const { data : { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => setUser(session?.user ?? null)
    )
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if(!user) {
      setProfile(null)
      return
    }
    supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()
    .then(({ data }) => setProfile(data))
  }, [user])

  async function saveProfile(e) {
    e.preventDefault()
    const {data, error} = await supabase
      .from('profiles')
      .insert( {id: user.id, username: usernameInput.trim() })
      .select()
      .single()

    if (error) {
      setProfileMessage(
        error.code === '23505' ? 'That name is taken.' : 'Could not save. Try again.'
      )
      return
    }
    setProfile(data)
    setShowAuth(false)
    setProfileMessage('')
  }

  async function sendMagicLink(e) {
    e.preventDefault()
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: window.location.origin },
    })
    setAuthMessage(
      error ? 'Could not send the link. Try again' : 'Check your email for the login link.'
    )
  }

  async function signOut() {
    await supabase.auth.signOut()
    setShowAuth(false)
  }
  
  useEffect(() => {
    if (!user || !profile) return
    const pending = localStorage.getItem('pendingScore')
    if (!pending) return
    const { points, guesses: g, playedOn } =JSON.parse(pending)
    localStorage.removeItem('pendingScore')
    submitScore(points, g, playedOn)
  }, [user, profile])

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

  const gamesCompleted = statsRows.length

  const averageGuesses = gamesCompleted
    ? (
        statsRows.reduce((sum, row) => sum + row.guesses, 0) /
        gamesCompleted 
      ).toFixed(1)
    : '-'

  const bestGame = gamesCompleted
      ? Math.min(...statsRows.map((row) => row.guesses))
      : '-'

  const totalPoints = statsRows.reduce((sum, row) => sum + row.points, 0)

  const distribution = [1, 2, 3, 4, 5, 6].map((n) => ({
    label: n === 6 ? '6+': String(n),
    count: statsRows.filter((row) =>
      n === 6 ? row.guesses >= 6 : row.guesses === n
    ).length,
  }))

  function dateKey(date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  const playedDates = new Set(statsRows.map((row) => row.played_on))

  let currentStreak = 0
  const cursor = new Date()

  if (!playedDates.has(dateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1)
  }

  while (playedDates.has(dateKey(cursor))) {
    currentStreak++
    cursor.setDate(cursor.getDate() -1)
  }

  let bestStreak = 0
  let runningStreak = 0
  let previousDate = null

  for (const row of statsRows) {
    const date = new Date(`${row.played_on}T00:00:00`)

    if (
      previousDate &&
      (date - previousDate) / 86400000 === 1
    ) {
      runningStreak++
    } else {
      runningStreak = 1
    }

    bestStreak = Math.max(bestStreak, runningStreak)
    previousDate = date
  }

  return(
    <div className='container'>
      <header className='site-header'>
        <div className='header-top'>
          <div className='brand'>
            RAP BATTLE
          </div>

        <nav className='mode-tabs'>
          <a 
            href='/rapper' 
            className={mode === 'rapper' ? 'mode-tab active' : 'mode-tab'}
            aria-current={mode === 'rapper' ? 'page' : undefined}
            onClick={(e) => {e.preventDefault(); setMode('rapper') }}>
            Rapper
          </a>

          <a 
            href='/album-cover' 
            className={mode === 'album' ? 'mode-tab active' : 'mode-tab'}
            aria-current={mode === 'album' ? 'page' : undefined}
            onClick={(e) => {e.preventDefault(); setMode('album') }}>
            Album Cover
          </a>

          <a href='/lyric' 
            className='mode-tab disabled' 
            aria-disabled="true" 
            onClick={(e) => e.preventDefault()}>
            Lyric
          </a>
        </nav>

          <div className='header-actions'>
            <button className='stats-button' onClick={openStats}> {"\u{1F4CA}"} Stats</button>
            <button className='auth-button' onClick={() => setShowAuth(true)}> 
              {profile ? profile.username : user ? 'Choose name' : 'Log in'}
            </button>
          </div>
        </div>       
      </header>

      {mode === 'rapper' && (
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
        
          <div className='leaderboard'>
            <h2>Leaderboard</h2>
            {
              leaderboard.length === 0 ? (
                <p>No scores yet. Be the first</p>
              ) : (
                leaderboard.map((entry, index) => (
                  <div className='leaderboard-row' key={entry.name.toLowerCase()}>
                    <span className="leaderboard-rank">{index + 1}</span>
                    <span className="leaderboard-name">{entry.name}</span>
                    <span className="leaderboard-days">{entry.days_played} {entry.days_played === 1 ? 'day' : 'days'}</span>
                    <span className="leaderboard-score">{entry.total_points} pts</span>
                  </div>
                ))
              )}
          </div>
        </>
      )}

      {mode === 'album' && (
        <section className="album-game">
          <h2>Guess the Album Cover</h2>
          <AlbumCoverGame />
        </section>
      )}

      {showStats && (
        <div className='modal-overlay' onClick={() => setShowStats(false)}>
          <div className='modal-panel' onClick={(e) => e.stopPropagation()}>
            <button className='modal-close' onClick={() => setShowStats(false)}>
              {'\u2715'}
            </button>

            <h2>Your Stats</h2>

            {!user ? (
              <>
                <p>Log in to track your streaks, points and guess history</p>
                <button
                  onClick={() => {
                    setShowStats(false)
                    setShowAuth(true)
                  }}
                >
                  Log in
                </button>
              </>
            ) : statsLoading ? (
              <p>Loading your stats...</p>
            ) : gamesCompleted === 0 ? (
              <p>No completed games yet. Win today's rapper to start your stats.</p>
            ) : (
              <>
                <div className='stat-grid'>
                  <div className='stat-card'>
                    <strong>{gamesCompleted}</strong>
                    <span>Completed</span>
                  </div>
                  <div className='stat-card'>
                    <strong>{currentStreak}</strong>
                    <span>Current streak</span>
                  </div>
                  <div className='stat-card'>
                    <strong>{bestStreak}</strong>
                    <span>Best streak</span>
                  </div>
                  <div className='stat-card'>
                    <strong>{averageGuesses}</strong>
                    <span>Avg guesses</span>
                  </div>
                  <div className='stat-card'>
                    <strong>{bestGame}</strong>
                    <span>Best game</span>
                  </div>
                  <div className='stat-card'>
                    <strong>{totalPoints}</strong>
                    <span>Total points</span>
                  </div>
                </div>

                <h3>Guess distribution</h3>

                <div className='distribution'>
                  {distribution.map((item) => (
                    <div className='distribution-row' key={item.label}>
                      <span>{item.label}</span>
                      <div className='distribution-track'>
                        <div
                          className='distribution-bar'
                          style={{
                            width: `${(item.count / gamesCompleted) * 100}%`,
                          }}
                        />
                      </div>
                      <span>{item.count}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {showAuth && (
        <div className='modal-overlay' onClick={() => setShowAuth(false)}>
          <div
            className='modal-panel auth-modal'
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className='modal-close'
              onClick={() => setShowAuth(false)}
            >
              {'\u2715'}
            </button>

            <h2>{user ? 'Your account' : 'Log in'}</h2>

            {user ? (
              <div className="auth-bar">
                {profile ? (
                  <span>Playing as {profile.username}</span>
                ) : (
                  <form className="auth-form" onSubmit={saveProfile}>
                    <input
                      value={usernameInput}
                      onChange={(e) => setUsernameInput(e.target.value)}
                      placeholder="Choose a display name"
                      maxLength={20}
                      required
                    />
                    <button type="submit">Save name</button>
                    {profileMessage && <p>{profileMessage}</p>}
                  </form>
                )}
                <button onClick={signOut}>Log out</button>
              </div>
              ) : (
                <form className="auth-form" onSubmit={sendMagicLink}>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email for login link"
                    required
                  />
                  <button type="submit">Log in</button>
                  {authMessage && <p>{authMessage}</p>}
                </form>
              )}

          </div>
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

            <p>{isPractice ? 'Practice Mode' : 'Daily Rapper'}</p>

          </div>
        </div>
      )}
    </div>
  )
}


