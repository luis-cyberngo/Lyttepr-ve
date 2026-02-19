import type { QuizState, QuizAction } from '../quiz/types'
import styles from './ResultScreen.module.css'

interface Props {
  state: QuizState
  dispatch: React.Dispatch<QuizAction>
  onChangeLevel: () => void
}

type AnswerStatus = 'riktig' | 'feil' | 'ikke svart'

export function ResultScreen({ state, onChangeLevel }: Props) {
  const { questions, answers } = state

  const results = questions.map((q, i) => {
    const answer = answers[i]
    const selected = answer?.selectedIndex ?? null
    let status: AnswerStatus
    if (selected === null) status = 'ikke svart'
    else if (selected === q.correctIndex) status = 'riktig'
    else status = 'feil'
    return { q, selected, status }
  })

  const correct = results.filter((r) => r.status === 'riktig').length
  const total = questions.length
  const pct = Math.round((correct / total) * 100)

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.flagStripe} aria-hidden="true" />

        <div className={styles.scoreSection} aria-label={`Resultat: ${correct} av ${total} riktige`}>
          <div className={styles.scoreRing} aria-hidden="true">
            <span className={styles.scoreNumber}>{pct}%</span>
          </div>
          <h2 className={styles.scoreText}>
            Du fikk <strong>{correct}</strong> av <strong>{total}</strong> riktig ({pct}%)
          </h2>
          <p className={styles.levelTag}>{state.level} – Norskprøven lytteprøve</p>
        </div>

        <h3 className={styles.reviewTitle}>Gjennomgang</h3>

        <ol className={styles.reviewList} aria-label="Spørsmålsgjennomgang">
          {results.map(({ q, selected, status }, idx) => (
            <li
              key={q.id}
              className={`${styles.reviewItem} ${styles[`status_${status.replace(' ', '_')}`]}`}
              aria-label={`Spørsmål ${idx + 1}: ${status}`}
            >
              <div className={styles.reviewHeader}>
                <span className={styles.reviewNum}>{idx + 1}</span>
                <span
                  className={`${styles.statusBadge} ${styles[`badge_${status.replace(' ', '_')}`]}`}
                  aria-label={status}
                >
                  {status === 'riktig' ? '✓ Riktig' : status === 'feil' ? '✗ Feil' : '— Ikke svart'}
                </span>
              </div>
              <p className={styles.reviewSporsmal}>{q.spørsmål}</p>
              <div className={styles.reviewAnswers}>
                {selected !== null && selected !== q.correctIndex && (
                  <p className={styles.wrongAnswer}>
                    <span className={styles.answerLabel}>Ditt svar:</span>{' '}
                    {q.options[selected]}
                  </p>
                )}
                <p className={styles.correctAnswer}>
                  <span className={styles.answerLabel}>Riktig svar:</span>{' '}
                  {q.options[q.correctIndex]}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className={styles.actions}>
          <button
            className={styles.changeLevelBtn}
            onClick={onChangeLevel}
            aria-label="Tilbake til startsiden"
          >
            Tilbake til start
          </button>
        </div>
      </div>
    </div>
  )
}
