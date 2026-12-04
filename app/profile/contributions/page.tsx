"use client"
import Link from "next/link"
import {
  ArrowLeft,
  Camera,
  PlusCircle,
  AlertTriangle,
  Award,
  TrendingUp,
  Users,
  BarChart,
  Check,
  ChevronRight,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/components/ui/use-toast"
import { Progress } from "@/components/ui/progress"
import { useAuthStore } from "@/lib/auth-store"
import { useContributionStore } from "@/lib/contribution-store"
import ProtectedRoute from "@/components/protected-route"

const achievements = [
  {
    id: "first_photo",
    name: "First Photographer",
    description: "Upload your first product photo",
    points: 5,
    icon: Camera,
    unlocked: true,
  },
  {
    id: "price_reporter",
    name: "Price Reporter",
    description: "Report 5 price changes",
    points: 10,
    icon: AlertTriangle,
    unlocked: true,
  },
  {
    id: "product_contributor",
    name: "Product Contributor",
    description: "Add 3 new products",
    points: 15,
    icon: PlusCircle,
    unlocked: false,
  },
  {
    id: "super_contributor",
    name: "Super Contributor",
    description: "Earn 100 contribution points",
    points: 25,
    icon: Award,
    unlocked: false,
  },
]

const recentActivities = [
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
  {
    id: "4",
    type: "price_report",
    product: "Organic Milk",
    points: 2,
    date: "2023-05-08",
    status: "pending",
  },
]

const contributionTypes = [
  {
    id: "photo_upload",
    name: "Upload Photo",
    description: "Add a photo to an existing product",
    points: 5,
    icon: Camera,
  },
  {
    id: "price_report",
    name: "Report Price",
    description: "Report a price change for a product",
    points: 2,
    icon: AlertTriangle,
  },
  {
    id: "new_product",
    name: "Add Product",
    description: "Add a new product to the database",
    points: 10,
    icon: PlusCircle,
  },
]

export default function ContributionsPage() {
  const { points, addPoints, achievements: userAchievements } = useContributionStore()
  const { toast } = useToast()
  const { user } = useAuthStore()

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "photo_upload":
        return <Camera className="h-4 w-4" />
      case "price_report":
        return <AlertTriangle className="h-4 w-4" />
      case "new_product":
        return <PlusCircle className="h-4 w-4" />
      default:
        return <Check className="h-4 w-4" />
    }
  }

  const getActivityStatus = (status: string) => {
    switch (status) {
      case "approved":
        return <span className="text-green-600 text-xs">Approved</span>
      case "pending":
        return <span className="text-yellow-600 text-xs">Pending</span>
      case "rejected":
        return <span className="text-red-600 text-xs">Rejected</span>
      default:
        return null
    }
  }

  const calculateLevel = (points: number) => {
    const level = Math.floor(points / 50) + 1
    const progress = ((points % 50) / 50) * 100
    const nextLevelPoints = 50 - (points % 50)
    return { level, progress, nextLevelPoints }
  }

  const { level, progress, nextLevelPoints } = calculateLevel(points)

  const simulateContribution = (type: string, pointsToAdd: number) => {
    addPoints(pointsToAdd)

    toast({
      title: "Contribution submitted",
      description: `Your contribution has been submitted for review. You'll earn ${pointsToAdd} points when approved.`,
    })
  }

  return (
    <ProtectedRoute>
      <div className="container mx-auto px-4 py-6 sm:py-8">
        <Link href="/settings" className="mb-6 inline-flex items-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Profile
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Contribution Center</CardTitle>
                <CardDescription>Help improve our price comparison database and earn rewards</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="contribute">
                  <TabsList className="mb-6 grid h-auto w-full grid-cols-3">
                    <TabsTrigger value="contribute">Contribute</TabsTrigger>
                    <TabsTrigger value="activities">My Activities</TabsTrigger>
                    <TabsTrigger value="achievements">Achievements</TabsTrigger>
                  </TabsList>

                  <TabsContent value="contribute">
                    <div className="space-y-4">
                      <p className="text-muted-foreground mb-4">
                        Choose a way to contribute to our community and earn points:
                      </p>

                      {contributionTypes.map((type) => (
                        <Card key={type.id} className="overflow-hidden rounded-2xl">
                          <CardContent className="p-0">
                            <div
                              className="flex cursor-pointer items-center justify-between p-4 transition-colors hover:bg-green-50/60"
                              onClick={() => simulateContribution(type.id, type.points)}
                            >
                              <div className="flex items-center gap-3">
                                <div className="rounded-full bg-green-50 p-2.5 ring-1 ring-green-100">
                                  <type.icon className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                  <h3 className="font-medium">{type.name}</h3>
                                  <p className="text-sm text-muted-foreground">{type.description}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="shrink-0 whitespace-nowrap rounded-full bg-green-100 px-2.5 py-1 text-sm font-medium text-green-700">
                                  +{type.points} points
                                </div>
                                <ChevronRight className="h-4 w-4 text-muted-foreground" />
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="activities">
                    <div className="space-y-4">
                      {recentActivities.length > 0 ? (
                        recentActivities.map((activity) => (
                          <div
                            key={activity.id}
                            className="flex items-center justify-between border-b pb-4 mb-4 last:mb-0 last:border-0 last:pb-0"
                          >
                            <div className="flex items-center gap-3">
                              <div className="bg-muted p-2 rounded-full">{getActivityIcon(activity.type)}</div>
                              <div>
                                <div className="flex items-center">
                                  <h3 className="font-medium">{activity.product}</h3>
                                  <span className="mx-2">•</span>
                                  {getActivityStatus(activity.status)}
                                </div>
                                <p className="text-sm text-muted-foreground">
                                  {activity.type === "photo_upload"
                                    ? "Photo uploaded"
                                    : activity.type === "price_report"
                                      ? "Price change reported"
                                      : "New product added"}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {new Date(activity.date).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <div className="shrink-0 whitespace-nowrap rounded-full bg-green-100 px-2.5 py-1 text-sm font-medium text-green-700">
                              +{activity.points} points
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-12">
                          <p className="text-muted-foreground">You haven't made any contributions yet.</p>
                        </div>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="achievements">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {achievements.map((achievement) => (
                        <Card
                          key={achievement.id}
                          className={`overflow-hidden ${!achievement.unlocked ? "opacity-60" : ""}`}
                        >
                          <CardContent className="p-6">
                            <div className="flex items-start gap-4">
                              <div
                                className={`p-3 rounded-full ${achievement.unlocked ? "bg-primary/10" : "bg-muted"}`}
                              >
                                <achievement.icon
                                  className={`h-6 w-6 ${
                                    achievement.unlocked ? "text-primary" : "text-muted-foreground"
                                  }`}
                                />
                              </div>
                              <div>
                                <h3 className="font-medium flex items-center">
                                  {achievement.name}
                                  {achievement.unlocked && <Check className="h-4 w-4 text-green-600 ml-1" />}
                                </h3>
                                <p className="text-sm text-muted-foreground mb-2">{achievement.description}</p>
                                <div className="text-sm font-medium bg-green-100 text-green-700 px-2 py-1 rounded inline-block">
                                  +{achievement.points} points
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>My Contribution Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center">
                  <div className="relative w-32 h-32 mx-auto mb-2">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="relative h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center">
                        <Users className="h-10 w-10 text-primary" />
                      </div>
                    </div>
                    <svg viewBox="0 0 100 100" className="absolute inset-0 rotate-90 transform">
                      <circle cx="50" cy="50" r="40" fill="none" stroke="#e6e6e6" strokeWidth="8" />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="8"
                        strokeDasharray="251.2"
                        strokeDashoffset={251.2 - (251.2 * progress) / 100}
                        className="text-primary"
                      />
                    </svg>
                  </div>

                  <div className="mb-2">
                    <span className="text-3xl font-bold">{points}</span>
                    <span className="text-muted-foreground"> points</span>
                  </div>

                  <div className="flex justify-center items-center gap-1 mb-4">
                    <Award className="h-4 w-4 text-primary" />
                    <span className="font-medium">Level {level}</span>
                  </div>

                  <div className="w-full mb-2">
                    <Progress value={progress} className="h-2" />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {nextLevelPoints} points to Level {level + 1}
                  </p>
                </div>

                <div className="border-t pt-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Photos Uploaded</span>
                      <span className="font-medium">3</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Prices Reported</span>
                      <span className="font-medium">7</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Products Added</span>
                      <span className="font-medium">1</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Achievements Unlocked</span>
                      <span className="font-medium">2/4</span>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full">
                  <BarChart className="mr-2 h-4 w-4" />
                  View Detailed Stats
                </Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Rewards Program</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Earn points by contributing to our platform. Redeem them for exclusive benefits and discounts.
                </p>
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <Award className="h-5 w-5 text-primary" />
                    <div className="flex-1">
                      <div className="font-medium">Premium Features</div>
                      <div className="text-xs text-muted-foreground">1 month free Premium with 100 points</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    <div className="flex-1">
                      <div className="font-medium">Priority Support</div>
                      <div className="text-xs text-muted-foreground">Unlock at Level 3 (150 points)</div>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Link href="/rewards" className="w-full">
                  <Button variant="outline" className="w-full">
                    Explore All Rewards
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}
