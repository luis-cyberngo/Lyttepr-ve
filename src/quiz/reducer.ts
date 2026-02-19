import type { QuizState, QuizAction, Answer } from './types'

export const initialState: QuizState = {
  screen: 'start',
  level: 'A2',
  questions: [],
  currentIndex: 0,
  selectedOption: null,
  answers: [],
  ttsPhase: null,
  seed: Date.now(),
  noNorwegianVoice: false,
}

export function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case 'SET_LEVEL':
      return { ...state, level: action.level }

    case 'START_QUIZ':
      return {
        ...state,
        screen: 'quiz',
        questions: action.questions,
        seed: action.seed,
        currentIndex: 0,
        selectedOption: null,
        answers: [],
        ttsPhase: null,
      }

    case 'SET_TTS_PHASE':
      return { ...state, ttsPhase: action.phase as QuizState['ttsPhase'] }

    case 'SELECT_OPTION':
      return { ...state, selectedOption: action.index }

    case 'NEXT_QUESTION': {
      const answer: Answer = {
        questionId: state.questions[state.currentIndex].id,
        selectedIndex: state.selectedOption,
      }
      const answers = [...state.answers, answer]
      const nextIndex = state.currentIndex + 1
      if (nextIndex >= state.questions.length) {
        return { ...state, answers, screen: 'results', ttsPhase: null }
      }
      return {
        ...state,
        answers,
        currentIndex: nextIndex,
        selectedOption: null,
        ttsPhase: null,
      }
    }

    case 'TIMEOUT': {
      const answer: Answer = {
        questionId: state.questions[state.currentIndex].id,
        selectedIndex: state.selectedOption, // save whatever the user selected
      }
      const answers = [...state.answers, answer]
      const nextIndex = state.currentIndex + 1
      if (nextIndex >= state.questions.length) {
        return { ...state, answers, screen: 'results', ttsPhase: null }
      }
      return {
        ...state,
        answers,
        currentIndex: nextIndex,
        selectedOption: null,
        ttsPhase: null,
      }
    }

    case 'SET_NO_NORWEGIAN_VOICE':
      return { ...state, noNorwegianVoice: action.value }

    case 'RESTART':
      return {
        ...state,
        screen: 'quiz',
        questions: action.questions,
        seed: action.seed,
        currentIndex: 0,
        selectedOption: null,
        answers: [],
        ttsPhase: null,
      }

    case 'CHANGE_LEVEL':
      return {
        ...initialState,
        noNorwegianVoice: state.noNorwegianVoice,
        screen: 'start',
        level: state.level,
      }

    default:
      return state
  }
}
