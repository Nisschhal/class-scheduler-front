import React, { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { X } from "lucide-react"
import { format, parseISO } from "date-fns"

// Sub-components
import BasicInfoSection from "./BasicInfoSection"
import RecurrenceSection from "./RecurrenceSection"
import CustomManualSection from "./CustomManualSection"
import CustomPatternSection from "./CustomPatternSection"
import TimeSlotsSection from "./TimeSlotsSection"
import SubmitActions from "./SubmitActions"

interface CreateClassModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  isEditMode?: boolean
  initialData?: any // Should contain editSessionId, editSessionStart, editSessionEnd for single edits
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

  // 1. Prefill logic
  useEffect(() => {
    if (!isOpen) return

    if (isEditMode && initialData) {
      // Logic for Single Instance Detach
      if (editTarget === "single") {
        const sessionStart = parseISO(initialData.editSessionStart)
        const sessionEnd = parseISO(initialData.editSessionEnd)

        setFormData({
          classTitle: initialData.classTitle || "",
          assignedInstructor:
            initialData.assignedInstructor?._id ||
            initialData.assignedInstructor ||
            "",
          assignedRoom:
            initialData.assignedRoom?._id || initialData.assignedRoom || "",
          recurrenceType: "none", // Forced to none because we are detaching
          seriesStartDate: format(sessionStart, "yyyy-MM-dd"),
          seriesEndDate: format(sessionEnd, "yyyy-MM-dd"),
          selectedWeekdays: [],
          selectedMonthDays: [],
          // We take the specific time of this session instance
          dailyTimeSlots: [
            {
              startTime24h: format(sessionStart, "HH:mm"),
              endTime24h: format(sessionEnd, "HH:mm"),
            },
          ],
          manuallyChosenDates: [],
          customMode: "manual",
          repeatEveryXWeeksOrDays: 1,
        })
      }
      // Logic for Entire Series Update
      else {
        setFormData({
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
          dailyTimeSlots: initialData.dailyTimeSlots || [
            { startTime24h: "09:00", endTime24h: "10:00" },
          ],
          manuallyChosenDates: initialData.manuallyChosenDates || [],
          customMode:
            initialData.manuallyChosenDates?.length > 0 ? "manual" : "pattern",
          repeatEveryXWeeksOrDays: initialData.repeatEveryXWeeksOrDays || 1,
        })
      }
    }
  }, [isOpen, isEditMode, initialData, editTarget])

  // 2. Load Instructors/Rooms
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
        toast.error("Metadata load failed")
      }
    }
    loadData()
  }, [isOpen])

  // 3. Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (isEditMode && seriesId) {
        if (editTarget === "single") {
          /**
           * DETACH STRATEGY
           * Endpoint: PATCH /classes/:seriesId/instances/:sessionId
           */
          const sessionId = initialData?.editSessionId
          const timeSlot = formData.dailyTimeSlots[0] // Only one slot allowed for single instance

          // Construct ISO strings from Date + Time inputs
          const newStart = `${formData.seriesStartDate}T${timeSlot.startTime24h}:00`
          const newEnd = `${formData.seriesStartDate}T${timeSlot.endTime24h}:00`

          const detachPayload = {
            classTitle: formData.classTitle,
            assignedInstructor: formData.assignedInstructor,
            assignedRoom: formData.assignedRoom,
            newStart,
            newEnd,
            reason: "Rescheduled and detached from series",
          }

          await axios.patch(
            `${API_URL}/classes/${seriesId}/instances/${sessionId}`,
            detachPayload,
          )
          toast.success("Session detached and updated successfully")
        } else {
          // BULK UPDATE STRATEGY
          await axios.put(`${API_URL}/classes/${seriesId}`, formData)
          toast.success("Series updated")
        }
      } else {
        // CREATE STRATEGY
        await axios.post(`${API_URL}/classes`, formData)
        toast.success("New series scheduled")
      }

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
          >
            <X size={24} className="text-slate-400" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar"
        >
          {/* 1. Core Info */}
          <BasicInfoSection
            formData={formData}
            setFormData={setFormData}
            meta={meta}
          />

          {/* 2. Recurrence (HIDE if editing single instance) */}
          {editTarget === "entire" && (
            <div className="space-y-8 pt-4 border-t border-slate-50">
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
                (formData.recurrenceType === "custom" &&
                  formData.customMode === "pattern")) && (
                <CustomPatternSection
                  formData={formData}
                  setFormData={setFormData}
                />
              )}
            </div>
          )}

          {/* 3. Date Selection */}
          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
              {editTarget === "single" ? "Event Date" : "Start Date"}
            </label>
            <input
              type="date"
              className="w-full border-2 border-slate-100 p-4 rounded-2xl font-bold focus:border-indigo-500 outline-none transition-all"
              value={formData.seriesStartDate}
              onChange={(e) =>
                setFormData({ ...formData, seriesStartDate: e.target.value })
              }
            />
          </div>

          {/* 4. Time Slots (Restrict to 1 if single edit) */}
          <TimeSlotsSection
            formData={formData}
            setFormData={setFormData}
            allowMultiple={editTarget === "entire"}
          />

          {/* 5. Footer Buttons */}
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
