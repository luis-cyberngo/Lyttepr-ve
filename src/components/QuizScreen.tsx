import { useEffect, useRef, useCallback } from 'react'
import type { QuizState, QuizAction } from '../quiz/types'
import { QuestionCard } from './QuestionCard'
import { useTTS } from '../hooks/useTTS'
import styles from './QuizScreen.module.css'

interface Props {
  state: QuizState
  dispatch: React.Dispatch<QuizAction>
}

const PAUSE_MS = 4000  // pause between 1st and 2nd reading
const INIT_DELAY = 4000 // pause before first reading

export function QuizScreen({ state, dispatch }: Props) {
  const { speak, cancel, hasNorwegianVoice } = useTTS()
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pauseRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const mountedRef = useRef(true)
  const playingRef = useRef(false)

  const currentQuestion = state.questions[state.currentIndex]
  const timeoutMs = state.level === 'A2' ? 25_000 : 30_000

  function clearAllTimers() {
    if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null }
    if (pauseRef.current) { clearTimeout(pauseRef.current); pauseRef.current = null }
  }

  // Check Norwegian voice once voices load
  useEffect(() => {
    const check = () => {
      const isNorwegian = hasNorwegianVoice()
      dispatch({ type: 'SET_NO_NORWEGIAN_VOICE', value: !isNorwegian })
    }
    // Voices may not be loaded yet
    if (speechSynthesis.getVoices().length === 0) {
      speechSynthesis.addEventListener('voiceschanged', check, { once: true })
    } else {
      check()
    }
  }, [hasNorwegianVoice, dispatch])

  const startReading = useCallback(() => {
    if (!mountedRef.current || playingRef.current) return
    playingRef.current = true

    const q = currentQuestion
    dispatch({ type: 'SET_TTS_PHASE', phase: 'playing1' })

    // First reading: spørsmål + lyttetekst
    speak([q.spørsmål, q.lyttetekst], () => {
      if (!mountedRef.current) return

      // Pause between readings
      pauseRef.current = setTimeout(() => {
        if (!mountedRef.current) return
        dispatch({ type: 'SET_TTS_PHASE', phase: 'playing2' })

        // Second reading
        speak([q.spørsmål, q.lyttetekst], () => {
          if (!mountedRef.current) return
          dispatch({ type: 'SET_TTS_PHASE', phase: 'done' })
          playingRef.current = false

          // Start countdown timer after audio finishes
          timerRef.current = setTimeout(() => {
            if (!mountedRef.current) return
            dispatch({ type: 'TIMEOUT' })
          }, timeoutMs)
        })
      }, PAUSE_MS)
    })
  }, [currentQuestion, speak, dispatch, timeoutMs])

  // Trigger audio when question changes
  useEffect(() => {
    mountedRef.current = true
    playingRef.current = false
    clearAllTimers()
    dispatch({ type: 'SET_TTS_PHASE', phase: null })

    // Pause before first reading (also guards StrictMode double-invoke)
    const initDelay = setTimeout(() => {
      startReading()
    }, INIT_DELAY)

    return () => {
      mountedRef.current = false
      clearTimeout(initDelay)
      clearAllTimers()
      cancel()
      playingRef.current = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.currentIndex])

  const isAudioDone = state.ttsPhase === 'done'

  const total = state.questions.length
  const current = state.currentIndex + 1

  // TTS status label
  function getTTSLabel() {
    if (state.ttsPhase === 'playing1') return 'Spiller av… (1/2)'
    if (state.ttsPhase === 'playing2') return 'Spiller av… (2/2)'
    if (state.ttsPhase === 'done') return 'Klar til å svare'
    return 'Gjør klar…'
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.flagStripe} aria-hidden="true" />

        <div className={styles.header}>
          <span className={styles.progress} aria-label={`Spørsmål ${current} av ${total}`}>
            {current} / {total}
          </span>
          <span className={styles.levelBadge}>{state.level}</span>
        </div>

        {/* TTS status indicator */}
        <div
          className={`${styles.ttsStatus} ${isAudioDone ? styles.ttsReady : ''}`}
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          <span className={`${styles.ttsIcon} ${state.ttsPhase && state.ttsPhase !== 'done' ? styles.ttsIconPulsing : ''}`} aria-hidden="true">
            {isAudioDone ? '✓' : '🔊'}
          </span>
          <span className={styles.ttsText}>{getTTSLabel()}</span>
        </div>

        {/* Norwegian voice warning */}
        {state.noNorwegianVoice && (
          <p className={styles.voiceWarning} role="note">
            NB: Norsk TTS-stemme er ikke tilgjengelig i denne nettleseren.
          </p>
        )}

        {/* Progress bar */}
        <div className={styles.progressBar} aria-hidden="true">
          <div
            className={styles.progressFill}
            style={{ width: `${(current / total) * 100}%` }}
          />
        </div>

        <QuestionCard
          question={currentQuestion}
          selectedOption={state.selectedOption}
          onSelect={(i) => dispatch({ type: 'SELECT_OPTION', index: i })}
          disabled={!isAudioDone}
        />
      </div>
    </div>
  )
}
