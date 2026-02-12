// src/components/CreateClassModal/CustomManualSection.tsx
import React from "react"
import DatePicker from "react-multi-date-picker"
import "react-multi-date-picker/styles/colors/teal.css"
import { Trash2 } from "lucide-react"
import { format } from "date-fns"

interface CustomManualSectionProps {
  formData: any
  setFormData: React.Dispatch<React.SetStateAction<any>>
}

export default function CustomManualSection({
  formData,
  setFormData,
}: CustomManualSectionProps) {
  return (
    <section className="mt-6 space-y-4">
      <label className="block text-sm font-semibold text-slate-700 mb-3">
        Select specific dates
      </label>

      <DatePicker
        multiple
        value={formData.manuallyChosenDates.map((d: string) => new Date(d))}
        onChange={(dates: any[]) => {
          const formatted = (dates || [])
            .filter((d) => d && typeof d.toDate === "function")
            .map((d) => format(d.toDate(), "yyyy-MM-dd"))
            .sort()
          setFormData({ ...formData, manuallyChosenDates: formatted })
        }}
        format="YYYY-MM-DD"
        placeholder="Click to select multiple dates..."
        numberOfMonths={2}
        showOtherDays
        minDate={new Date()}
        containerStyle={{ width: "100%" }}
        inputClass="w-full px-5 py-3.5 rounded-2xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200/50 font-medium outline-none cursor-pointer"
        className="teal"
      />

      {/* Selected dates list */}
      {formData.manuallyChosenDates.length > 0 && (
        <div className="mt-4">
          <p className="text-sm text-slate-600 mb-2 font-medium">
            Selected ({formData.manuallyChosenDates.length}):
          </p>
          <div className="flex flex-wrap gap-2">
            {formData.manuallyChosenDates.map((date: string) => (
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
                      manuallyChosenDates: formData.manuallyChosenDates.filter(
                        (d: string) => d !== date,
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
          No dates selected yet — click inside the box above to pick multiple
          dates.
        </p>
      )}
    </section>
  )
}
