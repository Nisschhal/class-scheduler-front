import React, { useState, useEffect, useCallback } from "react"
import axios from "axios"
import { toast } from "sonner"
import { X } from "lucide-react"
import { format, parseISO, addDays } from "date-fns"

// Sub-components
import BasicInfoSection from "./BasicInfoSection"
import RecurrenceSection from "./RecurrenceSection"
import CustomManualSection from "./CustomManualSection"
import CustomPatternSection from "./CustomPatternSection"
import TimeSlotsSection from "./TimeSlotsSection"
import SubmitActions from "./SubmitActions"
import { API_BASE_URL } from "@/App"

interface CreateClassModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  isEditMode?: boolean
  initialData?: any
  editTarget?: "single" | "entire"
  seriesId?: string
}

// Define default form state once (DRY)
const defaultFormData = {
  classTitle: "",
  assignedInstructor: "",
  assignedRoom: "",
  recurrenceType: "none",
  seriesStartDate: new Date().toISOString().split("T")[0],
  seriesEndDate: "",
  selectedWeekdays: [] as number[],
  selectedMonthDays: [] as number[],
  dailyTimeSlots: [{ startTime24h: "09:00", endTime24h: "10:00" }],
  manuallyChosenDates: [] as string[],
  customMode: "manual" as "manual" | "pattern",
  repeatEveryXWeeksOrDays: 1,
}

export default function CreateClassModal({
  isOpen,
  onClose,
  onSuccess,
  isEditMode = false,
  initialData,
  editTarget = "entire",
  seriesId,
}: CreateClassModalProps) {
  const [meta, setMeta] = useState({ instructors: [], rooms: [] })
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState(defaultFormData)

  // Reset form when modal opens in CREATE mode
  useEffect(() => {
    if (!isOpen) return
    if (!isEditMode) {
      setFormData({ ...defaultFormData })
    }
  }, [isOpen, isEditMode])

  // Set default date range based on recurrence type (only in create mode)
  useEffect(() => {
    if (!isOpen || isEditMode || !formData.seriesStartDate) return

    const start = formData.seriesStartDate
    let suggestedEnd = ""

    if (formData.recurrenceType === "daily") {
      // Default: 5 days total (today + 4 more days)
      suggestedEnd = addDays(new Date(start), 4).toISOString().split("T")[0]
    } else if (
      formData.recurrenceType === "weekly" ||
      (formData.recurrenceType === "custom" &&
        formData.customMode === "pattern")
    ) {
      // Default: 4 weeks (28 days)
      suggestedEnd = addDays(new Date(start), 28).toISOString().split("T")[0]
    } else if (formData.recurrenceType === "monthly") {
      // Default: 3 months (~90 days)
      suggestedEnd = addDays(new Date(start), 90).toISOString().split("T")[0]
    }

    // Only update if end date is empty or too short
    if (!formData.seriesEndDate || formData.seriesEndDate < suggestedEnd) {
      setFormData((prev) => ({
        ...prev,
        seriesEndDate: suggestedEnd,
      }))
    }
  }, [
    isOpen,
    isEditMode,
    formData.recurrenceType,
    formData.customMode,
    formData.seriesStartDate,
    formData.seriesEndDate,
  ])

  // Prefill for EDIT mode
  useEffect(() => {
    if (!isOpen || !isEditMode || !initialData) return

    if (editTarget === "single") {
      const sessionStart = parseISO(initialData.editSessionStart)
      const sessionEnd = parseISO(initialData.editSessionEnd)

      setFormData({
        ...defaultFormData,
        classTitle: initialData.classTitle || "",
        assignedInstructor:
          initialData.assignedInstructor?._id ||
          initialData.assignedInstructor ||
          "",
        assignedRoom:
          initialData.assignedRoom?._id || initialData.assignedRoom || "",
        recurrenceType: "none",
        seriesStartDate: format(sessionStart, "yyyy-MM-dd"),
        seriesEndDate: format(sessionEnd, "yyyy-MM-dd"),
        dailyTimeSlots: [
          {
            startTime24h: format(sessionStart, "HH:mm"),
            endTime24h: format(sessionEnd, "HH:mm"),
          },
        ],
        customMode: "manual",
      })
    } else {
      setFormData({
        ...defaultFormData,
        classTitle: initialData.classTitle || "",
        assignedInstructor:
          initialData.assignedInstructor?._id ||
          initialData.assignedInstructor ||
          "",
        assignedRoom:
          initialData.assignedRoom?._id || initialData.assignedRoom || "",
        recurrenceType: initialData.recurrenceType || "none",
        seriesStartDate: format(
          new Date(initialData.seriesStartDate),
          "yyyy-MM-dd",
        ),
        seriesEndDate: initialData.seriesEndDate
          ? format(new Date(initialData.seriesEndDate), "yyyy-MM-dd")
          : "",
        selectedWeekdays: initialData.selectedWeekdays || [],
        selectedMonthDays: initialData.selectedMonthDays || [],
        dailyTimeSlots:
          initialData.dailyTimeSlots?.length > 0
            ? initialData.dailyTimeSlots
            : [{ startTime24h: "09:00", endTime24h: "10:00" }],
        manuallyChosenDates: initialData.manuallyChosenDates || [],
        customMode:
          initialData.manuallyChosenDates?.length > 0 ? "manual" : "pattern",
        repeatEveryXWeeksOrDays: initialData.repeatEveryXWeeksOrDays || 1,
      })
    }
  }, [isOpen, isEditMode, initialData, editTarget])

  // Load instructors/rooms
  useEffect(() => {
    if (!isOpen) return

    const loadData = async () => {
      try {
        const [instRes, roomRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/instructors`),
          axios.get(`${API_BASE_URL}/rooms/physical`),
        ])
        setMeta({
          instructors: instRes.data.data || [],
          rooms: roomRes.data.data || [],
        })
      } catch (err) {
        toast.error("Failed to load instructors/rooms")
      }
    }
    loadData()
  }, [isOpen])

  // Handle Esc key to close modal
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !loading) {
        e.preventDefault()
        onClose()
      }
    },
    [isOpen, loading, onClose],
  )

  useEffect(() => {
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown)
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [isOpen, handleKeyDown])

  // Form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    console.log("Submitting form with data:", JSON.stringify(formData, null, 2))

    try {
      if (isEditMode && seriesId) {
        if (editTarget === "single") {
          const sessionId = initialData?.editSessionId
          const timeSlot = formData.dailyTimeSlots[0]

          const newStart = `${formData.seriesStartDate}T${timeSlot.startTime24h}:00`
          const newEnd = `${formData.seriesStartDate}T${timeSlot.endTime24h}:00`

          const payload = {
            classTitle: formData.classTitle,
            assignedInstructor: formData.assignedInstructor,
            assignedRoom: formData.assignedRoom,
            newStart,
            newEnd,
            reason: "Rescheduled and detached from series",
          }

          await axios.patch(
            `${API_BASE_URL}/classes/${seriesId}/instances/${sessionId}`,
            payload,
          )
          toast.success("Session detached and updated")
        } else {
          await axios.put(`${API_BASE_URL}/classes/${seriesId}`, formData)
          toast.success("Series updated")
        }
      } else {
        await axios.post(`${API_BASE_URL}/classes`, formData)
        toast.success("New series scheduled")
      }

      // Reset form after success
      setFormData({ ...defaultFormData })

      onSuccess()
      onClose()
    } catch (err: any) {
      const msg = err.response?.data?.message || "An error occurred"
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-[2.5rem] w-full max-w-2xl max-h-[92vh] overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              {isEditMode
                ? editTarget === "single"
                  ? "Edit Individual Session"
                  : "Edit Series"
                : "New Schedule"}
            </h2>
            {editTarget === "single" && (
              <p className="text-xs font-bold text-amber-500 uppercase tracking-tighter mt-1">
                Note: Saving will make this class independent from the series.
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
            aria-label="Close modal"
          >
            <X size={24} className="text-slate-400" />
          </button>
        </div>
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar"
        >
          <BasicInfoSection
            formData={formData}
            setFormData={setFormData}
            meta={meta}
          />

          {editTarget === "entire" && (
            <div className="space-y-8 pt-4 border-t border-slate-50">
              {/* RecurrenceSection now includes dates */}
              <RecurrenceSection
                formData={formData}
                setFormData={setFormData}
              />

              {formData.recurrenceType === "custom" &&
                formData.customMode === "manual" && (
                  <CustomManualSection
                    formData={formData}
                    setFormData={setFormData}
                  />
                )}

              {(formData.recurrenceType === "weekly" ||
                formData.recurrenceType === "monthly" ||
                (formData.recurrenceType === "custom" &&
                  formData.customMode === "pattern")) && (
                <CustomPatternSection
                  formData={formData}
                  setFormData={setFormData}
                />
              )}
            </div>
          )}

          {/* Time Slots (no date inputs here anymore) */}
          <TimeSlotsSection
            formData={formData}
            setFormData={setFormData}
            allowMultiple={editTarget === "entire"}
          />

          <SubmitActions
            loading={loading}
            onClose={onClose}
            isEditMode={isEditMode}
          />
        </form>
      </div>
    </div>
  )
}
