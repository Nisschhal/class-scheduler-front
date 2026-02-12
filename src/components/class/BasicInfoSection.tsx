// src/components/CreateClassModal/BasicInfoSection.tsx
import React from "react"

interface BasicInfoSectionProps {
  formData: any
  setFormData: React.Dispatch<React.SetStateAction<any>>
  meta: { instructors: any[]; rooms: any[] }
}

export default function BasicInfoSection({
  formData,
  setFormData,
  meta,
}: BasicInfoSectionProps) {
  return (
    <section className="space-y-6">
      {/* Class Title */}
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

      {/* Instructor & Room */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Instructor */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Instructor
          </label>
          <select
            required
            value={formData.assignedInstructor}
            onChange={(e) =>
              setFormData({ ...formData, assignedInstructor: e.target.value })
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

        {/* Room */}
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
  )
}
