import { create } from "zustand"
import { persist } from "zustand/middleware"

interface Achievement {
  id: string
  unlocked: boolean
  unlockedAt?: string
}

interface ContributionState {
  points: number
  activities: {
    id: string
    type: string
    product: string
    points: number
    date: string
    status: string
  }[]
  achievements: Achievement[]
  addPoints: (amount: number) => void
  addActivity: (activity: {
    type: string
    product: string
    points: number
  }) => void
  unlockAchievement: (achievementId: string) => void
}

export const useContributionStore = create<ContributionState>()(
  persist(
    (set) => ({
      points: 17,
      activities: [
        {
          id: "1",
          type: "photo_upload",
          product: "Organic Bananas",
          points: 5,
          date: "2023-05-15",
          status: "approved",
        },
        {
          id: "2",
          type: "price_report",
          product: "Whole Grain Bread",
          points: 2,
          date: "2023-05-14",
          status: "approved",
        },
        {
          id: "3",
          type: "new_product",
          product: "Local Honey Jar",
          points: 10,
          date: "2023-05-10",
          status: "approved",
        },
      ],
      achievements: [
        {
          id: "first_photo",
          unlocked: true,
          unlockedAt: "2023-05-15",
        },
        {
          id: "price_reporter",
          unlocked: true,
          unlockedAt: "2023-05-14",
        },
        {
          id: "product_contributor",
          unlocked: false,
        },
        {
          id: "super_contributor",
          unlocked: false,
        },
      ],
      addPoints: (amount) =>
        set((state) => ({
          points: state.points + amount,
        })),
      addActivity: (activity) =>
        set((state) => ({
          activities: [
            {
              id: `${state.activities.length + 1}`,
              date: new Date().toISOString().split("T")[0],
              status: "pending",
              ...activity,
            },
            ...state.activities,
          ],
        })),
      unlockAchievement: (achievementId) =>
        set((state) => ({
          achievements: state.achievements.map((achievement) =>
            achievement.id === achievementId
              ? { ...achievement, unlocked: true, unlockedAt: new Date().toISOString() }
              : achievement,
          ),
        })),
    }),
    {
      name: "contribution-storage",
    },
  ),
)
