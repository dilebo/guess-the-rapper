import { useEffect, useState } from 'react'
import './App.css'
import { supabase } from './supabaseClient'
import AlbumCoverGame from './games/album/AlbumCoverGame'
import RapperGame from "./games/rapper/RapperGame"
import {loadStats as loadAlbumStats } from './games/album/albumStats'


export default function App () {
  const [mode, setMode] = useState(() => window.location.pathname === '/album-cover' ? 'album' : 'rapper')
  const [leaderboard, setLeaderBoard] = useState([])
  const [user, setUser] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authMode, setAuthMode] = useState('login') // 'login' | 'signup'
  const [authMessage, setAuthMessage] = useState('')
  const [profile, setProfile] = useState(null)
  const [usernameInput, setUsernameInput] = useState('')
  const [profileMessage, setProfileMessage] = useState('')
  const [showStats, setShowStats] = useState(false)
  const [showAuth, setShowAuth] = useState(false)
  const [statsRows, setStatsRows] = useState([])
  const [statsLoading, setStatsLoading] = useState(false)
  const [albumStats, setAlbumStats] = useState(null)

  function switchMode(nextMode) {
    setMode(nextMode)
    window.history.pushState(
      null,
      '',
      nextMode === 'album' ? '/album-cover' : '/rapper'
    )
  }

  useEffect(() => {
    function onPopState() {
      setMode(
        window.location.pathname === '/album-cover' ? 'album' : 'rapper'
      )
    }

    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  async function openStats() {
    setShowStats(true)
    if (mode === 'album') {
      setAlbumStats(loadAlbumStats())
      return
    }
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

  async function fecthLeaderboard() {
    const {data, error} = await supabase
      .from('leaderboard')
      .select('*')
      .eq('mode', mode === 'album' ? 'cover' : 'rapper')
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
  }, [mode])

  useEffect(() => {
    supabase.auth.getSession().then(({data}) => {
      setUser(data.session?.user ?? null)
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

  async function signInWithGoogle() {
    const {error} = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    })
    if (error) setAuthMessage('Could not start Google sign-in. Try again.')
  }

  async function handleEmailAuth(e) {
    e.preventDefault()
    setAuthMessage('')

    const { error } = authMode === 'signup'
      ? await supabase.auth.signUp({ email: email.trim(), password })
      : await supabase.auth.signInWithPassword({ email: email.trim(), password })

    if (error) {
      setAuthMessage(
        error.message === 'Invalid login credentials'
          ? 'Wrong email or password'
          : error.message
      )
      return
    }

    setPassword('')
    setShowAuth(false)
  }

  async function signOut() {
    await supabase.auth.signOut()
    setShowAuth(false)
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
      value: n,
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

    const todaysRow = statsRows.find(
      (row) => row.played_on === dateKey(new Date())
    )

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

    return (
      <div className="container">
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
                onClick={(e) => {e.preventDefault(); switchMode('rapper') }}>
                Rapper
              </a>

              <a 
                href='/album-cover' 
                className={mode === 'album' ? 'mode-tab active' : 'mode-tab'}
                aria-current={mode === 'album' ? 'page' : undefined}
                onClick={(e) => {e.preventDefault(); switchMode('album') }}>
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
            <RapperGame
              user={user}
              profile={profile}
              onNeedAuth={() => setShowAuth(true)}
              onScoreSaved={fecthLeaderboard}
            />
          </>
        )}

        {mode === 'album' && (
          <section className="album-game">
            <h2>Guess the Album Cover</h2>
            <AlbumCoverGame 
              user={user}
              profile={profile}
              onScoreSaved={fecthLeaderboard}
            />
          </section>
        )}

        <div className='leaderboard'>
              <h2>{mode === 'album' ? 'Album Cover Leaderboard' : 'Rapper Leaderboard'} </h2>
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

        {showStats && (
          <div className='modal-overlay' onClick={() => setShowStats(false)}>
            <div className='modal-panel' onClick={(e) => e.stopPropagation()}>
              <button className='modal-close' onClick={() => setShowStats(false)}>
                {'\u2715'}
              </button>

              <h2>{mode === 'album' ? 'Album Cover Stats' : 'Rapper Stats'}</h2>

              {!user && (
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
              )}

              {mode === 'album' && user && albumStats && (
                <>
                  <div className='stat-grid album-stat-grid'>
                    <div className='stat-card'>
                      <strong>{albumStats.played}</strong>
                      <span>Played</span>
                    </div>
                    <div className='stat-card'>
                      <strong>{albumStats.played ? Math.round((albumStats.wins / albumStats.played) * 100) : 0}%</strong>
                      <span>Win %</span>
                    </div>
                    <div className='stat-card'>
                      <strong>{albumStats.currentStreak}</strong>
                      <span>Current streak</span>
                    </div>
                    <div className='stat-card'>
                      <strong>{albumStats.maxStreak}</strong>
                      <span>Best streak</span>
                    </div>
                  </div>

                  <h3>Guess distribution</h3>
                  <div className='album-distribution'>
                    {(albumStats.distribution ?? [0, 0, 0, 0, 0]).map((count, i) => {
                      const totalWins = (albumStats.distribution ?? []).reduce((sum, n) => sum + n, 0)
                      const percentage = totalWins ? Math.round((count / totalWins) * 100) : 0
                      const isTodayRow = 
                        albumStats.lastCompleted === new Date().toDateString() &&
                        albumStats.lastGuessCount === i + 1
                      return(
                        <div className='album-distribution-row' key={i}>
                          <span>{i + 1}</span>
                          <div className='album-distribution-track'>
                            <div 
                              className={
                                albumStats.lastCompleted === new Date().toDateString() &&
                                albumStats.lastGuessCount === i + 1
                                  ? 'album-distribution-bar current'
                                  : 'album-distribution-bar'
                              }
                              style={{width: `${percentage}%`}}
                            >
                            </div>
                          </div>
                          <span>{percentage}% (<span className={isTodayRow ? 'today-count' : undefined}>{count}</span>)</span>
                        </div>
                      )
                    })}
                  </div>
                </>
              )}

              {mode === 'rapper' && user && (statsLoading ? (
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
                  <div className='stat-grid album-stat-grid'>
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
                            className='distribution-bar current'
                            style={{
                              width: `${(item.count / gamesCompleted) * 100}%`,
                            }}
                          />
                        </div>
                        <span>{gamesCompleted ? Math.round((item.count / gamesCompleted) * 100) : 0}% (<span className={todaysRow && (item.value === 6 ? todaysRow.guesses >= 6 : todaysRow.guesses === item.value) ? 'today-count' : undefined}>{item.count}</span>)</span>
                      </div>
                    ))}
                  </div>
                </>
              ))}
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

              <h2>{user ? 'Your account' : 'Sign in'}</h2>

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
                  <div className='auth-formm'>
                    <form onSubmit={handleEmailAuth}>
                      <label>Email</label>
                      <input type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                      <label>Password</label>
                      <input type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />

                      {authMessage && <p className='auth-error'>{authMessage}</p>}

                      <button type='submit' className='auth-primary'>
                        {authMode === 'signup' ? 'Create Account' : 'Sign In'}
                      </button>
                    </form>

                    <div className='auth-divider'>
                      <span>
                        {authMode === 'signup'
                          ? 'Already have an account?'
                          : "Don't have an account?"
                        }
                      </span>
                    </div>

                    <button
                      type='button'
                      className='auth-secondary'
                      onClick={() => {
                        setAuthMode(authMode === 'signup' ? 'login' : 'signup') 
                        setAuthMessage('')
                      }}
                    >
                      {authMode === 'signup' ? 'Sign In' : 'Sign-up for Free'}
                    </button>

                    <button
                      type='button'
                      className='auth-google'
                      onClick={signInWithGoogle}
                    >
                      Continue with Google
                    </button>
                  </div>
                )}

            </div>
          </div>
        )}
      </div>
    )
  }