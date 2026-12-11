import { useEffect, useState, type ChangeEvent } from 'react'

type Language = 'en' | 'fr' | 'de'
type GoogleTranslateElement = new (
  options: { pageLanguage: string; includedLanguages: string; autoDisplay: boolean },
  elementId: string,
) => unknown

declare global {
  interface Window {
    google?: {
      translate?: {
        TranslateElement?: GoogleTranslateElement
      }
    }
    googleTranslateElementInit?: () => void
  }
}

function storedLanguage(): Language {
  const savedLanguage = window.localStorage.getItem('frenzy-language')
  return savedLanguage === 'fr' || savedLanguage === 'de' ? savedLanguage : 'en'
}

export default function LanguageSelector() {
  const [language, setLanguage] = useState<Language>(storedLanguage)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  useEffect(() => {
    let active = true
    let observer: MutationObserver | undefined
    let readyTimeout: number | undefined
    const widget = document.getElementById('google_translate_element')

    function initializeTranslator() {
      const TranslateElement = window.google?.translate?.TranslateElement
      if (!active || !TranslateElement || !widget) return

      if (!widget.querySelector('.goog-te-combo')) {
        new TranslateElement(
          { pageLanguage: 'en', includedLanguages: 'en,fr,de', autoDisplay: false },
          widget.id,
        )
      }

      const markReady = () => {
        if (!widget.querySelector('.goog-te-combo')) return
        observer?.disconnect()
        if (readyTimeout !== undefined) window.clearTimeout(readyTimeout)
        setReady(true)
      }

      observer = new MutationObserver(markReady)
      observer.observe(widget, { childList: true, subtree: true })
      markReady()
      readyTimeout = window.setTimeout(() => {
        if (active && !widget.querySelector('.goog-te-combo')) {
          setError('Translations could not be loaded. Please try again later.')
        }
      }, 15000)
    }

    window.googleTranslateElementInit = initializeTranslator

    if (window.google?.translate?.TranslateElement) {
      initializeTranslator()
    } else {
      let script = document.getElementById('google-translate-script') as HTMLScriptElement | null
      if (!script) {
        script = document.createElement('script')
        script.id = 'google-translate-script'
        script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'
        script.async = true
      }
      script.onerror = () => {
        if (active) setError('Translations could not be loaded. Please try again later.')
      }
      if (!script.isConnected) document.head.appendChild(script)
    }

    return () => {
      active = false
      observer?.disconnect()
      if (readyTimeout !== undefined) window.clearTimeout(readyTimeout)
    }
  }, [])

  useEffect(() => {
    if (!ready) return
    const translateSelect = document.querySelector<HTMLSelectElement>(
      '#google_translate_element .goog-te-combo',
    )
    if (!translateSelect) {
      setError('The selected language is unavailable. Please try another.')
      return
    }

    translateSelect.value = language === 'en' ? '' : language
    translateSelect.dispatchEvent(new Event('change', { bubbles: true }))
  }, [language, ready])

  function changeLanguage(event: ChangeEvent<HTMLSelectElement>) {
    const selectedLanguage = event.currentTarget.value
    if (selectedLanguage !== 'en' && selectedLanguage !== 'fr' && selectedLanguage !== 'de') return
    window.localStorage.setItem('frenzy-language', selectedLanguage)
    setError('')
    if (selectedLanguage === 'en') {
      const expiredCookie = 'expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/'
      document.cookie = `googtrans=; ${expiredCookie}`
      document.cookie = `googtrans=; ${expiredCookie}; domain=${window.location.hostname}`
      window.location.reload()
      return
    }
    setLanguage(selectedLanguage)
  }

  return (
    <div className="language-selector">
      <select
        className="language-select"
        aria-label="Choose language"
        aria-describedby={error ? 'language-translation-error' : undefined}
        value={language}
        onChange={changeLanguage}
        disabled={!ready}
      >
        <option value="en">English</option>
        <option value="fr">Français</option>
        <option value="de">Deutsch</option>
      </select>
      {error && <span className="language-error" id="language-translation-error" role="status">{error}</span>}
      <div id="google_translate_element" className="google-translate-widget" aria-hidden="true" />
    </div>
  )
}
