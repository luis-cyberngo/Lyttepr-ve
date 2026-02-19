import { useReducer, useCallback, useEffect } from 'react'
import { quizReducer, initialState } from './quiz/reducer'
import { generateQuestions } from './quiz/generator'
import { StartScreen } from './components/StartScreen'
import { QuizScreen } from './components/QuizScreen'
import { ResultScreen } from './components/ResultScreen'
import { DarkModeToggle } from './components/DarkModeToggle'
import { useDarkMode } from './hooks/useDarkMode'

export default function App() {
  const { theme, toggle } = useDarkMode()
  const [state, dispatch] = useReducer(quizReducer, initialState)

  // Apply theme to document on mount too (before first render)
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const handleStart = useCallback(() => {
    const seed = Date.now()
    const questions = generateQuestions(state.level, seed)
    dispatch({ type: 'START_QUIZ', questions, seed })
  }, [state.level])

  const handleChangeLevel = useCallback(() => {
    dispatch({ type: 'CHANGE_LEVEL' })
  }, [])

  return (
    <>
      <DarkModeToggle theme={theme} onToggle={toggle} />

      {state.screen === 'start' && (
        <StartScreen
          level={state.level}
          onLevelChange={(l) => dispatch({ type: 'SET_LEVEL', level: l })}
          onStart={handleStart}
        />
      )}

      {state.screen === 'quiz' && (
        <QuizScreen
          key={`${state.seed}-${state.currentIndex}`}
          state={state}
          dispatch={dispatch}
        />
      )}

      {state.screen === 'results' && (
        <ResultScreen
          state={state}
          dispatch={dispatch}
          onChangeLevel={handleChangeLevel}
        />
      )}
    </>
  )
}
