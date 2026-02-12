// src/components/CreateClassModal/CreateClassModal.tsx
import React, { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import BasicInfoSection from "./BasicInfoSection"
import RecurrenceSection from "./RecurrenceSection"
import CustomManualSection from "./CustomManualSection"
import CustomPatternSection from "./CustomPatternSection"
import TimeSlotsSection from "./TimeSlotsSection"
import SubmitActions from "./SubmitActions"
import { X } from "lucide-react"

// ── Types ────────────────────────────────────────────────────────────────────
interface CreateClassModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

// ── Main Modal Component ─────────────────────────────────────────────────────
export default function CreateClassModal({
  isOpen,
  onClose,
  onSuccess,
}: CreateClassModalProps) {
  // ── Form state (shared across sub-components) ──────────────────────────────
  const [meta, setMeta] = useState({ instructors: [], rooms: [] })
  const [loading, setLoading] = useState(false)

  const [formData, setFormData] = useState({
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
  })

  // Load dropdown data once when modal opens
  useEffect(() => {
    if (!isOpen) return

    const loadData = async () => {
      try {
        const [instRes, roomRes] = await Promise.all([
          axios.get("http://localhost:3001/api/instructors"),
          axios.get("http://localhost:3001/api/rooms/physical"),
        ])
        setMeta({
          instructors: instRes.data.data || [],
          rooms: roomRes.data.data || [],
        })
      } catch (err) {
        console.error("Failed to load metadata:", err)
      }
    }

    loadData()
  }, [isOpen])

  // Auto-suggest end date when recurrence or start date changes
  useEffect(() => {
    if (!formData.seriesStartDate) return
    const start = new Date(formData.seriesStartDate)

    setFormData((prev) => {
      let update: any = {}
      if (prev.recurrenceType === "weekly") {
        update.seriesEndDate = new Date(
          start.getTime() +
            7 * 24 * 60 * 60 * 1000 * (prev.repeatEveryXWeeksOrDays || 1),
        )
          .toISOString()
          .split("T")[0]
        if (prev.selectedWeekdays.length === 0)
          update.selectedWeekdays = [start.getDay()]
      } else if (prev.recurrenceType === "monthly") {
        const nextMonth = new Date(start)
        nextMonth.setMonth(start.getMonth() + 1)
        update.seriesEndDate = nextMonth.toISOString().split("T")[0]
        if (prev.selectedMonthDays.length === 0)
          update.selectedMonthDays = [start.getDate()]
      } else if (prev.recurrenceType === "daily") {
        update.seriesEndDate = new Date(
          start.getTime() + 5 * 24 * 60 * 60 * 1000,
        )
          .toISOString()
          .split("T")[0]
      }
      return { ...prev, ...update }
    })
  }, [formData.recurrenceType, formData.seriesStartDate])

  // Clear irrelevant fields when custom mode changes
  useEffect(() => {
    if (formData.recurrenceType !== "custom") return

    setFormData((prev) => {
      if (prev.customMode === "manual") {
        return {
          ...prev,
          selectedWeekdays: [],
          repeatEveryXWeeksOrDays: 1,
        }
      } else {
        return {
          ...prev,
          manuallyChosenDates: [],
        }
      }
    })
  }, [formData.customMode, formData.recurrenceType])

  // ── Form submission logic ──────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate time slots
    const invalidSlots = formData.dailyTimeSlots.filter((slot) => {
      const [sH, sM] = slot.startTime24h.split(":").map(Number)
      const [eH, eM] = slot.endTime24h.split(":").map(Number)
      return eH * 60 + eM <= sH * 60 + sM
    })

    if (invalidSlots.length > 0) {
      toast.error("Invalid time slot", {
        description: "End time must be after start time in every slot.",
        duration: 5000,
      })
      return
    }

    // Custom pattern validation
    if (
      formData.recurrenceType === "custom" &&
      formData.customMode === "pattern"
    ) {
      if (!formData.seriesStartDate || !formData.seriesEndDate) {
        toast.error("Missing dates", {
          description: "Custom pattern requires both start and end dates.",
          duration: 5000,
        })
        return
      }
    }

    setLoading(true)

    try {
      const payload = {
        ...formData,
        manuallyChosenDates:
          formData.customMode === "manual" ? formData.manuallyChosenDates : [],
        customMode: undefined, // not sent to backend
      }

      await axios.post("http://localhost:3001/api/classes", payload)
      toast.success("Class series created successfully!")
      onSuccess()
      onClose()
    } catch (err: any) {
      toast.error("Failed to create series", {
        description: err.response?.data?.message || err.message,
        duration: 6000,
      })
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[92vh] overflow-hidden shadow-2xl border border-slate-200/70 flex flex-col">
        {/* Header – consistent across modals */}
        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-gradient-to-b from-slate-50 to-white">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              Create Class Series
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Set up single or recurring sessions
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 hover:bg-slate-100 rounded-full transition-colors"
            aria-label="Close"
          >
            <X size={22} className="text-slate-500 hover:text-slate-800" />
          </button>
        </div>

        {/* Form – delegates sections to sub-components */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-8 space-y-10"
        >
          <BasicInfoSection
            formData={formData}
            setFormData={setFormData}
            meta={meta}
          />
          <RecurrenceSection formData={formData} setFormData={setFormData} />
          {formData.recurrenceType === "custom" &&
            formData.customMode === "manual" && (
              <CustomManualSection
                formData={formData}
                setFormData={setFormData}
              />
            )}
          {(formData.recurrenceType === "weekly" ||
            (formData.recurrenceType === "custom" &&
              formData.customMode === "pattern")) && (
            <CustomPatternSection
              formData={formData}
              setFormData={setFormData}
            />
          )}
          <TimeSlotsSection formData={formData} setFormData={setFormData} />
          <SubmitActions loading={loading} onClose={onClose} />
        </form>
      </div>
    </div>
  )
}
