// src/components/ResourcesManagement/ResourceHeader.tsx
import React from "react"
import { Plus } from "lucide-react"

interface ResourceHeaderProps {
  type: "instructors" | "rooms"
  roomSubTab: "physical" | "types"
  setRoomSubTab: (tab: "physical" | "types") => void
  onCreate: () => void
}

export default function ResourceHeader({
  type,
  roomSubTab,
  setRoomSubTab,
  onCreate,
}: ResourceHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">
          {type === "instructors"
            ? "Instructor Directory"
            : "Facility Management"}
        </h2>
        <p className="text-slate-500 text-sm">
          Manage {type === "instructors" ? "staff" : "rooms and categories"}.
        </p>
      </div>

      {type === "rooms" && (
        <div className="flex bg-slate-200/60 p-1 rounded-2xl gap-1">
          <button
            onClick={() => setRoomSubTab("physical")}
            className={`px-6 py-2 rounded-xl text-xs font-black uppercase transition-all ${
              roomSubTab === "physical"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-500"
            }`}
          >
            Locations
          </button>
          <button
            onClick={() => setRoomSubTab("types")}
            className={`px-6 py-2 rounded-xl text-xs font-black uppercase transition-all ${
              roomSubTab === "types"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-500"
            }`}
          >
            Categories
          </button>
        </div>
      )}

      <button
        onClick={onCreate}
        className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl flex items-center gap-2 transition-all shadow-lg shadow-indigo-200 font-bold"
      >
        <Plus size={18} /> Add{" "}
        {type === "instructors"
          ? "Instructor"
          : roomSubTab === "types"
            ? "Category"
            : "Room"}
      </button>
    </div>
  )
}
