import type { Level } from '../quiz/types'
import styles from './StartScreen.module.css'

interface Props {
  level: Level
  onLevelChange: (l: Level) => void
  onStart: () => void
}

export function StartScreen({ level, onLevelChange, onStart }: Props) {
  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.flagStripe} aria-hidden="true" />

        <h1 className={styles.title}>Lytteprøve</h1>
        <p className={styles.subtitle}>Øv på A2 / B1 – Norskprøven</p>

        <p className={styles.description}>
          Velg nivå og trykk «Start». Du hører hver oppgave to ganger, akkurat
          som i den ekte prøven.
        </p>

        <fieldset className={styles.levelFieldset}>
          <legend className={styles.fieldsetLegend}>Velg nivå</legend>
          <div className={styles.levelGroup} role="radiogroup" aria-label="Nivå">
            {(['A2', 'B1'] as Level[]).map((l) => (
              <label
                key={l}
                className={`${styles.levelLabel} ${level === l ? styles.levelLabelActive : ''}`}
              >
                <input
                  type="radio"
                  name="level"
                  value={l}
                  checked={level === l}
                  onChange={() => onLevelChange(l)}
                  className={styles.hiddenRadio}
                />
                <span className={styles.levelText}>{l}</span>
                <span className={styles.levelDesc}>
                  {l === 'A2'
                    ? 'Grunnleggende – 25 sek/spm'
                    : 'Middels – 30 sek/spm'}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <button
          className={styles.startBtn}
          onClick={onStart}
          aria-label={`Start lytteprøve på nivå ${level}`}
        >
          Start
        </button>
      </div>
    </div>
  )
}
