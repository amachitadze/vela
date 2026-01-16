import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function TestUsersPage() {
  const testUsers = [
    {
      type: "Free",
      email: "Free@veli.ge",
      password: "Paroli0",
      permissions: ["Basic access only", "Limited shopping lists", "Basic price comparison", "View public recipes"],
    },
    {
      type: "Plus",
      email: "plus@veli.ge",
      password: "Paroli0",
      permissions: [
        "All Free features",
        "Premium deals access",
        "Unlimited shopping lists",
        "Ad-free experience",
        "Price history tracking",
      ],
    },
    {
      type: "Pro",
      email: "Pro@veli.ge",
      password: "Paroli0",
      permissions: [
        "All Plus features",
        "Advanced analytics",
        "Price alerts",
        "Personalized recommendations",
        "Priority support",
      ],
    },
    {
      type: "Partner",
      email: "Partner@veli.ge",
      password: "Paroli0",
      permissions: [
        "Marketplace management",
        "Partner dashboard access",
        "Offer publishing",
        "Recipe publishing",
        "Analytics dashboard",
        "Customer insights",
      ],
    },
  ]

  return (
    <div className="container max-w-4xl py-10">
      <div className="mb-6">
        <Button variant="ghost" size="sm" asChild className="mb-4">
          <Link href="/login">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Login
          </Link>
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">Test User Credentials</h1>
        <p className="text-muted-foreground mt-2">
          This page contains test user credentials for different account types. Use these accounts to test various
          features and permission levels.
        </p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Test Users</CardTitle>
            <CardDescription>
              All users have the same password: <code className="bg-muted px-1 py-0.5 rounded text-sm">Paroli0</code>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">Type</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead className="hidden md:table-cell">Password</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {testUsers.map((user) => (
                  <TableRow key={user.email}>
                    <TableCell className="font-medium">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          user.type === "Free"
                            ? "bg-gray-100 text-gray-800"
                            : user.type === "Plus"
                              ? "bg-blue-100 text-blue-800"
                              : user.type === "Pro"
                                ? "bg-purple-100 text-purple-800"
                                : "bg-green-100 text-green-800"
                        }`}
                      >
                        {user.type}
                      </span>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell className="hidden md:table-cell">Paroli0</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {testUsers.map((user) => (
          <Card key={user.email}>
            <CardHeader>
              <CardTitle className="flex items-center">
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium mr-2 ${
                    user.type === "Free"
                      ? "bg-gray-100 text-gray-800"
                      : user.type === "Plus"
                        ? "bg-blue-100 text-blue-800"
                        : user.type === "Pro"
                          ? "bg-purple-100 text-purple-800"
                          : "bg-green-100 text-green-800"
                  }`}
                >
                  {user.type}
                </span>
                {user.type} User Permissions
              </CardTitle>
              <CardDescription>Email: {user.email}</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="list-disc pl-5 space-y-1">
                {user.permissions.map((permission, index) => (
                  <li key={index}>{permission}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
