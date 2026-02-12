import React from "react"
import { format, isToday, isTomorrow, isSameDay } from "date-fns"
import {
  Clock,
  MapPin,
  User,
  Repeat,
  Calendar as CalendarIcon,
} from "lucide-react"

const ListView = ({
  classes,
  onRowClick,
}: {
  classes: any[]
  onRowClick: (id: string) => void
}) => {
  // 1. Flatten and Sort all sessions
  // Change this block in your ListView.tsx
  const allSessions = classes
    .flatMap((c) =>
      // 1. Change scheduleInstances to preGeneratedClassSessions
      c.preGeneratedClassSessions.map((inst: any, index: number) => ({
        ...inst,
        classId: c._id,
        title: c.classTitle, // 2. Change title to classTitle
        start: inst.sessionStartDateTime, // 3. Change start to sessionStartDateTime
        end: inst.sessionEndDateTime, // 4. Change end to sessionEndDateTime
        instructor: c.instructorDetails?.name || "Unknown",
        room: c.roomDetails?.roomName || "General Room",
        type: c.recurrenceType,
        uniqueKey: `${c._id}-${index}`,
      })),
    )
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())

  // 2. Group sessions by Date String
  const groupedSessions: { [key: string]: any[] } = {}
  allSessions.forEach((session) => {
    const dateKey = format(new Date(session.start), "yyyy-MM-dd")
    if (!groupedSessions[dateKey]) groupedSessions[dateKey] = []
    groupedSessions[dateKey].push(session)
  })

  if (allSessions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400">
        <CalendarIcon size={48} className="mb-4 opacity-20" />
        <p>No classes found in the schedule.</p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {Object.keys(groupedSessions).map((dateKey) => {
        const dateObj = new Date(dateKey)
        const sessions = groupedSessions[dateKey]

        return (
          <section key={dateKey} className="relative pl-8 sm:pl-32">
            {/* Sticky Date Header */}
            <div className="md:absolute md:left-0 md:top-0 mb-4 md:mb-0">
              <div className="flex flex-col items-start">
                <span className="text-xs font-bold uppercase tracking-widest text-indigo-500">
                  {isToday(dateObj)
                    ? "Today"
                    : isTomorrow(dateObj)
                      ? "Tomorrow"
                      : format(dateObj, "EEEE")}
                </span>
                <span className="text-2xl font-black text-slate-800">
                  {format(dateObj, "MMM d")}
                </span>
              </div>
            </div>

            {/* Session Cards for this date */}
            <div className="space-y-4 border-l-2 border-slate-100 pb-4">
              {sessions.map((session) => (
                <div
                  key={session.uniqueKey}
                  onClick={() => onRowClick(session.classId)} // <--- ADD THIS CLICK HANDLER
                  className="relative ml-6 bg-white border border-slate-200 p-5 rounded-2xl hover:shadow-md hover:border-indigo-200 transition-all group"
                >
                  {/* Dot on the timeline */}
                  <div className="absolute -left-[33px] top-7 w-4 h-4 rounded-full bg-white border-4 border-indigo-500 z-10"></div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <h3 className="text-lg font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">
                          {session.title}
                        </h3>
                        {session.type !== "none" && (
                          <span className="flex items-center gap-1 text-[10px] font-black uppercase bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-md">
                            <Repeat size={10} /> {session.type}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-sm text-slate-500">
                        <div className="flex items-center gap-1.5">
                          <User size={14} className="text-slate-400" />
                          <span className="font-medium">
                            {session.instructor}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin size={14} className="text-slate-400" />
                          <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-xs font-semibold">
                            {session.room}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 bg-slate-50 px-4 py-3 rounded-xl border border-slate-100">
                      <Clock size={18} className="text-indigo-500" />
                      <div className="text-right">
                        <p className="text-sm font-bold text-slate-700">
                          {format(new Date(session.start), "h:mm a")}
                        </p>
                        <p className="text-[10px] text-slate-400 font-medium">
                          to {format(new Date(session.end), "h:mm a")}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}

export default ListView
