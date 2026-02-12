import { useState, useEffect } from "react"
import ListView from "./components/ListView"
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
} from "lucide-react"
import axios from "axios"
import { toast } from "sonner"
import ResourcesManagement from "./components/resources/ResourcesManagement"
import ClassDetailsModal from "./components/ClassDetailModal"
import CreateClassModal from "./components/class/CreateClassModal"

// ── API Base ────────────────────────────────────────────────────────────────
const API_URL = "http://localhost:3001/api"

// ── Main App Component ──────────────────────────────────────────────────────
export default function App() {
  // ── Navigation & View State ───────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState<
    "schedule" | "instructors" | "rooms"
  >("schedule")
  const [scheduleView, setScheduleView] = useState<"calendar" | "list">(
    "calendar",
  )

  // ── Data & UI State ────────────────────────────────────────────────────────
  const [classes, setClasses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [selectedClass, setSelectedClass] = useState<any>(null)
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false)

  // ── Fetch all classes on mount ─────────────────────────────────────────────
  useEffect(() => {
    fetchClasses()
  }, [])

  const fetchClasses = async () => {
    setLoading(true)
    try {
      const res = await axios.get(`${API_URL}/classes?limit=200`)
      setClasses(res.data.data || [])
    } catch (err) {
      console.error("Failed to load classes:", err)
    } finally {
      setLoading(false)
    }
  }

  // ── Event Handlers ─────────────────────────────────────────────────────────
  const handleEventClick = (info: any) => {
    const originalId = info.event.id.split("-")[0]
    const found = classes.find((c) => c._id === originalId)
    if (found) {
      setSelectedClass(found)
      setIsDetailsModalOpen(true)
    }
  }

  const handleRowClick = (classId: string) => {
    const found = classes.find((c) => c._id === classId)
    if (found) {
      setSelectedClass(found)
      setIsDetailsModalOpen(true)
    }
  }

  const handleDeleteClass = async (id: string) => {
    if (!window.confirm("Delete this class series and all its instances?"))
      return

    try {
      await axios.delete(`${API_URL}/classes/${id}`)
      setIsDetailsModalOpen(false)
      fetchClasses()
      toast.success("Class series deleted")
    } catch (err) {
      toast.error("Failed to delete class")
    }
  }

  // ── Flatten preGeneratedClassSessions into FullCalendar events ─────────────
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
        instructor: cls.instructorDetails?.name || "Unknown",
        room: cls.roomDetails?.roomName || "Unknown",
      },
    }))
  })

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900">
      {/* ── Sidebar Navigation ──────────────────────────────────────────────── */}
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

      {/* ── Main Content ─────────────────────────────────────────────────────── */}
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
                  onClick={() => setIsCreateModalOpen(true)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl flex items-center gap-2 shadow-lg shadow-indigo-200 font-bold transition"
                >
                  <Plus size={20} /> New Class
                </button>
              </div>
            )}
          </header>

          {/* Content Area */}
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
                      eventClick={handleEventClick}
                      eventDidMount={(info) => {
                        const eventDate = new Date(info.event.startStr)
                        if (eventDate < new Date()) {
                          info.el.style.opacity = "0.5"
                          info.el.style.filter = "grayscale(50%)"
                        }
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

      {/* ── Modals ───────────────────────────────────────────────────────────── */}
      <CreateClassModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={fetchClasses}
      />

      <ClassDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        classData={selectedClass}
        onDelete={handleDeleteClass}
        onEdit={(id) => {
          console.log("TODO: Open edit modal for ID:", id)
          // Later: setIsCreateModalOpen(true) + pass edit data
        }}
      />
    </div>
  )
}

// // List View Component
// const ListView = ({ classes }: { classes: any[] }) => {
//   // 1. Flatten the classes into individual sessions for the list
//   const allSessions = classes.flatMap((classItem) => {
//     // Check if scheduleInstances exists and is an array
//     if (
//       !classItem.scheduleInstances ||
//       !Array.isArray(classItem.scheduleInstances)
//     ) {
//       return []
//     }

//     return classItem.scheduleInstances.map((session: any, index: number) => ({
//       uniqueKey: `${classItem._id}-${index}`,
//       title: classItem.title,
//       instructor: classItem.instructorDetails?.name || "No Instructor",
//       room: classItem.roomDetails?.roomName || "No Room",
//       start: new Date(session.start),
//       end: new Date(session.end),
//       type: classItem.recurrenceType,
//     }))
//   })

//   // 2. Sort sessions by date (Soonest first)
//   const sortedSessions = allSessions.sort(
//     (a, b) => a.start.getTime() - b.start.getTime(),
//   )

//   if (sortedSessions.length === 0) {
//     return (
//       <div className="text-center py-20">
//         <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
//           <List className="text-slate-300" size={30} />
//         </div>
//         <h3 className="text-slate-500 font-medium">
//           No class sessions scheduled yet.
//         </h3>
//       </div>
//     )
//   }

//   return (
//     <div className="overflow-x-auto">
//       <table className="w-full text-left">
//         <thead>
//           <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
//             <th className="px-4 py-4">Class Details</th>
//             <th className="px-4 py-4">Instructor</th>
//             <th className="px-4 py-4">Room</th>
//             <th className="px-4 py-4">Date & Time</th>
//             <th className="px-4 py-4">Frequency</th>
//           </tr>
//         </thead>
//         <tbody className="divide-y divide-slate-50">
//           {sortedSessions.map((session) => (
//             <tr
//               key={session.uniqueKey}
//               className="hover:bg-slate-50/50 transition"
//             >
//               <td className="px-4 py-4">
//                 <p className="font-bold text-slate-800">{session.title}</p>
//               </td>
//               <td className="px-4 py-4 text-slate-600 text-sm">
//                 <div className="flex items-center gap-2">
//                   <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-[10px] font-bold">
//                     {session.instructor.charAt(0)}
//                   </div>
//                   {session.instructor}
//                 </div>
//               </td>
//               <td className="px-4 py-4 text-slate-600 text-sm">
//                 <span className="bg-slate-100 px-2 py-1 rounded text-xs font-medium">
//                   {session.room}
//                 </span>
//               </td>
//               <td className="px-4 py-4 text-slate-600 text-sm">
//                 <p className="font-medium text-slate-700">
//                   {format(session.start, "EEEE, MMM d")}
//                 </p>
//                 <p className="text-xs text-slate-400">
//                   {format(session.start, "h:mm a")} -{" "}
//                   {format(session.end, "h:mm a")}
//                 </p>
//               </td>
//               <td className="px-4 py-4">
//                 <span
//                   className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
//                     session.type === "none"
//                       ? "bg-slate-100 text-slate-500"
//                       : "bg-green-100 text-green-600"
//                   }`}
//                 >
//                   {session.type}
//                 </span>
//               </td>
//             </tr>
//           ))}
//         </tbody>
//       </table>
//     </div>
//   )
// }
// export default App
