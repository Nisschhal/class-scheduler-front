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
  Menu,
  X as CloseIcon,
} from "lucide-react"
import { toast } from "sonner"
import ResourcesManagement from "./components/resources/ResourcesManagement"
import ClassDetailsModal from "./components/ClassDetailModal"
import CreateClassModal from "./components/class/CreateClassModal"
import ListView from "./components/ListView"
import { format, parseISO } from "date-fns"
import DeleteConfirmModal from "./components/ConfimDeleteModal"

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

  // Mobile sidebar
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  // Delete modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<{
    type: "entire" | "instance"
    id: string
    seriesId?: string
  } | null>(null)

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

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (
        isSidebarOpen &&
        !target.closest(".sidebar") &&
        !target.closest(".menu-btn")
      ) {
        setIsSidebarOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [isSidebarOpen])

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

  // Open delete confirmation modal
  const openDeleteModal = (
    type: "entire" | "instance",
    id: string,
    seriesId?: string,
  ) => {
    setDeleteTarget({ type, id, seriesId })
    setIsDeleteModalOpen(true)
  }

  // Execute delete after confirmation
  const confirmDelete = async () => {
    if (!deleteTarget) return

    const { type, id, seriesId } = deleteTarget

    setIsDeleteModalOpen(false)

    try {
      if (type === "entire") {
        await axios.delete(`${API_BASE_URL}/classes/${id}`)
        toast.success("Class series deleted")
      } else if (type === "instance" && seriesId) {
        await axios.delete(
          `${API_BASE_URL}/classes/${seriesId}/instances/${id}`,
        )
        toast.success("Instance cancelled")
      }

      // Close details modal after successful delete
      setIsDetailsModalOpen(false)

      // Refresh list
      fetchClasses()
    } catch (err) {
      toast.error("Failed to delete")
    }

    setDeleteTarget(null)
  }

  const calendarEvents = classes.flatMap((cls: any) => {
    if (!Array.isArray(cls.preGeneratedClassSessions)) return []

    return cls.preGeneratedClassSessions.map((inst: any, idx: number) => ({
      id: `${cls._id}-${idx}`,
      title: cls.classTitle,
      start: inst.sessionStartDateTime,
      end: inst.sessionEndDateTime,
      display: "block",
      extendedProps: {
        instructor: cls.instructor?.name || "Unknown",
        room: cls.room?.roomName || "Unknown",
      },
    }))
  })

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      {/* Mobile Hamburger Menu Button */}
      <button
        className="menu-btn fixed top-4 left-4 z-50 md:hidden bg-white p-3 rounded-full shadow-lg text-slate-700 hover:bg-slate-100 transition"
        onClick={toggleSidebar}
        aria-label="Toggle menu"
      >
        {isSidebarOpen ? <CloseIcon size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <aside
        className={`sidebar fixed md:static inset-y-0 left-0 z-40 w-72 bg-white border-r border-slate-200 p-6 transform transition-transform duration-300 ease-in-out md:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } md:relative md:translate-x-0 flex flex-col shadow-2xl md:shadow-none overflow-y-auto`}
      >
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <CalendarIcon size={24} />
            </div>
            <span className="text-xl font-bold tracking-tight">Schedulr</span>
          </div>
          <button
            className="md:hidden text-slate-500 hover:text-slate-900"
            onClick={toggleSidebar}
            aria-label="Close menu"
          >
            <CloseIcon size={24} />
          </button>
        </div>

        <nav className="flex-1 space-y-2">
          <button
            onClick={() => {
              setActiveTab("schedule")
              setIsSidebarOpen(false)
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === "schedule"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <LayoutDashboard size={20} />
            <span className="font-semibold">Schedule</span>
          </button>
          <button
            onClick={() => {
              setActiveTab("instructors")
              setIsSidebarOpen(false)
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === "instructors"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <Users size={20} />
            <span className="font-semibold">Instructors</span>
          </button>
          <button
            onClick={() => {
              setActiveTab("rooms")
              setIsSidebarOpen(false)
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === "rooms"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <MapPin size={20} />
            <span className="font-semibold">Rooms</span>
          </button>
        </nav>
      </aside>

      {/* Mobile Backdrop */}
      {isSidebarOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/40 z-30 backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 md:p-8">
          {/* Header */}
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 sticky top-0 bg-slate-50 z-10 py-4">
            <div className="flex items-center gap-4">
              <button
                className="md:hidden text-slate-700"
                onClick={toggleSidebar}
                aria-label="Open menu"
              >
                <Menu size={28} />
              </button>
              <h1 className="text-2xl md:text-3xl font-black text-slate-900 capitalize">
                {activeTab}
              </h1>
            </div>

            {activeTab === "schedule" && (
              <div className="flex items-center gap-3 flex-wrap">
                <div className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm flex">
                  <button
                    onClick={() => setScheduleView("calendar")}
                    className={`px-4 py-2 rounded-xl text-sm font-bold transition ${
                      scheduleView === "calendar"
                        ? "bg-slate-900 text-white"
                        : "text-slate-500"
                    }`}
                  >
                    Calendar
                  </button>
                  <button
                    onClick={() => setScheduleView("list")}
                    className={`px-4 py-2 rounded-xl text-sm font-bold transition ${
                      scheduleView === "list"
                        ? "bg-slate-900 text-white"
                        : "text-slate-500"
                    }`}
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
                    eventClassNames={(arg) => {
                      const isPast = new Date(arg.event.start!) < new Date()
                      return isPast ? ["event-past"] : []
                    }}
                    eventContent={(arg) => {
                      const { event, view } = arg
                      const instructor = event.extendedProps.instructor
                      const room = event.extendedProps.room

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

      {/* Modals */}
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
        onDeleteEntire={(id) => openDeleteModal("entire", id)}
        onCancelInstance={(seriesId, sessionId) =>
          openDeleteModal("instance", sessionId, seriesId)
        }
        onEdit={handleEditSeries}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false)
          setDeleteTarget(null)
        }}
        onConfirm={confirmDelete}
        title={
          deleteTarget?.type === "entire"
            ? "Delete Entire Series?"
            : "Cancel This Session?"
        }
        message={
          deleteTarget?.type === "entire"
            ? "This will permanently delete the entire class series and all its sessions. This action cannot be undone."
            : "This will cancel only this specific occurrence. The rest of the series will remain unchanged."
        }
        confirmText={
          deleteTarget?.type === "entire" ? "Delete Series" : "Cancel Session"
        }
      />
    </div>
  )
}
