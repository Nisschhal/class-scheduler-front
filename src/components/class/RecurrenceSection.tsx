import React from "react"
import { addDays } from "date-fns"

interface RecurrenceSectionProps {
  formData: any
  setFormData: React.Dispatch<React.SetStateAction<any>>
}

export default function RecurrenceSection({
  formData,
  setFormData,
}: RecurrenceSectionProps) {
  // Helper to get suggested minimum end date
  const getSuggestedEnd = (start: string) => {
    if (!start) return ""
    const startDate = new Date(start)

    if (formData.recurrenceType === "daily") {
      return addDays(startDate, 4).toISOString().split("T")[0] // 5 days total
    }
    if (
      formData.recurrenceType === "weekly" ||
      (formData.recurrenceType === "custom" &&
        formData.customMode === "pattern")
    ) {
      return addDays(startDate, 28).toISOString().split("T")[0] // ~4 weeks
    }
    if (formData.recurrenceType === "monthly") {
      return addDays(startDate, 90).toISOString().split("T")[0] // ~3 months
    }
    return ""
  }

  const suggestedEnd = getSuggestedEnd(formData.seriesStartDate)

  return (
    <section className="bg-slate-50/70 p-7 rounded-3xl border border-slate-200 space-y-7">
      {/* Recurrence Type Buttons */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-3">
          Recurrence
        </label>
        <div className="flex flex-wrap gap-2">
          {["none", "daily", "weekly", "monthly", "custom"].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setFormData({ ...formData, recurrenceType: type })}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                formData.recurrenceType === type
                  ? "bg-indigo-600 text-white shadow-md"
                  : "bg-white border border-slate-200 text-slate-600 hover:border-indigo-300"
              }`}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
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
              setFormData({ ...formData, seriesStartDate: e.target.value })
            }
            min={new Date().toISOString().split("T")[0]} // optional: no past
            className="w-full px-5 py-3.5 rounded-2xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200/50 font-medium"
          />
        </div>

        {/* End date: hide for "none" and custom-manual */}
        {formData.recurrenceType !== "none" &&
          !(
            formData.recurrenceType === "custom" &&
            formData.customMode === "manual"
          ) && (
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Ends (optional)
              </label>
              <input
                type="date"
                value={formData.seriesEndDate}
                onChange={(e) =>
                  setFormData({ ...formData, seriesEndDate: e.target.value })
                }
                min={formData.seriesStartDate || ""}
                className="w-full px-5 py-3.5 rounded-2xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200/50 font-medium"
              />
            </div>
          )}
      </div>

      {/* Helper text for recommended range */}
      {formData.seriesStartDate && formData.recurrenceType !== "none" && (
        <p className="text-xs text-slate-500">
          {formData.recurrenceType === "daily"
            ? "Default range: 5 days (today + 4 more days)"
            : formData.recurrenceType === "weekly" ||
                (formData.recurrenceType === "custom" &&
                  formData.customMode === "pattern")
              ? "Recommended: at least 4 weeks for weekly pattern"
              : formData.recurrenceType === "monthly"
                ? "Recommended: at least 3 months for monthly pattern"
                : ""}
          {suggestedEnd && formData.seriesEndDate === "" && (
            <button
              type="button"
              onClick={() =>
                setFormData({ ...formData, seriesEndDate: suggestedEnd })
              }
              className="ml-2 text-indigo-600 hover:underline text-xs font-medium"
            >
              Apply suggested end date
            </button>
          )}
        </p>
      )}

      {/* Custom Mode Toggle */}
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
    </section>
  )
}
