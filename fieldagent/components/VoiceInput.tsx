'use client'

import { useState, useRef, useCallback } from 'react'

interface VoiceInputProps {
  onTranscript: (text: string) => void
  placeholder?: string
  className?: string
}

export function VoiceInput({ onTranscript, placeholder = 'Click mic or type...', className = '' }: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false)
  const [text, setText] = useState('')
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null)

  const startListening = useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any
    if (!w.webkitSpeechRecognition && !w.SpeechRecognition) {
      alert('Voice input is not supported in this browser. Please use Chrome.')
      return
    }

    const SpeechRecognitionAPI = w.SpeechRecognition || w.webkitSpeechRecognition
    const recognition = new SpeechRecognitionAPI()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      let transcript = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript
      }
      setText(transcript)
    }

    recognition.onend = () => {
      setIsListening(false)
      if (text) onTranscript(text)
    }

    recognitionRef.current = recognition
    recognition.start()
    setIsListening(true)
  }, [text, onTranscript])

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
    setIsListening(false)
    if (text) onTranscript(text)
  }, [text, onTranscript])

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value)
    onTranscript(e.target.value)
  }

  return (
    <div className={`relative ${className}`}>
      <textarea
        value={text}
        onChange={handleTextChange}
        placeholder={placeholder}
        rows={4}
        className="w-full rounded-lg border border-gray-300 p-3 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary,#16a34a)] resize-none"
      />
      <button
        type="button"
        onClick={isListening ? stopListening : startListening}
        className={`absolute bottom-3 right-3 rounded-full p-2 transition-colors ${
          isListening
            ? 'bg-red-500 text-white animate-pulse'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        }`}
        title={isListening ? 'Stop recording' : 'Start voice input'}
      >
        {isListening ? (
          <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
            <rect x="4" y="4" width="12" height="12" rx="2" />
          </svg>
        ) : (
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        )}
      </button>
      {isListening && (
        <p className="mt-1 text-xs text-red-500">Listening... click stop when done</p>
      )}
    </div>
  )
}
