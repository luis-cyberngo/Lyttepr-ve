import { useRef, useCallback, useEffect } from 'react'

export type TTSReadyCallback = () => void

interface UseTTSReturn {
  speak: (texts: string[], onDone: TTSReadyCallback) => void
  cancel: () => void
  hasNorwegianVoice: () => boolean
}

function getBestVoice(): { voice: SpeechSynthesisVoice | null; isNorwegian: boolean } {
  const voices = window.speechSynthesis.getVoices()
  if (voices.length === 0) return { voice: null, isNorwegian: false }

  const nb = voices.find(
    (v) => v.lang.toLowerCase().startsWith('nb') || v.lang.toLowerCase().startsWith('no')
  )
  if (nb) return { voice: nb, isNorwegian: true }

  const fallback = voices.find((v) => v.default) ?? voices[0] ?? null
  return { voice: fallback, isNorwegian: false }
}

export function useTTS(): UseTTSReturn {
  const cancelledRef = useRef(false)

  const cancel = useCallback(() => {
    cancelledRef.current = true
    window.speechSynthesis.cancel()
  }, [])

  // cleanup on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel()
    }
  }, [])

  const speak = useCallback(
    (texts: string[], onDone: TTSReadyCallback) => {
      cancelledRef.current = false
      window.speechSynthesis.cancel()

      const { voice } = getBestVoice()

      const speakNext = (index: number) => {
        if (cancelledRef.current) return
        if (index >= texts.length) {
          onDone()
          return
        }

        const utterance = new SpeechSynthesisUtterance(texts[index])
        utterance.lang = 'nb-NO'
        if (voice) utterance.voice = voice
        utterance.rate = 0.95
        utterance.pitch = 1.0

        utterance.onend = () => {
          if (!cancelledRef.current) {
            speakNext(index + 1)
          }
        }

        utterance.onerror = (e) => {
          // 'interrupted' fires on cancel() – ignore it
          if (e.error === 'interrupted' || e.error === 'canceled') return
          if (!cancelledRef.current) {
            speakNext(index + 1)
          }
        }

        window.speechSynthesis.speak(utterance)
      }

      speakNext(0)
    },
    []
  )

  const hasNorwegianVoice = useCallback(() => {
    return getBestVoice().isNorwegian
  }, [])

  return { speak, cancel, hasNorwegianVoice }
}
