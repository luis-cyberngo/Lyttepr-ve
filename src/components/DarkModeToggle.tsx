import styles from './DarkModeToggle.module.css'

interface Props {
  theme: 'light' | 'dark'
  onToggle: () => void
}

export function DarkModeToggle({ theme, onToggle }: Props) {
  return (
    <button
      className={styles.btn}
      onClick={onToggle}
      aria-label={theme === 'dark' ? 'Bytt til lys modus' : 'Bytt til mørk modus'}
      title={theme === 'dark' ? 'Lys modus' : 'Mørk modus'}
    >
      {theme === 'dark' ? '☀️' : '🌙'}
    </button>
  )
}
