"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Search, CheckCircle, XCircle, Eye } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Receipt {
  id: string
  userId: string
  userName: string
  store: string
  amount: number
  cashbackAmount: number
  submittedDate: string
  status: string
  imageUrl: string
  offerTitle: string
  approvedDate?: string
  approvedBy?: string
  rejectedDate?: string
  rejectedBy?: string
  rejectionReason?: string
}

// Mock data for receipts
const mockReceipts: Receipt[] = [
  {
    id: "1",
    userId: "user123",
    userName: "John Doe",
    store: "FreshMart",
    amount: 45.99,
    cashbackAmount: 4.6,
    submittedDate: "2023-05-15T14:30:00Z",
    status: "pending",
    imageUrl: "/placeholder.svg?height=300&width=200",
    offerTitle: "10% Cashback on Groceries",
  },
  {
    id: "2",
    userId: "user456",
    userName: "Jane Smith",
    store: "SuperValue",
    amount: 32.5,
    cashbackAmount: 6.5,
    submittedDate: "2023-05-14T10:15:00Z",
    status: "pending",
    imageUrl: "/placeholder.svg?height=300&width=200",
    offerTitle: "20% Cashback on Dairy",
  },
  {
    id: "3",
    userId: "user789",
    userName: "Mike Johnson",
    store: "GroceryPlus",
    amount: 78.25,
    cashbackAmount: 7.83,
    submittedDate: "2023-05-13T16:45:00Z",
    status: "approved",
    imageUrl: "/placeholder.svg?height=300&width=200",
    offerTitle: "10% Cashback on Groceries",
    approvedDate: "2023-05-14T09:20:00Z",
    approvedBy: "admin1",
  },
  {
    id: "4",
    userId: "user101",
    userName: "Sarah Williams",
    store: "FreshMart",
    amount: 25.75,
    cashbackAmount: 5.15,
    submittedDate: "2023-05-12T11:30:00Z",
    status: "rejected",
    imageUrl: "/placeholder.svg?height=300&width=200",
    offerTitle: "20% Cashback on Fruits",
    rejectedDate: "2023-05-13T14:10:00Z",
    rejectedBy: "admin2",
    rejectionReason: "Receipt date outside of offer period",
  },
]

export default function ReceiptApproval() {
  const [receipts, setReceipts] = useState<Receipt[]>(mockReceipts)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentReceipt, setCurrentReceipt] = useState<any>(null)
  const [rejectionReason, setRejectionReason] = useState("")
  const [dialogMode, setDialogMode] = useState<"view" | "approve" | "reject">("view")

  // Filter receipts based on search term and status
  const filteredReceipts = receipts.filter((receipt) => {
    const matchesSearch =
      receipt.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      receipt.store.toLowerCase().includes(searchTerm.toLowerCase()) ||
      receipt.id.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || receipt.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const handleViewReceipt = (receipt: any) => {
    setCurrentReceipt(receipt)
    setDialogMode("view")
    setIsDialogOpen(true)
  }

  const handleApproveReceipt = (receipt: any) => {
    setCurrentReceipt(receipt)
    setDialogMode("approve")
    setIsDialogOpen(true)
  }

  const handleRejectReceipt = (receipt: any) => {
    setCurrentReceipt(receipt)
    setDialogMode("reject")
    setRejectionReason("")
    setIsDialogOpen(true)
  }

  const confirmApprove = () => {
    const updatedReceipts = receipts.map((receipt) => {
      if (receipt.id === currentReceipt.id) {
        return {
          ...receipt,
          status: "approved",
          approvedDate: new Date().toISOString(),
          approvedBy: "admin1", // In a real app, this would be the current admin user
        }
      }
      return receipt
    })
    setReceipts(updatedReceipts)
    setIsDialogOpen(false)
  }

  const confirmReject = () => {
    const updatedReceipts = receipts.map((receipt) => {
      if (receipt.id === currentReceipt.id) {
        return {
          ...receipt,
          status: "rejected",
          rejectedDate: new Date().toISOString(),
          rejectedBy: "admin1", // In a real app, this would be the current admin user
          rejectionReason,
        }
      }
      return receipt
    })
    setReceipts(updatedReceipts)
    setIsDialogOpen(false)
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
            Pending
          </Badge>
        )
      case "approved":
        return (
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            Approved
          </Badge>
        )
      case "rejected":
        return (
          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
            Rejected
          </Badge>
        )
      default:
        return <Badge variant="outline">Unknown</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search receipts..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">
            Pending
            <Badge variant="secondary" className="ml-2">
              {receipts.filter((r) => r.status === "pending").length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="all">All Receipts</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {filteredReceipts.filter((r) => r.status === "pending").length === 0 ? (
            <div className="text-center p-8 text-muted-foreground">No pending receipts to review</div>
          ) : (
            <div className="rounded-md border">
              <div className="grid grid-cols-12 p-4 bg-muted font-medium">
                <div className="col-span-3">User</div>
                <div className="col-span-3">Store & Amount</div>
                <div className="col-span-3">Submitted</div>
                <div className="col-span-3 text-right">Actions</div>
              </div>

              {filteredReceipts
                .filter((r) => r.status === "pending")
                .map((receipt, index) => (
                  <div key={receipt.id}>
                    {index > 0 && <Separator />}
                    <div className="grid grid-cols-12 p-4 items-center">
                      <div className="col-span-3">
                        <div className="font-medium">{receipt.userName}</div>
                        <div className="text-xs text-muted-foreground">ID: {receipt.userId}</div>
                      </div>
                      <div className="col-span-3">
                        <div>{receipt.store}</div>
                        <div className="text-sm">${receipt.amount.toFixed(2)}</div>
                        <div className="text-xs text-muted-foreground">
                          Cashback: ${receipt.cashbackAmount.toFixed(2)}
                        </div>
                      </div>
                      <div className="col-span-3">
                        <div>{new Date(receipt.submittedDate).toLocaleDateString()}</div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(receipt.submittedDate).toLocaleTimeString()}
                        </div>
                      </div>
                      <div className="col-span-3 flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleViewReceipt(receipt)}>
                          <Eye className="h-4 w-4 mr-1" /> View
                        </Button>
                        <Button variant="default" size="sm" onClick={() => handleApproveReceipt(receipt)}>
                          <CheckCircle className="h-4 w-4 mr-1" /> Approve
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => handleRejectReceipt(receipt)}>
                          <XCircle className="h-4 w-4 mr-1" /> Reject
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="all" className="space-y-4">
          {filteredReceipts.length === 0 ? (
            <div className="text-center p-8 text-muted-foreground">No receipts found matching your filters</div>
          ) : (
            <div className="rounded-md border">
              <div className="grid grid-cols-12 p-4 bg-muted font-medium">
                <div className="col-span-3">User</div>
                <div className="col-span-3">Store & Amount</div>
                <div className="col-span-2">Submitted</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-2 text-right">Actions</div>
              </div>

              {filteredReceipts.map((receipt, index) => (
                <div key={receipt.id}>
                  {index > 0 && <Separator />}
                  <div className="grid grid-cols-12 p-4 items-center">
                    <div className="col-span-3">
                      <div className="font-medium">{receipt.userName}</div>
                      <div className="text-xs text-muted-foreground">ID: {receipt.userId}</div>
                    </div>
                    <div className="col-span-3">
                      <div>{receipt.store}</div>
                      <div className="text-sm">${receipt.amount.toFixed(2)}</div>
                      <div className="text-xs text-muted-foreground">
                        Cashback: ${receipt.cashbackAmount.toFixed(2)}
                      </div>
                    </div>
                    <div className="col-span-2">
                      <div>{new Date(receipt.submittedDate).toLocaleDateString()}</div>
                    </div>
                    <div className="col-span-2">{getStatusBadge(receipt.status)}</div>
                    <div className="col-span-2 flex justify-end">
                      <Button variant="ghost" size="sm" onClick={() => handleViewReceipt(receipt)}>
                        <Eye className="h-4 w-4 mr-1" /> View
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {dialogMode === "view" && "Receipt Details"}
              {dialogMode === "approve" && "Approve Receipt"}
              {dialogMode === "reject" && "Reject Receipt"}
            </DialogTitle>
          </DialogHeader>

          {currentReceipt && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <img
                    src={currentReceipt.imageUrl || "/placeholder.svg"}
                    alt="Receipt"
                    className="w-full h-64 object-cover rounded-lg border"
                  />
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">User</label>
                    <p className="font-medium">{currentReceipt.userName}</p>
                    <p className="text-sm text-muted-foreground">ID: {currentReceipt.userId}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Store</label>
                    <p>{currentReceipt.store}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Amount</label>
                    <p className="font-medium">${currentReceipt.amount.toFixed(2)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Cashback</label>
                    <p className="font-medium text-green-600">${currentReceipt.cashbackAmount.toFixed(2)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Offer</label>
                    <p>{currentReceipt.offerTitle}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Submitted</label>
                    <p>{new Date(currentReceipt.submittedDate).toLocaleString()}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Status</label>
                    <div className="mt-1">{getStatusBadge(currentReceipt.status)}</div>
                  </div>
                </div>
              </div>

              {dialogMode === "reject" && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Rejection Reason</label>
                  <textarea
                    className="w-full p-2 border rounded-md resize-none"
                    rows={3}
                    placeholder="Please provide a reason for rejection..."
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                {dialogMode === "approve" && (
                  <Button onClick={confirmApprove}>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Confirm Approval
                  </Button>
                )}
                {dialogMode === "reject" && (
                  <Button variant="destructive" onClick={confirmReject} disabled={!rejectionReason.trim()}>
                    <XCircle className="h-4 w-4 mr-2" />
                    Confirm Rejection
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
