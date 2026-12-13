'use client'

import { useState, useEffect } from 'react'
import type { StudyData, Screen, SortEntry, Progress } from './types'
import WelcomeScreen from './screens/WelcomeScreen'
import QuestionsScreen from './screens/QuestionsScreen'
import SortingScreen from './screens/SortingScreen'
import PostCommentScreen from './screens/PostCommentScreen'
import PostQuestionsScreen from './screens/PostQuestionsScreen'
import ThankYouScreen from './screens/ThankYouScreen'

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function generatePid() {
  return `P-${String(Math.floor(1000 + Math.random() * 9000))}`
}

export default function ParticipantFlow({ study }: { study: StudyData }) {
  const PROGRESS_KEY = `cs_progress_${study.slug}`
  const PID_KEY = `cs_pid_${study.slug}`

  const [initialized, setInitialized] = useState(false)
  const [screen, setScreen] = useState<Screen>('welcome')
  const [participantId, setParticipantId] = useState('')
  const [startedAt, setStartedAt] = useState('')
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [postAnswers, setPostAnswers] = useState<Record<string, string>>({})
  const [cardOrder, setCardOrder] = useState<string[]>([])
  const [sortMap, setSortMap] = useState<Record<string, SortEntry>>({})
  const [sequenceCounter, setSequenceCounter] = useState(0)

  useEffect(() => {
    const saved = localStorage.getItem(PROGRESS_KEY)
    if (saved) {
      try {
        const progress: Progress = JSON.parse(saved)
        setParticipantId(progress.participantId)
        setStartedAt(progress.startedAt)
        setScreen(progress.screen)
        setAnswers(progress.answers)
        setPostAnswers(progress.postAnswers ?? {})
        setCardOrder(progress.cardOrder)
        setSortMap(progress.sortMap)
        setSequenceCounter(progress.sequenceCounter)
      } catch {
        initFresh()
      }
    } else {
      initFresh()
    }
    setInitialized(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function initFresh() {
    const pid = localStorage.getItem(PID_KEY) ?? generatePid()
    localStorage.setItem(PID_KEY, pid)
    setParticipantId(pid)
    setCardOrder(shuffle(study.cards.map((c) => c.id)))
  }

  useEffect(() => {
    if (!initialized || !participantId) return
    const progress: Progress = {
      participantId,
      screen,
      answers,
      postAnswers,
      cardOrder,
      sortMap,
      sequenceCounter,
      startedAt,
    }
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress))
  }, [initialized, participantId, screen, answers, postAnswers, cardOrder, sortMap, sequenceCounter, startedAt, PROGRESS_KEY])

  function handleStart() {
    const now = new Date().toISOString()
    setStartedAt(now)
    setScreen(study.questions.length === 0 ? 'sorting' : 'questions')
  }

  function handleAnswerChange(qId: string, value: string) {
    setAnswers((prev) => ({ ...prev, [qId]: value }))
  }

  function handlePostAnswerChange(qId: string, value: string) {
    setPostAnswers((prev) => ({ ...prev, [qId]: value }))
  }

  function handleQuestionsComplete() {
    setScreen('sorting')
  }

  function handleSortUpdate(newMap: Record<string, SortEntry>, newCounter: number) {
    setSortMap(newMap)
    setSequenceCounter(newCounter)
  }

  function handleSortingComplete(newMap: Record<string, SortEntry>, newCounter: number) {
    setSortMap(newMap)
    setSequenceCounter(newCounter)
    if (study.post_questions.length > 0) {
      setScreen('post-questions')
    } else if (study.show_fallback_comment) {
      setScreen('comment')
    } else {
      setScreen('thanks')
    }
  }

  function handleFinalSubmit() {
    localStorage.removeItem(PROGRESS_KEY)
    setScreen('thanks')
  }

  if (!initialized) return null

  if (screen === 'welcome') {
    return <WelcomeScreen study={study} onStart={handleStart} />
  }
  if (screen === 'questions') {
    return (
      <QuestionsScreen
        study={study}
        answers={answers}
        onAnswerChange={handleAnswerChange}
        onComplete={handleQuestionsComplete}
      />
    )
  }
  if (screen === 'sorting') {
    return (
      <SortingScreen
        study={study}
        cardOrder={cardOrder}
        sortMap={sortMap}
        sequenceCounter={sequenceCounter}
        onUpdate={handleSortUpdate}
        onComplete={handleSortingComplete}
      />
    )
  }
  if (screen === 'post-questions') {
    return (
      <PostQuestionsScreen
        study={study}
        participantId={participantId}
        answers={answers}
        postAnswers={postAnswers}
        sortMap={sortMap}
        startedAt={startedAt}
        onAnswerChange={handlePostAnswerChange}
        onSubmitted={handleFinalSubmit}
      />
    )
  }
  if (screen === 'comment') {
    return (
      <PostCommentScreen
        study={study}
        participantId={participantId}
        answers={answers}
        sortMap={sortMap}
        startedAt={startedAt}
        onSubmitted={handleFinalSubmit}
      />
    )
  }
  return <ThankYouScreen />
}
