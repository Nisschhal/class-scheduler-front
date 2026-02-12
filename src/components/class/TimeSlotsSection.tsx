// src/components/CreateClassModal/TimeSlotsSection.tsx
import React from "react"
import { Clock, Plus, Trash2 } from "lucide-react"

interface TimeSlotsSectionProps {
  formData: any
  setFormData: React.Dispatch<React.SetStateAction<any>>
}

export default function TimeSlotsSection({
  formData,
  setFormData,
}: TimeSlotsSectionProps) {
  const addTimeSlot = () => {
    setFormData({
      ...formData,
      dailyTimeSlots: [
        ...formData.dailyTimeSlots,
        { startTime24h: "09:00", endTime24h: "10:00" },
      ],
    })
  }

  const removeTimeSlot = (index: number) => {
    setFormData({
      ...formData,
      dailyTimeSlots: formData.dailyTimeSlots.filter(
        (_: any, i: number) => i !== index,
      ),
    })
  }

  const updateTimeSlot = (
    index: number,
    field: "startTime24h" | "endTime24h",
    value: string,
  ) => {
    const updated = [...formData.dailyTimeSlots]
    updated[index][field] = value
    setFormData({ ...formData, dailyTimeSlots: updated })
  }

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2.5">
          <Clock size={18} className="text-indigo-600" />
          Time Slots
        </h3>
        <button
          type="button"
          onClick={addTimeSlot}
          className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1.5"
        >
          <Plus size={16} /> Add slot
        </button>
      </div>

      <div className="space-y-4">
        {formData.dailyTimeSlots.map((slot: any, i: number) => (
          <div
            key={i}
            className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100"
          >
            <input
              type="time"
              value={slot.startTime24h}
              onChange={(e) =>
                updateTimeSlot(i, "startTime24h", e.target.value)
              }
              className="flex-1 px-4 py-3 rounded-xl bg-white border border-slate-200 font-medium"
            />
            <span className="text-slate-400">–</span>
            <input
              type="time"
              value={slot.endTime24h}
              onChange={(e) => updateTimeSlot(i, "endTime24h", e.target.value)}
              className="flex-1 px-4 py-3 rounded-xl bg-white border border-slate-200 font-medium"
            />
            {formData.dailyTimeSlots.length > 1 && (
              <button
                type="button"
                onClick={() => removeTimeSlot(i)}
                className="p-2.5 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
              >
                <Trash2 size={18} />
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
