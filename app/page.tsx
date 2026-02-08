'use client'

import { useState } from 'react'
import styles from './page.module.css'

interface CallLog {
  id: string
  callerName: string
  purpose: string
  urgency: 'urgent' | 'normal'
  phone: string
  timestamp: string
}

export default function Home() {
  const [stage, setStage] = useState<'initial' | 'name' | 'details' | 'confirm' | 'complete'>('initial')
  const [language, setLanguage] = useState<'hindi' | 'english'>('hindi')
  const [callData, setCallData] = useState({
    callerName: '',
    purpose: '',
    urgency: 'normal' as 'urgent' | 'normal',
    phone: ''
  })
  const [callLogs, setCallLogs] = useState<CallLog[]>([])
  const [conversation, setConversation] = useState<Array<{speaker: 'assistant' | 'user', text: string}>>([])

  const addToConversation = (speaker: 'assistant' | 'user', text: string) => {
    setConversation(prev => [...prev, { speaker, text }])
  }

  const handleStart = (lang: 'hindi' | 'english') => {
    setLanguage(lang)
    setStage('name')
    const greeting = lang === 'hindi'
      ? "Hello Sir/Ma'am, Harsh abhi thode kaam me busy hain aur call receive nahi kar pa rahe. Main unki assistant bol rahi hoon. Kya main aapka naam jaan sakti hoon?"
      : "Hello Sir/Ma'am, Harsh is currently busy and cannot take the call. I'm his assistant. May I know your name?"
    addToConversation('assistant', greeting)
  }

  const handleNameSubmit = (name: string) => {
    if (!name.trim()) return
    addToConversation('user', name)
    setCallData(prev => ({ ...prev, callerName: name }))
    setStage('details')
    const response = language === 'hindi'
      ? "Thank you. Kya aap bata sakte hain call kis regarding thi? Main note kar leti hoon taaki Harsh free hote hi aapko callback kar saken."
      : "Thank you. Could you please tell me what this call is regarding? I'll note it down so Harsh can call you back as soon as he's free."
    addToConversation('assistant', response)
  }

  const handleDetailsSubmit = (purpose: string, urgency: 'urgent' | 'normal', phone: string) => {
    if (!purpose.trim() || !phone.trim()) return
    addToConversation('user', `Purpose: ${purpose}, Phone: ${phone}, Urgency: ${urgency}`)
    setCallData(prev => ({ ...prev, purpose, urgency, phone }))
    setStage('confirm')

    const response = urgency === 'urgent'
      ? language === 'hindi'
        ? "Samajh gayi. Main isse urgent mark kar deti hoon aur Harsh ko priority par inform karungi."
        : "Understood. I'll mark this as urgent and inform Harsh on priority."
      : language === 'hindi'
        ? "Bilkul, main note kar leti hoon."
        : "Sure, I've noted it down."

    addToConversation('assistant', response)

    setTimeout(() => {
      const closing = language === 'hindi'
        ? "Thank you for calling. Jaise hi Harsh free honge, wo aapko zaroor callback karenge. Aapka din shubh rahe!"
        : "Thank you for calling. Harsh will callback as soon as he's free. Have a great day!"
      addToConversation('assistant', closing)
      setStage('complete')

      // Save to call logs
      const newLog: CallLog = {
        id: Date.now().toString(),
        callerName: callData.callerName,
        purpose,
        urgency,
        phone,
        timestamp: new Date().toLocaleString('en-IN')
      }
      setCallLogs(prev => [newLog, ...prev])
    }, 1000)
  }

  const handleSpamCall = () => {
    const response = language === 'hindi'
      ? "Thank you for calling. Is samay Harsh available nahi hain. Aap details WhatsApp ya message kar dein. Dhanyavaad."
      : "Thank you for calling. Harsh is not available at the moment. Please send details via WhatsApp or message. Thank you."
    addToConversation('assistant', response)
    setStage('complete')
  }

  const handleReset = () => {
    setStage('initial')
    setCallData({ callerName: '', purpose: '', urgency: 'normal', phone: '' })
    setConversation([])
  }

  return (
    <div className={styles.container}>
      <div className={styles.main}>
        <h1 className={styles.title}>AI Call Assistant for Harsh</h1>

        <div className={styles.callInterface}>
          {stage === 'initial' && (
            <div className={styles.languageSelect}>
              <h2>Incoming Call...</h2>
              <p>Select Language / भाषा चुनें</p>
              <div className={styles.buttonGroup}>
                <button onClick={() => handleStart('hindi')} className={styles.primaryButton}>
                  हिंदी (Hindi)
                </button>
                <button onClick={() => handleStart('english')} className={styles.secondaryButton}>
                  English
                </button>
              </div>
            </div>
          )}

          {stage !== 'initial' && (
            <div className={styles.conversation}>
              {conversation.map((msg, idx) => (
                <div key={idx} className={msg.speaker === 'assistant' ? styles.assistantMsg : styles.userMsg}>
                  <strong>{msg.speaker === 'assistant' ? '🤖 Assistant:' : '👤 Caller:'}</strong>
                  <p>{msg.text}</p>
                </div>
              ))}
            </div>
          )}

          {stage === 'name' && (
            <NameInput onSubmit={handleNameSubmit} language={language} onSpam={handleSpamCall} />
          )}

          {stage === 'details' && (
            <DetailsInput onSubmit={handleDetailsSubmit} language={language} />
          )}

          {stage === 'complete' && (
            <div className={styles.complete}>
              <div className={styles.successIcon}>✓</div>
              <p>{language === 'hindi' ? 'कॉल समाप्त' : 'Call Ended'}</p>
              <button onClick={handleReset} className={styles.primaryButton}>
                {language === 'hindi' ? 'नई कॉल' : 'New Call'}
              </button>
            </div>
          )}
        </div>

        {callLogs.length > 0 && (
          <div className={styles.callLogs}>
            <h2>📋 Call Logs</h2>
            <div className={styles.logsList}>
              {callLogs.map(log => (
                <div key={log.id} className={styles.logItem}>
                  <div className={styles.logHeader}>
                    <strong>{log.callerName}</strong>
                    <span className={log.urgency === 'urgent' ? styles.urgent : styles.normal}>
                      {log.urgency === 'urgent' ? '🔴 URGENT' : '🟢 Normal'}
                    </span>
                  </div>
                  <p><strong>Purpose:</strong> {log.purpose}</p>
                  <p><strong>Phone:</strong> {log.phone}</p>
                  <p className={styles.timestamp}>{log.timestamp}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function NameInput({ onSubmit, language, onSpam }: { onSubmit: (name: string) => void, language: string, onSpam: () => void }) {
  const [name, setName] = useState('')

  return (
    <div className={styles.inputForm}>
      <input
        type="text"
        placeholder={language === 'hindi' ? 'अपना नाम लिखें...' : 'Enter your name...'}
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyPress={(e) => e.key === 'Enter' && onSubmit(name)}
        className={styles.input}
        autoFocus
      />
      <div className={styles.buttonGroup}>
        <button onClick={() => onSubmit(name)} className={styles.primaryButton}>
          {language === 'hindi' ? 'जमा करें' : 'Submit'}
        </button>
        <button onClick={onSpam} className={styles.dangerButton}>
          {language === 'hindi' ? 'स्पैम कॉल' : 'Spam Call'}
        </button>
      </div>
    </div>
  )
}

function DetailsInput({ onSubmit, language }: { onSubmit: (purpose: string, urgency: 'urgent' | 'normal', phone: string) => void, language: string }) {
  const [purpose, setPurpose] = useState('')
  const [urgency, setUrgency] = useState<'urgent' | 'normal'>('normal')
  const [phone, setPhone] = useState('')

  return (
    <div className={styles.inputForm}>
      <input
        type="text"
        placeholder={language === 'hindi' ? 'कॉल का उद्देश्य...' : 'Purpose of call...'}
        value={purpose}
        onChange={(e) => setPurpose(e.target.value)}
        className={styles.input}
        autoFocus
      />
      <input
        type="tel"
        placeholder={language === 'hindi' ? 'फोन नंबर...' : 'Phone number...'}
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        className={styles.input}
      />
      <div className={styles.urgencySelect}>
        <label>
          <input
            type="radio"
            value="normal"
            checked={urgency === 'normal'}
            onChange={(e) => setUrgency(e.target.value as 'normal')}
          />
          {language === 'hindi' ? 'सामान्य' : 'Normal'}
        </label>
        <label>
          <input
            type="radio"
            value="urgent"
            checked={urgency === 'urgent'}
            onChange={(e) => setUrgency(e.target.value as 'urgent')}
          />
          {language === 'hindi' ? 'तत्काल' : 'Urgent'}
        </label>
      </div>
      <button onClick={() => onSubmit(purpose, urgency, phone)} className={styles.primaryButton}>
        {language === 'hindi' ? 'जमा करें' : 'Submit'}
      </button>
    </div>
  )
}
