import { useState, useEffect } from "react"
import axios from "axios"
import FullCalendar from "@fullcalendar/react"
import dayGridPlugin from "@fullcalendar/daygrid"
import timeGridPlugin from "@fullcalendar/timegrid"
import listPlugin from "@fullcalendar/list"
import {
  Calendar as CalendarIcon,
  List,
  Plus,
  Users,
  MapPin,
  LayoutDashboard,
  User,
} from "lucide-react"
import { toast } from "sonner"
import ResourcesManagement from "./components/resources/ResourcesManagement"
import ClassDetailsModal from "./components/ClassDetailModal"
import CreateClassModal from "./components/class/CreateClassModal"
import ListView from "./components/ListView"
import { format, parseISO } from "date-fns"

// ── API Base URL ─────────────────────────────────────────────────────────────
const API_URL = "http://localhost:3001/api"

export default function App() {
  const [activeTab, setActiveTab] = useState<
    "schedule" | "instructors" | "rooms"
  >("schedule")
  const [scheduleView, setScheduleView] = useState<"calendar" | "list">(
    "calendar",
  )

  const [classes, setClasses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false)

  const [selectedClass, setSelectedClass] = useState<any>(null)
  const [selectedInstance, setSelectedInstance] = useState<any>(null)

  const [isEditMode, setIsEditMode] = useState(false)
  const [editTarget, setEditTarget] = useState<"single" | "entire">("entire")
  const [editSeriesId, setEditSeriesId] = useState<string | undefined>(
    undefined,
  )
  const [initialEditData, setInitialEditData] = useState<any>(null)

  const fetchClasses = async () => {
    setLoading(true)
    try {
      const res = await axios.get(`${API_URL}/classes?limit=200`)
      setClasses(res.data.data || [])
    } catch (err) {
      console.error("Failed to load classes:", err)
      toast.error("Failed to load class schedule")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchClasses()
  }, [])

  const handleEventClick = (info: any) => {
    const [seriesId, sessionIndex] = info.event.id.split("-")
    const foundSeries = classes.find((c) => c._id === seriesId)

    if (foundSeries) {
      const clickedSession =
        foundSeries.preGeneratedClassSessions?.[Number(sessionIndex)]
      if (clickedSession) {
        setSelectedClass(foundSeries)
        setSelectedInstance(clickedSession)
        setIsDetailsModalOpen(true)
      } else {
        console.warn("Clicked session not found in array")
      }
    }
  }
  // In App.tsx
  const handleRowClick = (classId: string, session?: any) => {
    // optional session param
    const found = classes.find((c) => c._id === classId)
    if (found) {
      setSelectedClass(found)

      // If we have a specific session (we'll pass it from ListView), use it
      // Otherwise fall back to series-level (null)
      setSelectedInstance(session || null)

      setIsDetailsModalOpen(true)
    }
  }

  const handleDeleteEntire = async (id: string) => {
    if (
      !window.confirm("Delete this entire class series and all its instances?")
    )
      return
    try {
      await axios.delete(`${API_URL}/classes/${id}`)
      toast.success("Class series deleted successfully")
      setIsDetailsModalOpen(false)
      fetchClasses()
    } catch (err) {
      toast.error("Failed to delete series")
    }
  }

  const handleCancelInstance = async (seriesId: string, sessionId: string) => {
    if (!window.confirm("Cancel only this occurrence?")) return

    console.log("Cancelling instance →", {
      seriesId,
      sessionId,
      fullUrl: `${API_URL}/classes/${seriesId}/instances/${sessionId}`,
    })

    try {
      await axios.delete(
        `${API_URL}/classes/${seriesId}/instances/${sessionId}`,
      )
      toast.success("Instance cancelled successfully")
      setIsDetailsModalOpen(false)
      fetchClasses()
    } catch (err: any) {
      console.error("Cancel failed:", err.response?.data || err.message)
      toast.error("Failed to cancel instance", {
        description:
          err.response?.data?.message || err.message || "Check console",
      })
    }
  }

  // ── FIXED: pass explicit session fields instead of overriding _id ───────────
  const handleEditSeries = (
    seriesId: string,
    target: "single" | "entire",
    session?: any,
  ) => {
    const series = classes.find((c) => c._id === seriesId)
    if (!series) {
      toast.error("Series not found")
      return
    }

    let prefillData: any

    if (target === "single" && session) {
      prefillData = {
        ...series, // keep full series data (title, instructor, room, recurrence etc)
        editSessionId: session._id, // session ID for the PATCH route
        editSessionStart: session.sessionStartDateTime, // used to calculate base date
        editSessionEnd: session.sessionEndDateTime,
        dailyTimeSlots: [
          {
            startTime24h: format(
              parseISO(session.sessionStartDateTime),
              "HH:mm",
            ),
            endTime24h: format(parseISO(session.sessionEndDateTime), "HH:mm"),
          },
        ],
      }
    } else {
      prefillData = { ...series }
    }

    setIsEditMode(true)
    setEditTarget(target)
    setEditSeriesId(seriesId)
    setInitialEditData(prefillData)
    setIsCreateModalOpen(true)
    setIsDetailsModalOpen(false)
  }

  const calendarEvents = classes.flatMap((cls: any) => {
    if (!Array.isArray(cls.preGeneratedClassSessions)) return []

    return cls.preGeneratedClassSessions.map((inst: any, idx: number) => ({
      id: `${cls._id}-${idx}`,
      title: cls.classTitle,
      start: inst.sessionStartDateTime,
      end: inst.sessionEndDateTime,
      backgroundColor: "#4f46e5",
      borderColor: "#4f46e5",
      extendedProps: {
        instructor: cls.instructor?.name || "Unknown",
        room: cls.room?.roomName || "Unknown",
      },
    }))
  })

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900">
      {/* Sidebar Navigation */}
      <aside className="w-72 bg-white border-r border-slate-200 p-6 hidden md:flex flex-col">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
            <CalendarIcon size={24} />
          </div>
          <span className="text-xl font-bold tracking-tight">Schedulr</span>
        </div>

        <nav className="flex-1 space-y-2">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 px-4">
            Main Menu
          </p>

          <button
            onClick={() => setActiveTab("schedule")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === "schedule"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <LayoutDashboard size={20} />{" "}
            <span className="font-semibold">Schedule</span>
          </button>

          <button
            onClick={() => setActiveTab("instructors")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === "instructors"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <Users size={20} />{" "}
            <span className="font-semibold">Instructors</span>
          </button>

          <button
            onClick={() => setActiveTab("rooms")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === "rooms"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <MapPin size={20} /> <span className="font-semibold">Rooms</span>
          </button>
        </nav>

        <div className="pt-6 border-t border-slate-100">
          <div className="bg-slate-50 rounded-2xl p-4">
            <p className="text-xs font-bold text-slate-400 mb-1">Status</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              <span className="text-sm font-medium text-slate-700">Online</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-8">
          {/* Header */}
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
            <div>
              <h1 className="text-3xl font-black text-slate-900 capitalize">
                {activeTab === "schedule"
                  ? "Class Schedule"
                  : `${activeTab} Management`}
              </h1>
              <p className="text-slate-500 mt-1">
                {activeTab === "schedule"
                  ? "Plan and manage recurring classes"
                  : `Manage your ${activeTab}`}
              </p>
            </div>

            {activeTab === "schedule" && (
              <div className="flex items-center gap-3">
                <div className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm flex">
                  <button
                    onClick={() => setScheduleView("calendar")}
                    className={`px-4 py-2 rounded-xl text-sm font-bold transition ${
                      scheduleView === "calendar"
                        ? "bg-slate-900 text-white"
                        : "text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    <CalendarIcon size={16} className="inline mr-2" /> Calendar
                  </button>
                  <button
                    onClick={() => setScheduleView("list")}
                    className={`px-4 py-2 rounded-xl text-sm font-bold transition ${
                      scheduleView === "list"
                        ? "bg-slate-900 text-white"
                        : "text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    <List size={16} className="inline mr-2" /> List
                  </button>
                </div>

                <button
                  onClick={() => {
                    setIsEditMode(false)
                    setIsCreateModalOpen(true)
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl flex items-center gap-2 shadow-lg shadow-indigo-200 font-bold transition"
                >
                  <Plus size={20} /> New Class
                </button>
              </div>
            )}
          </header>

          {loading ? (
            <div className="flex flex-col items-center justify-center h-96 bg-white rounded-3xl border border-slate-100">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
              <p className="text-slate-400 font-medium">Loading schedule...</p>
            </div>
          ) : (
            <div className="animate-fade-in">
              {activeTab === "schedule" && (
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden p-8">
                  {scheduleView === "calendar" ? (
                    <FullCalendar
                      plugins={[dayGridPlugin, timeGridPlugin, listPlugin]}
                      initialView="timeGridWeek"
                      headerToolbar={{
                        left: "prev,next today",
                        center: "title",
                        right: "dayGridMonth,timeGridWeek,timeGridDay",
                      }}
                      events={calendarEvents}
                      height="70vh"
                      allDaySlot={false}
                      slotMinTime="06:00:00"
                      slotMaxTime="23:00:00" // ← optional: limit visible hours
                      eventClick={handleEventClick}
                      eventDidMount={(info) => {
                        // Dim past events
                        const eventDate = new Date(info.event.startStr)
                        if (eventDate < new Date()) {
                          info.el.style.opacity = "0.5"
                          info.el.style.filter = "grayscale(50%)"
                        }
                      }}
                      // ── CUSTOM EVENT RENDERING ──────────────────────────────────────────────
                      eventContent={(arg) => {
                        const { event } = arg
                        const instructor =
                          event.extendedProps.instructor || "Unknown"
                        const room = event.extendedProps.room || "Unknown"

                        return (
                          <div className=" text-xs overflow-hidden">
                            {/* Title in bold */}
                            <div className="font-bold truncate">
                              {event.title}
                            </div>

                            {/* Instructor & Room */}
                            <div className="text-indigo-100 flex items-center gap-1 truncate">
                              <User size={10} /> {instructor}
                            </div>
                            <div className="text-indigo-100 flex items-center gap-1 truncate">
                              <MapPin size={10} /> {room}
                            </div>

                            {/* Time */}
                            <div className="text-indigo-200 mt-0.5">
                              {format(event.start!, "h:mm a")} –{" "}
                              {format(event.end!, "h:mm a")}
                            </div>
                          </div>
                        )
                      }}
                      // ── BETTER STYLING ──────────────────────────────────────────────────────
                      eventClassNames={(arg) => {
                        const isPast = new Date(arg.event.start!) < new Date()
                        return isPast ? ["opacity-60", "grayscale"] : []
                      }}
                      // Optional: nicer slot styling
                      slotLabelFormat={{
                        hour: "numeric",
                        minute: "2-digit",
                        omitZeroMinute: false,
                        meridiem: "short",
                      }}
                    />
                  ) : (
                    <ListView classes={classes} onRowClick={handleRowClick} />
                  )}
                </div>
              )}

              {activeTab === "instructors" && (
                <ResourcesManagement type="instructors" />
              )}
              {activeTab === "rooms" && <ResourcesManagement type="rooms" />}
            </div>
          )}
        </div>
      </main>

      <CreateClassModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false)
          setIsEditMode(false)
          setEditTarget("entire")
          setEditSeriesId(undefined)
          setInitialEditData(null)
        }}
        onSuccess={() => {
          fetchClasses()
          toast.success(isEditMode ? "Class updated!" : "Class created!")
        }}
        isEditMode={isEditMode}
        initialData={initialEditData}
        editTarget={editTarget}
        seriesId={editSeriesId}
      />

      <ClassDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        classData={selectedClass}
        clickedInstance={selectedInstance}
        onDeleteEntire={handleDeleteEntire}
        onCancelInstance={handleCancelInstance}
        onEdit={handleEditSeries}
      />
    </div>
  )
}
