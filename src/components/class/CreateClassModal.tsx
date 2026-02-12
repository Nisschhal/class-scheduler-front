import React, { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { X } from "lucide-react"
import { format, parseISO } from "date-fns"

// ── Sub-components ───────────────────────────────────────────────────────────
import BasicInfoSection from "./BasicInfoSection"
import RecurrenceSection from "./RecurrenceSection"
import CustomManualSection from "./CustomManualSection"
import CustomPatternSection from "./CustomPatternSection"
import TimeSlotsSection from "./TimeSlotsSection"
import SubmitActions from "./SubmitActions"

// ── Types ────────────────────────────────────────────────────────────────────
interface CreateClassModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  isEditMode?: boolean
  initialData?: any
  editTarget?: "single" | "entire"
  seriesId?: string
}

const API_URL = "http://localhost:3001/api"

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

  // Sync form with initial data
  useEffect(() => {
    if (!isOpen) {
      setFormData({
        classTitle: "",
        assignedInstructor: "",
        assignedRoom: "",
        recurrenceType: "none",
        seriesStartDate: new Date().toISOString().split("T")[0],
        seriesEndDate: "",
        selectedWeekdays: [],
        selectedMonthDays: [],
        dailyTimeSlots: [{ startTime24h: "09:00", endTime24h: "10:00" }],
        manuallyChosenDates: [],
        customMode: "manual",
        repeatEveryXWeeksOrDays: 1,
      })
      return
    }

    if (isEditMode && initialData) {
      const baseData = {
        classTitle: initialData.classTitle || "",
        assignedInstructor:
          initialData.assignedInstructor?._id ||
          initialData.assignedInstructor ||
          "",
        assignedRoom:
          initialData.assignedRoom?._id || initialData.assignedRoom || "",
        recurrenceType: initialData.recurrenceType || "none",
        seriesStartDate: initialData.seriesStartDate
          ? new Date(initialData.seriesStartDate).toISOString().split("T")[0]
          : new Date().toISOString().split("T")[0],
        seriesEndDate: initialData.seriesEndDate
          ? new Date(initialData.seriesEndDate).toISOString().split("T")[0]
          : "",
        selectedWeekdays: initialData.selectedWeekdays || [],
        selectedMonthDays: initialData.selectedMonthDays || [],
        dailyTimeSlots:
          initialData.dailyTimeSlots?.length > 0
            ? initialData.dailyTimeSlots
            : [{ startTime24h: "09:00", endTime24h: "10:00" }],
        manuallyChosenDates: initialData.manuallyChosenDates || [],
        customMode: (initialData.manuallyChosenDates?.length > 0
          ? "manual"
          : "pattern") as "manual" | "pattern",
        repeatEveryXWeeksOrDays: initialData.repeatEveryXWeeksOrDays || 1,
      }

      if (editTarget === "single" && initialData.dailyTimeSlots) {
        baseData.dailyTimeSlots = initialData.dailyTimeSlots
      }

      setFormData(baseData)
    }
  }, [isOpen, isEditMode, initialData, editTarget])

  // Load instructors & rooms
  useEffect(() => {
    if (!isOpen) return

    const loadData = async () => {
      try {
        const [instRes, roomRes] = await Promise.all([
          axios.get(`${API_URL}/instructors`),
          axios.get(`${API_URL}/rooms/physical`),
        ])
        setMeta({
          instructors: instRes.data.data || [],
          rooms: roomRes.data.data || [],
        })
      } catch (err) {
        console.error("Failed to load metadata:", err)
        toast.error("Could not load instructors or rooms")
      }
    }

    loadData()
  }, [isOpen])

  // Auto-suggest end date
  useEffect(() => {
    if (!formData.seriesStartDate || isEditMode) return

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
  }, [formData.recurrenceType, formData.seriesStartDate, isEditMode])

  // Clear irrelevant fields
  useEffect(() => {
    if (formData.recurrenceType !== "custom" || isEditMode) return

    setFormData((prev) => {
      if (prev.customMode === "manual") {
        return { ...prev, selectedWeekdays: [], repeatEveryXWeeksOrDays: 1 }
      } else {
        return { ...prev, manuallyChosenDates: [] }
      }
    })
  }, [formData.customMode, formData.recurrenceType, isEditMode])

  // ── FIXED submit handler ───────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const invalidSlots = formData.dailyTimeSlots.filter((slot) => {
      const [sH, sM] = slot.startTime24h.split(":").map(Number)
      const [eH, eM] = slot.endTime24h.split(":").map(Number)
      return eH * 60 + eM <= sH * 60 + sM
    })

    if (invalidSlots.length > 0) {
      toast.error("Invalid time slot", {
        description: "End time must be after start time in every slot.",
      })
      return
    }

    setLoading(true)

    try {
      const payload = {
        ...formData,
        manuallyChosenDates:
          formData.customMode === "manual" ? formData.manuallyChosenDates : [],
        customMode: undefined,
      }

      if (isEditMode && seriesId) {
        if (editTarget === "single") {
          // ── SINGLE INSTANCE EDIT ──────────────────────────────────────────────
          const sessionId = initialData?.editSessionId

          if (!sessionId) {
            throw new Error("Cannot update single instance: missing session ID")
          }

          const startTime = formData.dailyTimeSlots[0]?.startTime24h
          const endTime = formData.dailyTimeSlots[0]?.endTime24h

          if (!startTime || !endTime) {
            throw new Error("Missing time information for update")
          }

          const originalStart = initialData?.editSessionStart

          if (!originalStart) {
            throw new Error(
              "Missing original session start time – please try again",
            )
          }

          const baseDate = format(parseISO(originalStart), "yyyy-MM-dd")

          const newStart = `${baseDate}T${startTime}:00`
          const newEnd = `${baseDate}T${endTime}:00`

          console.log("Sending PATCH request:", {
            url: `${API_URL}/classes/${seriesId}/instances/${sessionId}`,
            body: { newStart, newEnd, reason: "Updated via UI" },
          })

          await axios.patch(
            `${API_URL}/classes/${seriesId}/instances/${sessionId}`,
            {
              newStart,
              newEnd,
              reason: "Updated via UI",
            },
          )

          toast.success("Occurrence updated!")
        } else {
          // Entire series edit
          await axios.put(`${API_URL}/classes/${seriesId}`, payload)
          toast.success("Entire series updated!")
        }
      } else {
        // Create new
        await axios.post(`${API_URL}/classes`, payload)
        toast.success("Class series created successfully!")
      }

      onSuccess()
      onClose()
    } catch (err: any) {
      console.error("Submit failed:", err)
      toast.error("Operation failed", {
        description:
          err.response?.data?.message || err.message || "Unknown error",
      })
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[92vh] overflow-hidden shadow-2xl border border-slate-200/70 flex flex-col">
        {/* Header */}
        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-gradient-to-b from-slate-50 to-white">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              {isEditMode ? "Edit Class Series" : "Create Class Series"}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {isEditMode
                ? `Modifying ${editTarget === "single" ? "this occurrence" : "entire series"}`
                : "Set up single or recurring sessions"}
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

        {/* Form */}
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
