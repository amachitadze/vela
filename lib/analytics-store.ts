import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface CheckoutEvent {
  id: string
  userId: string
  sessionId: string
  timestamp: string
  event: "checkout_started" | "checkout_abandoned" | "checkout_completed" | "payment_started" | "payment_failed"
  stage: "shopping_list" | "checkout" | "payment" | "completed"
  data: {
    itemCount: number
    totalValue: number
    selectedStores: string[]
    deliveryMethod?: string
    abandonmentReason?: string
    timeSpent?: number
  }
}

export interface CheckoutSession {
  sessionId: string
  userId: string
  startTime: string
  endTime?: string
  completed: boolean
  events: CheckoutEvent[]
  totalValue: number
  itemCount: number
}

export interface AnalyticsMetrics {
  totalSessions: number
  completedCheckouts: number
  abandonedCheckouts: number
  conversionRate: number
  averageOrderValue: number
  abandonmentByStage: Record<string, number>
  timeToComplete: number[]
  popularAbandonmentReasons: Record<string, number>
}

interface AnalyticsState {
  sessions: CheckoutSession[]
  currentSession: CheckoutSession | null

  // Analytics methods
  startCheckoutSession: (userId: string, itemCount: number, totalValue: number, selectedStores: string[]) => void
  trackEvent: (
    event: CheckoutEvent["event"],
    stage: CheckoutEvent["stage"],
    data?: Partial<CheckoutEvent["data"]>,
  ) => void
  completeCheckout: (data?: Partial<CheckoutEvent["data"]>) => void
  abandonCheckout: (reason?: string) => void

  // Metrics calculation
  getMetrics: () => AnalyticsMetrics
  getSessionsByDateRange: (startDate: string, endDate: string) => CheckoutSession[]

  // Admin methods
  clearAnalytics: () => void
}

export const useAnalyticsStore = create<AnalyticsState>()(
  persist(
    (set, get) => ({
      sessions: [],
      currentSession: null,

      startCheckoutSession: (userId, itemCount, totalValue, selectedStores) => {
        const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        const startTime = new Date().toISOString()

        const newSession: CheckoutSession = {
          sessionId,
          userId,
          startTime,
          completed: false,
          events: [],
          totalValue,
          itemCount,
        }

        const startEvent: CheckoutEvent = {
          id: `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          userId,
          sessionId,
          timestamp: startTime,
          event: "checkout_started",
          stage: "shopping_list",
          data: {
            itemCount,
            totalValue,
            selectedStores,
          },
        }

        newSession.events.push(startEvent)

        set((state) => ({
          currentSession: newSession,
          sessions: [...state.sessions, newSession],
        }))
      },

      trackEvent: (event, stage, data = {}) => {
        const { currentSession } = get()
        if (!currentSession) return

        const newEvent: CheckoutEvent = {
          id: `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          userId: currentSession.userId,
          sessionId: currentSession.sessionId,
          timestamp: new Date().toISOString(),
          event,
          stage,
          data: {
            itemCount: currentSession.itemCount,
            totalValue: currentSession.totalValue,
            selectedStores: [],
            ...data,
          },
        }

        set((state) => ({
          currentSession: {
            ...currentSession,
            events: [...currentSession.events, newEvent],
          },
          sessions: state.sessions.map((session) =>
            session.sessionId === currentSession.sessionId
              ? { ...session, events: [...session.events, newEvent] }
              : session,
          ),
        }))
      },

      completeCheckout: (data = {}) => {
        const { currentSession } = get()
        if (!currentSession) return

        const endTime = new Date().toISOString()
        const timeSpent = new Date(endTime).getTime() - new Date(currentSession.startTime).getTime()

        const completionEvent: CheckoutEvent = {
          id: `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          userId: currentSession.userId,
          sessionId: currentSession.sessionId,
          timestamp: endTime,
          event: "checkout_completed",
          stage: "completed",
          data: {
            itemCount: currentSession.itemCount,
            totalValue: currentSession.totalValue,
            selectedStores: [],
            timeSpent,
            ...data,
          },
        }

        set((state) => ({
          currentSession: {
            ...currentSession,
            endTime,
            completed: true,
            events: [...currentSession.events, completionEvent],
          },
          sessions: state.sessions.map((session) =>
            session.sessionId === currentSession.sessionId
              ? {
                  ...session,
                  endTime,
                  completed: true,
                  events: [...session.events, completionEvent],
                }
              : session,
          ),
        }))

        // Clear current session after completion
        setTimeout(() => set({ currentSession: null }), 1000)
      },

      abandonCheckout: (reason = "unknown") => {
        const { currentSession } = get()
        if (!currentSession) return

        const endTime = new Date().toISOString()
        const timeSpent = new Date(endTime).getTime() - new Date(currentSession.startTime).getTime()

        const abandonmentEvent: CheckoutEvent = {
          id: `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          userId: currentSession.userId,
          sessionId: currentSession.sessionId,
          timestamp: endTime,
          event: "checkout_abandoned",
          stage: currentSession.events[currentSession.events.length - 1]?.stage || "shopping_list",
          data: {
            itemCount: currentSession.itemCount,
            totalValue: currentSession.totalValue,
            selectedStores: [],
            abandonmentReason: reason,
            timeSpent,
          },
        }

        set((state) => ({
          currentSession: {
            ...currentSession,
            endTime,
            events: [...currentSession.events, abandonmentEvent],
          },
          sessions: state.sessions.map((session) =>
            session.sessionId === currentSession.sessionId
              ? {
                  ...session,
                  endTime,
                  events: [...session.events, abandonmentEvent],
                }
              : session,
          ),
        }))

        // Clear current session after abandonment
        setTimeout(() => set({ currentSession: null }), 1000)
      },

      getMetrics: () => {
        const { sessions } = get()

        const totalSessions = sessions.length
        const completedCheckouts = sessions.filter((s) => s.completed).length
        const abandonedCheckouts = totalSessions - completedCheckouts
        const conversionRate = totalSessions > 0 ? (completedCheckouts / totalSessions) * 100 : 0

        const completedSessions = sessions.filter((s) => s.completed)
        const averageOrderValue =
          completedSessions.length > 0
            ? completedSessions.reduce((sum, s) => sum + s.totalValue, 0) / completedSessions.length
            : 0

        const abandonmentByStage: Record<string, number> = {}
        const popularAbandonmentReasons: Record<string, number> = {}
        const timeToComplete: number[] = []

        sessions.forEach((session) => {
          if (session.completed && session.endTime) {
            const timeSpent = new Date(session.endTime).getTime() - new Date(session.startTime).getTime()
            timeToComplete.push(timeSpent)
          }

          session.events.forEach((event) => {
            if (event.event === "checkout_abandoned") {
              abandonmentByStage[event.stage] = (abandonmentByStage[event.stage] || 0) + 1
              if (event.data.abandonmentReason) {
                popularAbandonmentReasons[event.data.abandonmentReason] =
                  (popularAbandonmentReasons[event.data.abandonmentReason] || 0) + 1
              }
            }
          })
        })

        return {
          totalSessions,
          completedCheckouts,
          abandonedCheckouts,
          conversionRate,
          averageOrderValue,
          abandonmentByStage,
          timeToComplete,
          popularAbandonmentReasons,
        }
      },

      getSessionsByDateRange: (startDate, endDate) => {
        const { sessions } = get()
        return sessions.filter((session) => {
          const sessionDate = new Date(session.startTime)
          return sessionDate >= new Date(startDate) && sessionDate <= new Date(endDate)
        })
      },

      clearAnalytics: () => {
        set({ sessions: [], currentSession: null })
      },
    }),
    {
      name: "checkout-analytics-storage",
    },
  ),
)
