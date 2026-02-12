// src/components/CreateClassModal/CustomPatternSection.tsx
import React from "react"

interface CustomPatternSectionProps {
  formData: any
  setFormData: React.Dispatch<React.SetStateAction<any>>
}

export default function CustomPatternSection({
  formData,
  setFormData,
}: CustomPatternSectionProps) {
  return (
    <section className="space-y-6 mt-4">
      {/* Interval */}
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

      {/* Weekdays */}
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
    </section>
  )
}
