import React, { useState, useEffect } from "react"
import axios from "axios"
import { X, Plus, Trash2, Clock, AlertCircle, ArrowRight } from "lucide-react"
import { format, addDays, addMonths } from "date-fns"
import { toast } from "sonner"

// Real multi-date picker
import DatePicker from "react-multi-date-picker"
import "react-multi-date-picker/styles/colors/teal.css" // optional nice theme

interface Props {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

const CreateClassModal = ({ isOpen, onClose, onSuccess }: Props) => {
  const [meta, setMeta] = useState({ instructors: [], rooms: [] })
  const [loading, setLoading] = useState(false)

  const [formData, setFormData] = useState({
    classTitle: "",
    assignedInstructor: "",
    assignedRoom: "",
    recurrenceType: "none",
    seriesStartDate: format(new Date(), "yyyy-MM-dd"),
    seriesEndDate: "",
    selectedWeekdays: [] as number[],
    selectedMonthDays: [] as number[],
    dailyTimeSlots: [{ startTime24h: "09:00", endTime24h: "10:00" }],
    manuallyChosenDates: [] as string[], // only filled & sent in manual mode
    customMode: "manual" as "manual" | "pattern", // local UI toggle state
    repeatEveryXWeeksOrDays: 1,
  })

  // Load instructors & rooms once when modal opens
  useEffect(() => {
    if (isOpen) {
      axios
        .get("http://localhost:3001/api/instructors")
        .then((r) => setMeta((p) => ({ ...p, instructors: r.data.data })))
      axios
        .get("http://localhost:3001/api/rooms/physical")
        .then((r) => setMeta((p) => ({ ...p, rooms: r.data.data })))
    }
  }, [isOpen])

  // Auto-suggest end date & defaults when recurrence changes
  useEffect(() => {
    if (!formData.seriesStartDate) return
    const start = new Date(formData.seriesStartDate)

    setFormData((prev) => {
      let update: any = {}
      if (prev.recurrenceType === "weekly") {
        update.seriesEndDate = format(
          addDays(start, 7 * (prev.repeatEveryXWeeksOrDays || 1)),
          "yyyy-MM-dd",
        )
        if (prev.selectedWeekdays.length === 0)
          update.selectedWeekdays = [start.getDay()]
      } else if (prev.recurrenceType === "monthly") {
        update.seriesEndDate = format(addMonths(start, 1), "yyyy-MM-dd")
        if (prev.selectedMonthDays.length === 0)
          update.selectedMonthDays = [start.getDate()]
      } else if (prev.recurrenceType === "daily") {
        update.seriesEndDate = format(addDays(start, 5), "yyyy-MM-dd")
      }
      return { ...prev, ...update }
    })
  }, [formData.recurrenceType, formData.seriesStartDate])

  // IMPORTANT: When customMode changes → clear data from the other mode
  useEffect(() => {
    if (formData.recurrenceType !== "custom") return

    setFormData((prev) => {
      if (prev.customMode === "manual") {
        // Clear pattern-related data when switching to manual
        return {
          ...prev,
          selectedWeekdays: [],
          repeatEveryXWeeksOrDays: 1,
          // keep manuallyChosenDates – that's the point of manual mode
        }
      } else {
        // Clear manual dates when switching to pattern
        return {
          ...prev,
          manuallyChosenDates: [],
          // keep pattern fields
        }
      }
    })
  }, [formData.customMode, formData.recurrenceType])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate time slots: end must be after start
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

    // Custom pattern needs both dates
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

    console.log("Submitting payload:", JSON.stringify(formData, null, 2))

    try {
      // Prepare clean payload for backend
      const payload = {
        ...formData,
        // Only include manual dates if in manual mode
        manuallyChosenDates:
          formData.customMode === "manual" ? formData.manuallyChosenDates : [],
        // Remove local-only field – backend doesn't need it
        customMode: undefined,
      }

      await axios.post("http://localhost:3001/api/classes", payload)
      toast.success("Class series created successfully!")
      onSuccess()
      onClose()
    } catch (err: any) {
      const msg =
        err.response?.data?.message || err.message || "Failed to create series"
      toast.error("Error", { description: msg, duration: 6000 })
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

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-8 space-y-10"
        >
          {/* Basic Info */}
          <section className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Class Title
              </label>
              <input
                required
                value={formData.classTitle}
                onChange={(e) =>
                  setFormData({ ...formData, classTitle: e.target.value })
                }
                className="w-full px-5 py-3.5 rounded-2xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200/50 outline-none font-medium transition-all"
                placeholder="e.g. Advanced Yoga Flow"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Instructor
                </label>
                <select
                  required
                  value={formData.assignedInstructor}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      assignedInstructor: e.target.value,
                    })
                  }
                  className="w-full px-5 py-3.5 rounded-2xl border border-slate-200 bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200/50 outline-none font-medium"
                >
                  <option value="">Choose instructor</option>
                  {meta.instructors.map((i: any) => (
                    <option key={i._id} value={i._id}>
                      {i.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Room
                </label>
                <select
                  required
                  value={formData.assignedRoom}
                  onChange={(e) =>
                    setFormData({ ...formData, assignedRoom: e.target.value })
                  }
                  className="w-full px-5 py-3.5 rounded-2xl border border-slate-200 bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200/50 outline-none font-medium"
                >
                  <option value="">Choose room</option>
                  {meta.rooms.map((r: any) => (
                    <option key={r._id} value={r._id}>
                      {r.roomName || r.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Recurrence Section */}
          <section className="bg-slate-50/70 p-7 rounded-3xl border border-slate-200 space-y-7">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-3">
                Recurrence
              </label>
              <div className="flex flex-wrap gap-2">
                {["none", "daily", "weekly", "monthly", "custom"].map(
                  (type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, recurrenceType: type })
                      }
                      className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                        formData.recurrenceType === type
                          ? "bg-indigo-600 text-white shadow-md"
                          : "bg-white border border-slate-200 text-slate-600 hover:border-indigo-300"
                      }`}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </button>
                  ),
                )}
              </div>
            </div>

            {/* Start & End Dates */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Starts
                </label>
                <input
                  type="date"
                  required
                  value={formData.seriesStartDate}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      seriesStartDate: e.target.value,
                    })
                  }
                  className="w-full px-5 py-3.5 rounded-2xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200/50 font-medium"
                />
              </div>

              {/* End date hidden for none and custom-manual */}
              {formData.recurrenceType !== "none" &&
                !(
                  formData.recurrenceType === "custom" &&
                  formData.customMode === "manual"
                ) && (
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Ends
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.seriesEndDate}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          seriesEndDate: e.target.value,
                        })
                      }
                      className="w-full px-5 py-3.5 rounded-2xl border border-indigo-300 bg-indigo-50/30 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-200/50 font-medium text-indigo-700"
                    />
                  </div>
                )}
            </div>

            {/* Custom toggle – only shown when Custom is selected */}
            {formData.recurrenceType === "custom" && (
              <div className="mt-6 bg-white p-5 rounded-2xl border border-slate-200">
                <label className="block text-sm font-semibold text-slate-700 mb-4">
                  Custom series type
                </label>
                <div className="flex flex-col sm:flex-row gap-6">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      checked={formData.customMode === "manual"}
                      onChange={() =>
                        setFormData({ ...formData, customMode: "manual" })
                      }
                      className="w-5 h-5 accent-indigo-600"
                    />
                    <span>Pick specific dates only</span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      checked={formData.customMode === "pattern"}
                      onChange={() =>
                        setFormData({ ...formData, customMode: "pattern" })
                      }
                      className="w-5 h-5 accent-indigo-600"
                    />
                    <span>Repeat with pattern (interval + days)</span>
                  </label>
                </div>
              </div>
            )}

            {/* Pattern mode fields – shown for weekly OR custom pattern */}
            {(formData.recurrenceType === "weekly" ||
              (formData.recurrenceType === "custom" &&
                formData.customMode === "pattern")) && (
              <div className="space-y-6 mt-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Repeat every
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min="1"
                      value={formData.repeatEveryXWeeksOrDays}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          repeatEveryXWeeksOrDays: Math.max(
                            1,
                            Number(e.target.value) || 1,
                          ),
                        })
                      }
                      className="w-20 px-4 py-2 rounded-xl border border-slate-200 text-center font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200/50"
                    />
                    <span className="text-slate-600">weeks</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">
                    On these weekdays
                  </label>
                  <div className="flex gap-2 flex-wrap">
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                      (day, i) => (
                        <button
                          key={day}
                          type="button"
                          onClick={() => {
                            const exists = formData.selectedWeekdays.includes(i)
                            setFormData({
                              ...formData,
                              selectedWeekdays: exists
                                ? formData.selectedWeekdays.filter(
                                    (d) => d !== i,
                                  )
                                : [...formData.selectedWeekdays, i],
                            })
                          }}
                          className={`w-11 h-11 rounded-xl font-semibold text-sm transition-all ${
                            formData.selectedWeekdays.includes(i)
                              ? "bg-indigo-600 text-white shadow-md"
                              : "bg-white border border-slate-200 hover:border-indigo-300 text-slate-600"
                          }`}
                        >
                          {day.slice(0, 3)}
                        </button>
                      ),
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Manual mode: real multi-date picker */}
            {formData.recurrenceType === "custom" &&
              formData.customMode === "manual" && (
                <div className="mt-6 space-y-4">
                  <label className="block text-sm font-semibold text-slate-700 mb-3">
                    Select specific dates
                  </label>

                  <DatePicker
                    multiple
                    value={formData.manuallyChosenDates.map((d) => new Date(d))}
                    onChange={(dates: any[]) => {
                      // react-multi-date-picker gives DateObject[]
                      const formatted = (dates || [])
                        .filter((d) => d && typeof d.toDate === "function")
                        .map((d) => {
                          const jsDate = d.toDate()
                          return format(jsDate, "yyyy-MM-dd")
                        })
                        .sort()
                      setFormData({
                        ...formData,
                        manuallyChosenDates: formatted,
                      })
                    }}
                    format="YYYY-MM-DD"
                    placeholder="Click to select multiple dates..."
                    numberOfMonths={2}
                    showOtherDays
                    minDate={new Date()} // no past dates
                    containerStyle={{ width: "100%" }}
                    inputClass="w-full px-5 py-3.5 rounded-2xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200/50 font-medium outline-none cursor-pointer"
                    className="teal"
                  />

                  {/* Show selected dates */}
                  {formData.manuallyChosenDates.length > 0 && (
                    <div className="mt-4">
                      <p className="text-sm text-slate-600 mb-2 font-medium">
                        Selected ({formData.manuallyChosenDates.length}):
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {formData.manuallyChosenDates.map((date) => (
                          <div
                            key={date}
                            className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg border border-indigo-200 text-sm"
                          >
                            {format(new Date(date), "MMM d, yyyy")}
                            <button
                              type="button"
                              onClick={() =>
                                setFormData({
                                  ...formData,
                                  manuallyChosenDates:
                                    formData.manuallyChosenDates.filter(
                                      (d) => d !== date,
                                    ),
                                })
                              }
                              className="text-rose-500 hover:text-rose-700 ml-1"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {formData.manuallyChosenDates.length === 0 && (
                    <p className="text-sm text-slate-500 italic">
                      No dates selected yet — click inside the box above to pick
                      multiple dates.
                    </p>
                  )}
                </div>
              )}

            {/* Monthly picker */}
            {formData.recurrenceType === "monthly" && (
              <div className="mt-6">
                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  Days of month
                </label>
                <div className="grid grid-cols-7 gap-2 max-h-64 overflow-y-auto pr-2">
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => {
                        const exists = formData.selectedMonthDays.includes(d)
                        setFormData({
                          ...formData,
                          selectedMonthDays: exists
                            ? formData.selectedMonthDays.filter((x) => x !== d)
                            : [...formData.selectedMonthDays, d],
                        })
                      }}
                      className={`aspect-square rounded-xl text-sm font-medium transition-all ${
                        formData.selectedMonthDays.includes(d)
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "hover:bg-indigo-50 border border-slate-200 text-slate-600"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Time Slots */}
          <section className="space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2.5">
                <Clock size={18} className="text-indigo-600" />
                Time Slots
              </h3>
              <button
                type="button"
                onClick={() =>
                  setFormData({
                    ...formData,
                    dailyTimeSlots: [
                      ...formData.dailyTimeSlots,
                      { startTime24h: "09:00", endTime24h: "10:00" },
                    ],
                  })
                }
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1.5"
              >
                <Plus size={16} /> Add slot
              </button>
            </div>

            <div className="space-y-4">
              {formData.dailyTimeSlots.map((slot, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100"
                >
                  <input
                    type="time"
                    value={slot.startTime24h}
                    onChange={(e) => {
                      const s = [...formData.dailyTimeSlots]
                      s[i].startTime24h = e.target.value
                      setFormData({ ...formData, dailyTimeSlots: s })
                    }}
                    className="flex-1 px-4 py-3 rounded-xl bg-white border border-slate-200 font-medium"
                  />
                  <span className="text-slate-400">–</span>
                  <input
                    type="time"
                    value={slot.endTime24h}
                    onChange={(e) => {
                      const s = [...formData.dailyTimeSlots]
                      s[i].endTime24h = e.target.value
                      setFormData({ ...formData, dailyTimeSlots: s })
                    }}
                    className="flex-1 px-4 py-3 rounded-xl bg-white border border-slate-200 font-medium"
                  />
                  {formData.dailyTimeSlots.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          dailyTimeSlots: formData.dailyTimeSlots.filter(
                            (_, idx) => idx !== i,
                          ),
                        })
                      }
                      className="p-2.5 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Submit */}
          <div className="flex gap-4 pt-6 border-t border-slate-100 mt-8">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-4 px-6 border border-slate-300 rounded-2xl font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`flex-1 py-4 px-6 bg-indigo-600 text-white rounded-2xl font-semibold shadow-lg shadow-indigo-200/40 hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-200/50 transition-all flex items-center justify-center gap-2 ${
                loading ? "opacity-70 cursor-not-allowed" : ""
              }`}
            >
              {loading ? (
                <>Validating…</>
              ) : (
                <>
                  Create Series <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreateClassModal
