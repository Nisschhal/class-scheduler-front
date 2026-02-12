import {
  X,
  User,
  MapPin,
  Clock,
  Calendar as CalendarIcon,
  Trash2,
  Edit3,
  CheckCircle,
  TrashIcon,
  EditIcon,
} from "lucide-react"
import { format, parseISO } from "date-fns"

interface ClassDetailsModalProps {
  isOpen: boolean
  onClose: () => void
  classData: any | null
  clickedInstance: any | null
  onDeleteEntire: (id: string) => void
  onCancelInstance?: (seriesId: string, sessionId: string) => void
  onEdit?: (id: string, target: "single" | "entire", session?: any) => void
}

export default function ClassDetailsModal({
  isOpen,
  onClose,
  classData,
  clickedInstance,
  onDeleteEntire,
  onCancelInstance,
  onEdit,
}: ClassDetailsModalProps) {
  if (!isOpen || !classData) return null

  const title = classData.classTitle || "Untitled Class"
  const instructorName = classData.instructor?.name || "—"
  const roomName = classData.room?.roomName || "—"
  const recurrenceType = classData.recurrenceType || "none"

  const sessionCount = Array.isArray(classData.preGeneratedClassSessions)
    ? classData.preGeneratedClassSessions.length
    : 0

  const firstSession = classData.preGeneratedClassSessions?.[0]
  const timeRange = clickedInstance
    ? `${format(parseISO(clickedInstance.sessionStartDateTime), "hh:mm a")} – ${format(
        parseISO(clickedInstance.sessionEndDateTime),
        "hh:mm a",
      )}`
    : firstSession
      ? `${format(parseISO(firstSession.sessionStartDateTime), "hh:mm a")} – ${format(
          parseISO(firstSession.sessionEndDateTime),
          "hh:mm a",
        )}`
      : "—"

  const dateDisplay = clickedInstance
    ? format(parseISO(clickedInstance.sessionStartDateTime), "MMM d, yyyy")
    : firstSession
      ? format(parseISO(firstSession.sessionStartDateTime), "MMM d, yyyy")
      : format(new Date(classData.seriesStartDate), "MMM d, yyyy")

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl border border-slate-200/70">
        <div className="h-2 bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-600 w-full" />

        <div className="p-8 space-y-8">
          <div className="flex justify-between items-start">
            <div className="space-y-3">
              <span
                className={`inline-block px-4 py-1 rounded-full text-xs font-extrabold uppercase tracking-wide ${
                  recurrenceType === "none"
                    ? "bg-slate-100 text-slate-700"
                    : "bg-indigo-100 text-indigo-700"
                }`}
              >
                {recurrenceType === "none"
                  ? "ONE-TIME"
                  : recurrenceType.toUpperCase()}{" "}
                SERIES
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 leading-tight">
                {title}
              </h2>
              <p className="text-sm text-slate-600">
                {sessionCount} session{sessionCount !== 1 ? "s" : ""}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-3 hover:bg-slate-100 rounded-full transition-colors"
            >
              <X size={24} className="text-slate-500 hover:text-slate-900" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <div className="text-xs font-extrabold text-slate-400 uppercase mb-2">
                Instructor
              </div>
              <div className="flex items-center gap-3 font-semibold text-slate-800">
                <div className="w-9 h-9 bg-indigo-100 rounded-xl flex items-center justify-center">
                  <User size={18} className="text-indigo-600" />
                </div>
                {instructorName}
              </div>
            </div>

            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <div className="text-xs font-extrabold text-slate-400 uppercase mb-2">
                Room
              </div>
              <div className="flex items-center gap-3 font-semibold text-slate-800">
                <div className="w-9 h-9 bg-indigo-100 rounded-xl flex items-center justify-center">
                  <MapPin size={18} className="text-indigo-600" />
                </div>
                {roomName}
              </div>
            </div>
          </div>

          {clickedInstance && (
            <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100">
              <div className="text-sm font-bold text-indigo-700 mb-3">
                Selected Instance
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <CalendarIcon size={16} className="text-indigo-600" />
                  <span>{dateDisplay}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-indigo-600" />
                  <span>{timeRange}</span>
                </div>
              </div>
            </div>
          )}

          <div className="pt-6 space-y-6 border-t border-slate-100">
            {/* Primary "Got it" button – always at top */}
            <button
              onClick={onClose}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-semibold shadow-lg transition-all flex items-center justify-center gap-2 text-base"
            >
              <CheckCircle size={18} /> Got it
            </button>

            {/* Action buttons group */}
            <div className="grid gap-3 sm:grid-cols-2">
              {/* Single-instance edit – only when clickedInstance exists */}
              {clickedInstance && (
                <button
                  onClick={() =>
                    onEdit?.(classData._id, "single", clickedInstance)
                  }
                  className="py-3.5 px-5 bg-indigo-50 border-2 border-indigo-300 rounded-xl font-medium text-indigo-700 hover:bg-indigo-100 transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  <EditIcon size={16} /> Edit This Instance
                </button>
              )}

              {/* Edit Entire Series – always visible, neutral style */}
              <button
                onClick={() => onEdit?.(classData._id, "entire")}
                className="py-3.5 px-5 bg-white border-2 border-slate-300 rounded-xl font-medium text-slate-700 hover:border-indigo-400 hover:bg-indigo-50/50 transition-all flex items-center justify-center gap-2 shadow-sm"
              >
                <Edit3 size={16} /> Edit Entire Series
              </button>

              {/* Cancel instance – only when clickedInstance exists */}
              {clickedInstance && (
                <button
                  onClick={() =>
                    onCancelInstance?.(classData._id, clickedInstance._id)
                  }
                  className="py-3.5 px-5 bg-rose-50 border-2 border-rose-300 rounded-xl font-medium text-rose-700 hover:bg-rose-100 transition-all flex items-center justify-center gap-2 shadow-sm sm:col-start-1 sm:col-end-3"
                >
                  <TrashIcon size={16} /> Cancel This Instance
                </button>
              )}

              {/* Delete entire series – always visible, destructive, full width when alone */}
              <button
                onClick={() => onDeleteEntire(classData._id)}
                className={` col-span-full py-3.5 px-5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-medium transition-all flex items-center justify-center gap-2 shadow-md                  `}
              >
                <Trash2 size={16} /> Cancel Entire Series
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
