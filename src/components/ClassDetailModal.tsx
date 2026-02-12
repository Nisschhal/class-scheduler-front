// src/components/ClassDetailsModal.tsx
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
import { format, parseISO } from "date-fns" // parseISO to safely handle ISO strings

interface ClassDetailsModalProps {
  isOpen: boolean
  onClose: () => void
  classData: any | null // Full class object from API
  onDelete: (id: string) => void
  onEdit: (id: string) => void // Can later open CreateClassModal in edit mode
}

export default function ClassDetailsModal({
  isOpen,
  onClose,
  classData,
  onDelete,
  onEdit,
}: ClassDetailsModalProps) {
  // ── Early return if no data or modal closed ────────────────────────────────
  if (!isOpen || !classData) return null

  // ── Safely extract key fields (with fallbacks) ──────────────────────────────
  const title = classData.classTitle || "Untitled Class"
  const instructorName = classData.instructorDetails?.name || "—"
  const roomName =
    classData.roomDetails?.roomName || classData.roomDetails?.name || "—"
  const recurrenceType = classData.recurrenceType || "none"

  // Number of sessions (from preGeneratedClassSessions array)
  const sessionCount = Array.isArray(classData.preGeneratedClassSessions)
    ? classData.preGeneratedClassSessions.length
    : 0

  // First and last session (for display)
  const firstSession = classData.preGeneratedClassSessions?.[0]
  const lastSession = classData.preGeneratedClassSessions?.[sessionCount - 1]

  // Time slot display – fallback to first session's time if no dailyTimeSlots
  const timeRange = firstSession
    ? `${format(parseISO(firstSession.sessionStartDateTime), "hh:mm a")} – ${format(
        parseISO(firstSession.sessionEndDateTime),
        "hh:mm a",
      )}`
    : "—"

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl border border-slate-200/70">
        {/* Top accent bar – visual cue for modal type */}
        <div className="h-2 bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-600 w-full" />

        <div className="p-8 space-y-8">
          {/* Header Section */}
          <div className="flex justify-between items-start">
            <div className="space-y-3">
              {/* Recurrence badge */}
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

              {/* Title */}
              <h2 className="text-3xl font-extrabold text-slate-900 leading-tight">
                {title}
              </h2>

              {/* Session count */}
              <p className="text-sm text-slate-600">
                {sessionCount} session{sessionCount !== 1 ? "s" : ""}
              </p>
            </div>

            {/* Close button */}
            <button
              onClick={onClose}
              className="p-3 hover:bg-slate-100 rounded-full transition-colors shrink-0"
              aria-label="Close modal"
            >
              <X size={24} className="text-slate-500 hover:text-slate-900" />
            </button>
          </div>

          {/* Key Info Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Instructor Card */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <div className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-2">
                Instructor
              </div>
              <div className="flex items-center gap-3 font-semibold text-slate-800">
                <div className="w-9 h-9 bg-indigo-100 rounded-xl flex items-center justify-center">
                  <User size={18} className="text-indigo-600" />
                </div>
                {instructorName}
              </div>
            </div>

            {/* Room Card */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <div className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-2">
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

          {/* Date & Time Details */}
          <div className="space-y-7">
            {/* Date Range */}
            <div className="flex items-start gap-5">
              <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center shrink-0">
                <CalendarIcon size={22} className="text-indigo-600" />
              </div>
              <div className="flex-1">
                <div className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                  Date Range
                </div>
                <div className="font-semibold text-slate-800 flex items-center gap-3 text-base">
                  {firstSession
                    ? format(
                        parseISO(firstSession.sessionStartDateTime),
                        "MMM d, yyyy",
                      )
                    : format(
                        new Date(classData.seriesStartDate),
                        "MMM d, yyyy",
                      )}
                  <ArrowRight size={16} className="text-slate-300" />
                  {lastSession
                    ? format(
                        parseISO(lastSession.sessionEndDateTime),
                        "MMM d, yyyy",
                      )
                    : classData.seriesEndDate
                      ? format(new Date(classData.seriesEndDate), "MMM d, yyyy")
                      : "One-time event"}
                </div>
              </div>
            </div>

            {/* Time Slot */}
            <div className="flex items-start gap-5">
              <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center shrink-0">
                <Clock size={22} className="text-indigo-600" />
              </div>
              <div className="flex-1">
                <div className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                  Time
                </div>
                <div className="font-semibold text-slate-800 text-base">
                  {timeRange}
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-6 space-y-4 border-t border-slate-100">
            {/* Primary Close Button */}
            <button
              onClick={onClose}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-semibold shadow-lg shadow-indigo-200/40 transition-all flex items-center justify-center gap-2 text-sm uppercase tracking-wide"
            >
              <CheckCircle size={18} /> Got it
            </button>

            {/* Secondary Actions */}
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => onEdit(classData._id)}
                className="py-4 bg-white border-2 border-slate-200 rounded-2xl font-semibold text-slate-700 hover:border-indigo-400 hover:text-indigo-700 transition-all flex items-center justify-center gap-2 text-sm"
              >
                <Edit3 size={17} /> Edit Series
              </button>

              <button
                onClick={() => onDelete(classData._id)}
                className="py-4 bg-rose-50 border border-rose-200 rounded-2xl font-semibold text-rose-700 hover:bg-rose-100 transition-all flex items-center justify-center gap-2 text-sm"
              >
                <Trash2 size={17} /> Delete Series
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
