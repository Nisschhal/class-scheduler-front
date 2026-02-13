import { useState, useEffect } from "react"
import axios from "axios"
import FullCalendar from "@fullcalendar/react"
import dayGridPlugin from "@fullcalendar/daygrid"
import timeGridPlugin from "@fullcalendar/timegrid"
import listPlugin from "@fullcalendar/list"
import {
  Calendar as CalendarIcon,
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

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3001/api"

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
      const res = await axios.get(`${API_BASE_URL}/classes?limit=200`)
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
      }
    }
  }

  const handleRowClick = (classId: string, session?: any) => {
    const found = classes.find((c) => c._id === classId)
    if (found) {
      setSelectedClass(found)
      setSelectedInstance(session || null)
      setIsDetailsModalOpen(true)
    }
  }

  const handleEditSeries = (
    seriesId: string,
    target: "single" | "entire",
    session?: any,
  ) => {
    const series = classes.find((c) => c._id === seriesId)
    if (!series) return

    let prefillData = { ...series }
    if (target === "single" && session) {
      prefillData = {
        ...series,
        editSessionId: session._id,
        editSessionStart: session.sessionStartDateTime,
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
    }

    setIsEditMode(true)
    setEditTarget(target)
    setEditSeriesId(seriesId)
    setInitialEditData(prefillData)
    setIsCreateModalOpen(true)
    setIsDetailsModalOpen(false)
  }

  const handleDeleteEntire = async (id: string) => {
    if (!window.confirm("Delete this entire class series?")) return
    try {
      await axios.delete(`${API_BASE_URL}/classes/${id}`)
      toast.success("Class series deleted")
      setIsDetailsModalOpen(false)
      fetchClasses()
    } catch (err) {
      toast.error("Failed to delete")
    }
  }

  const handleCancelInstance = async (seriesId: string, sessionId: string) => {
    if (!window.confirm("Cancel only this occurrence?")) return
    try {
      await axios.delete(
        `${API_BASE_URL}/classes/${seriesId}/instances/${sessionId}`,
      )
      toast.success("Instance cancelled")
      setIsDetailsModalOpen(false)
      fetchClasses()
    } catch (err) {
      toast.error("Failed to cancel")
    }
  }

  const calendarEvents = classes.flatMap((cls: any) => {
    if (!Array.isArray(cls.preGeneratedClassSessions)) return []

    return cls.preGeneratedClassSessions.map((inst: any, idx: number) => {
      return {
        id: `${cls._id}-${idx}`,
        title: cls.classTitle,
        start: inst.sessionStartDateTime,
        end: inst.sessionEndDateTime,
        display: "block",
        extendedProps: {
          instructor: cls.instructor?.name || "Unknown",
          room: cls.room?.roomName || "Unknown",
        },
      }
    })
  })

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900">
      {/* Sidebar (Same as your code) */}
      <aside className="w-72 bg-white border-r border-slate-200 p-6 hidden md:flex flex-col">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
            <CalendarIcon size={24} />
          </div>
          <span className="text-xl font-bold tracking-tight">Schedulr</span>
        </div>
        <nav className="flex-1 space-y-2">
          <button
            onClick={() => setActiveTab("schedule")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === "schedule" ? "bg-indigo-600 text-white shadow-md" : "text-slate-500 hover:bg-slate-50"}`}
          >
            <LayoutDashboard size={20} />{" "}
            <span className="font-semibold">Schedule</span>
          </button>
          <button
            onClick={() => setActiveTab("instructors")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === "instructors" ? "bg-indigo-600 text-white shadow-md" : "text-slate-500 hover:bg-slate-50"}`}
          >
            <Users size={20} />{" "}
            <span className="font-semibold">Instructors</span>
          </button>
          <button
            onClick={() => setActiveTab("rooms")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === "rooms" ? "bg-indigo-600 text-white shadow-md" : "text-slate-500 hover:bg-slate-50"}`}
          >
            <MapPin size={20} /> <span className="font-semibold">Rooms</span>
          </button>
        </nav>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-8">
          {/* Header */}
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
            <div>
              <h1 className="text-3xl font-black text-slate-900 capitalize">
                {activeTab}
              </h1>
            </div>
            {activeTab === "schedule" && (
              <div className="flex items-center gap-3">
                <div className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm flex">
                  <button
                    onClick={() => setScheduleView("calendar")}
                    className={`px-4 py-2 rounded-xl text-sm font-bold transition ${scheduleView === "calendar" ? "bg-slate-900 text-white" : "text-slate-500"}`}
                  >
                    Calendar
                  </button>
                  <button
                    onClick={() => setScheduleView("list")}
                    className={`px-4 py-2 rounded-xl text-sm font-bold transition ${scheduleView === "list" ? "bg-slate-900 text-white" : "text-slate-500"}`}
                  >
                    List
                  </button>
                </div>
                <button
                  onClick={() => {
                    setIsEditMode(false)
                    setIsCreateModalOpen(true)
                  }}
                  className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold transition shadow-lg shadow-indigo-200"
                >
                  <Plus size={20} className="inline mr-2" /> New Class
                </button>
              </div>
            )}
          </header>

          {loading ? (
            <div>Loading...</div>
          ) : (
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden p-8">
              {activeTab === "schedule" ? (
                scheduleView === "calendar" ? (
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
                    eventClick={handleEventClick}
                    /* --- FIXED: Past Event Fading Logic --- */
                    eventClassNames={(arg) => {
                      const isPast = new Date(arg.event.start!) < new Date()
                      return isPast ? ["event-past"] : []
                    }}
                    /* --- FIXED: View-specific content --- */
                    eventContent={(arg) => {
                      const { event, view } = arg
                      const instructor = event.extendedProps.instructor
                      const room = event.extendedProps.room

                      // If we are in Month view, show simple version
                      if (view.type === "dayGridMonth") {
                        return (
                          <div className="p-0.5 text-white">
                            <div className="font-bold truncate text-[10px]">
                              {event.title}
                            </div>
                            <div className="text-[9px] opacity-80">
                              {format(event.start!, "h:mm a")}
                            </div>
                          </div>
                        )
                      }

                      // Week/Day view: Show detailed version
                      return (
                        <div className="text-white text-xs p-0.5">
                          <div className="font-bold truncate">
                            {event.title}
                          </div>
                          <div className="flex items-center gap-1 truncate opacity-90">
                            <User size={10} /> {instructor}
                          </div>
                          <div className="flex items-center gap-1 truncate opacity-90">
                            <MapPin size={10} /> {room}
                          </div>
                          <div className="mt-1 font-medium opacity-80">
                            {format(event.start!, "h:mm a")}
                          </div>
                        </div>
                      )
                    }}
                  />
                ) : (
                  <ListView classes={classes} onRowClick={handleRowClick} />
                )
              ) : (
                <ResourcesManagement type={activeTab} />
              )}
            </div>
          )}
        </div>
      </main>

      <CreateClassModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => fetchClasses()}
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
