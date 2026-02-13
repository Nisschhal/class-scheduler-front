import React from "react"

interface CustomPatternSectionProps {
  formData: any
  setFormData: React.Dispatch<React.SetStateAction<any>>
}

export default function CustomPatternSection({
  formData,
  setFormData,
}: CustomPatternSectionProps) {
  const isMonthly = formData.recurrenceType === "monthly"
  const isWeeklyOrPattern =
    formData.recurrenceType === "weekly" ||
    (formData.recurrenceType === "custom" && formData.customMode === "pattern")

  // Dynamic max based on type
  const maxInterval = isMonthly ? 12 : 4 // Monthly: up to 12 months; Weekly/pattern: up to 4 weeks

  // Generate 1 to 31 for monthly
  const monthDays = Array.from({ length: 31 }, (_, i) => i + 1)

  return (
    <section className="space-y-6 mt-4">
      {/* Interval - show for all repeating types */}
      {(isWeeklyOrPattern || isMonthly) && (
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Repeat every
          </label>
          <div className="flex items-center gap-3">
            <input
              type="number"
              min="1"
              max={maxInterval}
              value={formData.repeatEveryXWeeksOrDays}
              onChange={(e) => {
                const val = Number(e.target.value)
                setFormData({
                  ...formData,
                  repeatEveryXWeeksOrDays: isNaN(val)
                    ? 1
                    : Math.max(1, Math.min(maxInterval, val)),
                })
              }}
              className="w-20 px-4 py-2 rounded-xl border border-slate-200 text-center font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200/50"
            />
            <span className="text-slate-600">
              {isMonthly ? "months" : "weeks"}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Maximum {maxInterval} recommended. For longer intervals, use custom
            manual dates.
          </p>
        </div>
      )}

      {/* Weekdays - only for weekly or custom pattern */}
      {isWeeklyOrPattern && (
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-3">
            On these weekdays
          </label>
          <div className="flex gap-2 flex-wrap">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, i) => (
              <button
                key={day}
                type="button"
                onClick={() => {
                  const exists = formData.selectedWeekdays.includes(i)
                  setFormData({
                    ...formData,
                    selectedWeekdays: exists
                      ? formData.selectedWeekdays.filter((d: number) => d !== i)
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
            ))}
          </div>
        </div>
      )}

      {/* Month Days - only for monthly */}
      {isMonthly && (
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-3">
            On these days of the month
          </label>
          <div className="grid grid-cols-7 gap-2">
            {monthDays.map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => {
                  const exists = formData.selectedMonthDays.includes(day)
                  setFormData({
                    ...formData,
                    selectedMonthDays: exists
                      ? formData.selectedMonthDays.filter(
                          (d: number) => d !== day,
                        )
                      : [...formData.selectedMonthDays, day],
                  })
                }}
                className={`w-11 h-11 rounded-xl font-semibold text-sm transition-all ${
                  formData.selectedMonthDays.includes(day)
                    ? "bg-indigo-600 text-white shadow-md"
                    : "bg-white border border-slate-200 hover:border-indigo-300 text-slate-600"
                }`}
              >
                {day}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-3">
            Note: For day 31, classes will fall on the last day of shorter
            months.
          </p>
        </div>
      )}
    </section>
  )
}
