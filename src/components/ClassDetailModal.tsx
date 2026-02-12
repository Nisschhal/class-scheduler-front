import {
  X,
  User,
  MapPin,
  Clock,
  Calendar as CalendarIcon,
  Trash2,
  Edit3,
  CheckCircle,
  ArrowRight,
} from "lucide-react"
import { format } from "date-fns"

interface Props {
  isOpen: boolean
  onClose: () => void
  classData: any
  onDelete: (id: string) => void
  onEdit: (id: string) => void
}

const ClassDetailsModal = ({
  isOpen,
  onClose,
  classData,
  onDelete,
  onEdit,
}: Props) => {
  if (!isOpen || !classData) return null

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl border border-slate-200/70">
        {/* Accent bar */}
        <div className="h-2 bg-gradient-to-r from-indigo-500 to-indigo-600 w-full" />

        <div className="p-8 space-y-8">
          {/* Header */}
          <div className="flex justify-between items-start">
            <div className="space-y-3">
              <span className="inline-block px-4 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-extrabold uppercase tracking-wide">
                {classData.recurrenceType?.toUpperCase() || "SINGLE"} SERIES
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 leading-tight">
                {classData.title}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-3 hover:bg-slate-100 rounded-full transition-colors"
              aria-label="Close"
            >
              <X size={24} className="text-slate-500 hover:text-slate-900" />
            </button>
          </div>

          {/* Meta cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <div className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-2">
                Instructor
              </div>
              <div className="flex items-center gap-3 font-semibold text-slate-800">
                <div className="w-9 h-9 bg-indigo-100 rounded-xl flex items-center justify-center">
                  <User size={18} className="text-indigo-600" />
                </div>
                {classData.instructorDetails?.name || "—"}
              </div>
            </div>

            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <div className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-2">
                Room
              </div>
              <div className="flex items-center gap-3 font-semibold text-slate-800">
                <div className="w-9 h-9 bg-indigo-100 rounded-xl flex items-center justify-center">
                  <MapPin size={18} className="text-indigo-600" />
                </div>
                {classData.roomDetails?.roomName ||
                  classData.roomDetails?.name ||
                  "—"}
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="space-y-7">
            <div className="flex items-start gap-5">
              <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center shrink-0">
                <CalendarIcon size={22} className="text-indigo-600" />
              </div>
              <div className="flex-1">
                <div className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                  Date Range
                </div>
                <div className="font-semibold text-slate-800 flex items-center gap-3 text-base">
                  {format(new Date(classData.startDate), "PPP")}
                  <ArrowRight size={16} className="text-slate-300" />
                  {classData.endDate
                    ? format(new Date(classData.endDate), "PPP")
                    : "One-time event"}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-5">
              <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center shrink-0">
                <Clock size={22} className="text-indigo-600" />
              </div>
              <div className="flex-1">
                <div className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-2">
                  Time Slots
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {classData.timeSlots?.map((s: any, i: number) => (
                    <div
                      key={i}
                      className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 shadow-sm"
                    >
                      {s.startTime} – {s.endTime}
                    </div>
                  )) || (
                    <span className="text-slate-500">No times specified</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-6 space-y-4 border-t border-slate-100">
            <button
              onClick={onClose}
              className="w-full py-4.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-semibold shadow-lg shadow-indigo-200/40 transition-all flex items-center justify-center gap-2.5 text-sm uppercase tracking-wide"
            >
              <CheckCircle size={18} /> Got it
            </button>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => onEdit(classData._id)}
                className="py-4 bg-white border-2 border-slate-200 rounded-2xl font-semibold text-slate-700 hover:border-indigo-400 hover:text-indigo-700 transition-all flex items-center justify-center gap-2 text-sm"
              >
                <Edit3 size={17} /> Edit
              </button>

              <button
                onClick={() => onDelete(classData._id)}
                className="py-4 bg-rose-50 border border-rose-200 rounded-2xl font-semibold text-rose-700 hover:bg-rose-100 transition-all flex items-center justify-center gap-2 text-sm"
              >
                <Trash2 size={17} /> Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ClassDetailsModal
