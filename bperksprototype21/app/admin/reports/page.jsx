"use client"

import { Check, X, ArrowLeft, Search } from "lucide-react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { toast } from "sonner"
import { Textarea } from "@/components/ui/textarea"

const statuses = ["pending", "in-progress", "resolved", "rejected"]

const getStatusColor = (status) => {
  switch (status) {
    case "pending":
      return "bg-yellow-100 text-yellow-800"
    case "in-progress":
      return "bg-blue-100 text-blue-800"
    case "resolved":
      return "bg-green-100 text-green-800"
    case "rejected":
      return "bg-red-100 text-red-800"
    default:
      return "bg-gray-100 text-gray-800"
  }
}

export default function ReportsPage() {
  const [user, setUser] = useState(null)
  const [open, setOpen] = useState(false)
  const [selectedReport, setSelectedReport] = useState(null)
  const [reports, setReports] = useState([])
  const [filteredReports, setFilteredReports] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [adminResponse, setAdminResponse] = useState("") // New state for admin response
  const router = useRouter()

  useEffect(() => {
    const currentUser = localStorage.getItem("currentUser")
    if (!currentUser) {
      router.push("/")
      return
    }

    const userData = JSON.parse(currentUser)
    if (!userData.isAdmin) {
      router.push("/dashboard")
      return
    }

    setUser(userData)
    loadReports()
  }, [router])

  const loadReports = () => {
    const storedReports = JSON.parse(localStorage.getItem("reports") || "[]")
    // Ensure all reports have an adminResponse field, defaulting to empty string
    const reportsWithResponse = storedReports.map((report) => ({
      ...report,
      adminResponse: report.adminResponse || "",
    }))
    setReports(reportsWithResponse)
    setFilteredReports(reportsWithResponse)
  }

  useEffect(() => {
    if (searchTerm) {
      const filtered = reports.filter(
        (report) =>
          report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          report.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          report.id.includes(searchTerm),
      )
      setFilteredReports(filtered)
    } else {
      setFilteredReports(reports)
    }
  }, [searchTerm, reports])

  const handleUpdateStatus = (id, status) => {
    const updatedReports = reports.map((report) => {
      if (report.id === id) {
        return { ...report, status, adminResponse: adminResponse } // Save adminResponse
      }
      return report
    })
    setReports(updatedReports)
    localStorage.setItem("reports", JSON.stringify(updatedReports))
    setOpen(false)
    setAdminResponse("") // Clear response after update
    toast.success(`Report ${id} updated to ${status}`)
  }

  // When a report is selected, pre-fill the adminResponse
  useEffect(() => {
    if (selectedReport) {
      setAdminResponse(selectedReport.adminResponse || "")
    }
  }, [selectedReport])

  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-green-600 text-white p-4">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            className="text-white hover:bg-green-700"
            onClick={() => router.push("/admin")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-lg font-semibold">Manage Reports</h1>
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-center justify-between space-y-2 mb-4">
          <h2 className="text-2xl font-bold tracking-tight">Reports</h2>
          <div className="flex items-center space-x-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search reports..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </div>
        <div className="py-4">
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">Id</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Status</TableHead>
                  {/* Removed Actions column header */}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredReports.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="h-24 text-center text-gray-500">
                      {searchTerm ? "No reports found matching your search." : "No reports available."}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredReports.map((report) => (
                    <TableRow
                      key={report.id}
                      className="cursor-pointer hover:bg-gray-100" // Make row clickable
                      onClick={() => {
                        setOpen(true)
                        setSelectedReport(report)
                      }}
                    >
                      <TableCell className="font-medium">{report.id}</TableCell>
                      <TableCell>{report.title}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(report.status)}>{report.status}</Badge>
                      </TableCell>
                      {/* Removed the actions cell */}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        <AlertDialog open={open} onOpenChange={setOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{selectedReport?.title}</AlertDialogTitle>
              {/* Report details + admin response */}
              <AlertDialogDescription asChild>
                <div>
                  {/* User-submitted description */}
                  {selectedReport?.description && <p className="text-sm text-gray-600">{selectedReport.description}</p>}

                  {/* Status & metadata */}
                  <div className="mt-4">
                    <Label>Status</Label>
                    <Badge className={getStatusColor(selectedReport?.status)}>{selectedReport?.status}</Badge>
                  </div>

                  {selectedReport?.reportedBy && (
                    <div className="mt-2">
                      <Label>Reported By</Label>
                      <p className="text-sm text-gray-600">{selectedReport.reportedBy}</p>
                    </div>
                  )}

                  {selectedReport?.date && (
                    <div className="mt-2">
                      <Label>Date Reported</Label>
                      <p className="text-sm text-gray-600">{new Date(selectedReport.date).toLocaleString()}</p>
                    </div>
                  )}

                  {/* Previous admin response, if any */}
                  {selectedReport?.adminResponse && (
                    <div className="mt-4 p-3 bg-gray-100 rounded-md">
                      <Label className="text-sm font-medium">Admin&#39;s Last Response:</Label>
                      <p className="text-sm text-gray-700 mt-1">{selectedReport.adminResponse}</p>
                    </div>
                  )}

                  {/* New admin response textarea */}
                  <div className="mt-4">
                    <Label htmlFor="admin-response">Your Response (Optional)</Label>
                    <Textarea
                      id="admin-response"
                      placeholder="Type your response here..."
                      value={adminResponse}
                      onChange={(e) => setAdminResponse(e.target.value)}
                      rows={3}
                      className="mt-1"
                    />
                  </div>
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <div className="flex gap-2">
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={() => handleUpdateStatus(selectedReport.id, "rejected")}
                >
                  <X className="h-4 w-4 mr-2" />
                  Reject
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 bg-yellow-50 border-yellow-300 text-yellow-800 hover:bg-yellow-100"
                  onClick={() => handleUpdateStatus(selectedReport.id, "in-progress")}
                >
                  In Progress
                </Button>
                <Button
                  className="flex-1 bg-green-600 hover:bg-green-700"
                  onClick={() => handleUpdateStatus(selectedReport.id, "resolved")}
                >
                  <Check className="h-4 w-4 mr-2" />
                  Resolve
                </Button>
              </div>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  )
}
