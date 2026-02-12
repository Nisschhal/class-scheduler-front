// src/components/ResourcesManagement/ResourceGrid.tsx
import React from "react"
import { Edit3, Layers, MapPin, Trash2, User } from "lucide-react"

interface ResourceGridProps {
  type: "instructors" | "rooms"
  items: any[]
  roomSubTab?: "physical" | "types"
  loading: boolean
  onEdit: (item: any) => void
  onDelete: (id: string) => void
}

export default function ResourceGrid({
  type,
  items,
  roomSubTab,
  loading,
  onEdit,
  onDelete,
}: ResourceGridProps) {
  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-20 text-slate-500">
        No{" "}
        {type === "instructors"
          ? "instructors"
          : roomSubTab === "types"
            ? "categories"
            : "rooms"}{" "}
        found.
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.map((item) => (
        <div
          key={item._id}
          className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl hover:border-indigo-100 transition-all group"
        >
          {/* Icon + Actions */}
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-all">
              {type === "instructors" ? (
                <User size={24} />
              ) : roomSubTab === "types" ? (
                <Layers size={24} />
              ) : (
                <MapPin size={24} />
              )}
            </div>

            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => onEdit(item)}
                className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                title="Edit"
              >
                <Edit3 size={18} />
              </button>
              <button
                onClick={() => onDelete(item._id)}
                className="p-2 text-slate-400 hover:text-rose-600 transition-colors"
                title="Delete"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>

          {/* Name */}
          <h4 className="font-black text-slate-800 text-lg truncate">
            {item.name || item.roomTypeName || item.roomName || "Unnamed"}
          </h4>

          {/* Subtitle / extra info */}
          <p className="text-sm text-slate-500 font-medium truncate">
            {type === "instructors"
              ? item.email || "No email"
              : roomSubTab === "types"
                ? "Category"
                : item.roomTypeReference?.roomTypeName
                  ? `${item.roomTypeReference.roomTypeName} • Cap: ${item.seatingCapacity || "?"}`
                  : "No category"}
          </p>
        </div>
      ))}
    </div>
  )
}
