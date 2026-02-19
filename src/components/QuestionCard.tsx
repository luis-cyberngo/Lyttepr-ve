import type { Question } from '../quiz/types'
import styles from './QuestionCard.module.css'

interface Props {
  question: Question
  selectedOption: number | null
  onSelect: (index: number) => void
  disabled: boolean
}

export function QuestionCard({ question, selectedOption, onSelect, disabled }: Props) {
  return (
    <div className={styles.card}>
      <p className={styles.sporsmal}>{question.spørsmål}</p>

      <fieldset className={styles.optionsFieldset} disabled={disabled}>
        <legend className={styles.srOnly}>Velg ett svar</legend>
        <div
          role="radiogroup"
          aria-label="Svaralternativer"
          className={styles.options}
        >
          {question.options.map((option, i) => (
            <label
              key={i}
              className={`${styles.optionLabel} ${selectedOption === i ? styles.optionSelected : ''} ${disabled ? styles.optionDisabled : ''}`}
            >
              <input
                type="radio"
                name={`question-${question.id}`}
                value={String(i)}
                checked={selectedOption === i}
                onChange={() => !disabled && onSelect(i)}
                disabled={disabled}
                className={styles.hiddenRadio}
                aria-label={`Alternativ ${i + 1}: ${option}`}
              />
              <span className={styles.optionBullet} aria-hidden="true">
                {String.fromCharCode(65 + i)}
              </span>
              <span className={styles.optionText}>{option}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  )
}
