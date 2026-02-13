import React, { useState, useEffect, useCallback } from "react"
import { ArrowRight, X } from "lucide-react"
import Input from "./Input"

interface ResourceFormModalProps {
  type: "instructors" | "rooms"
  roomSubTab?: "physical" | "types"
  roomTypes: any[]
  initialData: any | null
  onSave: (data: any) => void
  onClose: () => void
}

export default function ResourceFormModal({
  type,
  roomSubTab,
  roomTypes,
  initialData,
  onSave,
  onClose,
}: ResourceFormModalProps) {
  const [formData, setFormData] = useState(
    initialData || {
      name: "",
      email: "",
      roomName: "",
      roomTypeName: "",
      roomTypeReference: "",
      seatingCapacity: "",
    },
  )

  // Handle Esc key to close modal
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        onClose()
      }
    },
    [onClose],
  )

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [handleKeyDown])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    console.log("Submitting form with data:", formData)
    // Optional: Final validation before save (e.g. capacity must be positive)
    if (type === "rooms" && roomSubTab !== "types") {
      const capacity = Number(formData.seatingCapacity)
      if (isNaN(capacity) || capacity < 1) {
        alert("Seating capacity must be at least 1")
        return
      }
    }

    onSave(formData)
  }

  // Handle capacity change: prevent negative / zero values
  const handleCapacityChange = (value: string) => {
    if (value === "") {
      setFormData({ ...formData, seatingCapacity: "" })
      return
    }

    const num = Number(value)
    if (!isNaN(num)) {
      // Store as number, clamp to >= 1
      setFormData({
        ...formData,
        seatingCapacity: Math.max(1, num), // ← number, not string!
      })
    }
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4">
      <div className="bg-white rounded-[3rem] p-10 w-full max-w-md shadow-2xl border border-white/20 animate-in zoom-in-95">
        {/* Modal Header */}
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-2xl font-black text-slate-900">
            {initialData ? "Edit" : "Create"}{" "}
            {type === "instructors"
              ? "Instructor"
              : roomSubTab === "types"
                ? "Category"
                : "Room"}
          </h3>
          <button
            onClick={onClose}
            className="text-slate-300 hover:text-slate-900 transition-colors"
            aria-label="Close modal"
          >
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {type === "instructors" ? (
            <>
              <Input
                label="Full Name"
                value={formData.name || ""}
                onChange={(v: string) => setFormData({ ...formData, name: v })}
                placeholder="e.g. John Doe"
              />
              <Input
                label="Email"
                type="email"
                value={formData.email || ""}
                onChange={(v: string) => setFormData({ ...formData, email: v })}
                placeholder="john@example.com"
              />
            </>
          ) : roomSubTab === "types" ? (
            <Input
              label="Category Name"
              value={formData.roomTypeName || ""}
              onChange={(v: string) =>
                setFormData({ ...formData, roomTypeName: v })
              }
              placeholder="e.g. Science Lab"
            />
          ) : (
            <>
              <Input
                label="Room Name"
                value={formData.roomName || ""}
                onChange={(v: string) =>
                  setFormData({ ...formData, roomName: v })
                }
                placeholder="Room 101"
              />

              <div>
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 block">
                  Category
                </label>
                <select
                  className="w-full border-2 border-slate-100 p-4 rounded-2xl bg-white font-bold outline-none appearance-none focus:border-indigo-500 transition-all"
                  value={
                    formData.roomTypeReference?._id ||
                    formData.roomTypeReference ||
                    ""
                  }
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      roomTypeReference: e.target.value,
                    })
                  }
                  required
                >
                  <option value="">Select Category</option>
                  {roomTypes.map((t: any) => (
                    <option key={t._id} value={t._id}>
                      {t.roomTypeName}
                    </option>
                  ))}
                </select>
              </div>

              <Input
                label="Seating Capacity"
                type="number"
                min="1" // HTML5 min attribute
                step="1" // increment by 1
                value={formData.seatingCapacity}
                onChange={handleCapacityChange} // custom handler to prevent negatives
                placeholder="20"
              />
            </>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="w-full bg-indigo-600 text-white py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
          >
            Save Record <ArrowRight size={16} />
          </button>
        </form>
      </div>
    </div>
  )
}
