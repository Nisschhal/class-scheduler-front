import React from "react"
import { Clock, Plus, Trash2 } from "lucide-react"

interface TimeSlotsSectionProps {
  formData: any
  setFormData: React.Dispatch<React.SetStateAction<any>>
  allowMultiple?: boolean // If false, user cannot add or remove slots
}

export default function TimeSlotsSection({
  formData,
  setFormData,
  allowMultiple = true,
}: TimeSlotsSectionProps) {
  const addTimeSlot = () => {
    if (!allowMultiple) return
    setFormData({
      ...formData,
      dailyTimeSlots: [
        ...formData.dailyTimeSlots,
        { startTime24h: "09:00", endTime24h: "10:00" },
      ],
    })
  }

  const removeTimeSlot = (index: number) => {
    if (!allowMultiple) return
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
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2.5">
          <Clock size={14} className="text-indigo-600" />
          Time Slots
        </h3>

        {/* Hide 'Add Window' if multiple slots aren't allowed (Single Edit Mode) */}
        {allowMultiple && (
          <button
            type="button"
            onClick={addTimeSlot}
            className="text-xs font-black text-indigo-600 hover:text-indigo-800 flex items-center gap-1.5 uppercase transition-colors"
          >
            <Plus size={14} /> Add Window
          </button>
        )}
      </div>

      <div className="space-y-3">
        {formData.dailyTimeSlots.map((slot: any, i: number) => (
          <div
            key={i}
            className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border-2 border-transparent focus-within:border-indigo-100 transition-all"
          >
            <div className="flex-1">
              <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1 ml-1">
                Start
              </span>
              <input
                type="time"
                value={slot.startTime24h}
                onChange={(e) =>
                  updateTimeSlot(i, "startTime24h", e.target.value)
                }
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 font-bold text-slate-700 outline-none"
              />
            </div>

            <div className="pt-5 text-slate-300 font-bold">to</div>

            <div className="flex-1">
              <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1 ml-1">
                End
              </span>
              <input
                type="time"
                value={slot.endTime24h}
                onChange={(e) =>
                  updateTimeSlot(i, "endTime24h", e.target.value)
                }
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 font-bold text-slate-700 outline-none"
              />
            </div>

            {/* Hide Delete if only one slot remains or if multiple aren't allowed */}
            {allowMultiple && formData.dailyTimeSlots.length > 1 && (
              <button
                type="button"
                onClick={() => removeTimeSlot(i)}
                className="mt-5 p-2.5 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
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
