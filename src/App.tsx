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
} from "lucide-react"
import CreateClassModal from "./components/CreateClassModal"
import ListView from "./components/ListView"
import ResourceManager from "./components/ResourcesManagement"
import ClassDetailsModal from "./components/ClassDetailModal"

// API Base URL
const API_URL = "http://localhost:3001/api"

const App = () => {
  // Navigation State
  const [activeTab, setActiveTab] = useState<
    "schedule" | "instructors" | "rooms"
  >("schedule")
  const [scheduleView, setScheduleView] = useState<"calendar" | "list">(
    "calendar",
  )

  // Data State
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)

  // 1. Add these states to your App.tsx
  const [selectedClass, setSelectedClass] = useState<any>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)

  useEffect(() => {
    fetchClasses()
  }, [])

  const fetchClasses = async () => {
    setLoading(true)
    try {
      const response = await axios.get(`${API_URL}/classes?limit=200`)
      console.log("Fetched Classes:", response.data.data)
      setClasses(response.data.data)
    } catch (err) {
      console.error("Error fetching classes", err)
    } finally {
      setLoading(false)
    }
  }

  // 2. Update the FullCalendar eventClick handler
  const handleEventClick = (info: any) => {
    // Get the original ID (removing the instance suffix if any)
    const originalId = info.event.id.split("-")[0]

    // Find the full class object from our state
    const classObj = classes.find((c: any) => c._id === originalId)

    if (classObj) {
      setSelectedClass(classObj)
      setIsDetailsOpen(true)
    }
  }

  // 3. Add Delete logic
  const handleDeleteClass = async (id: string) => {
    console.log("Delete ID:", id)
    if (window.confirm("This will remove all recurring instances. Proceed?")) {
      try {
        await axios.delete(`http://localhost:3001/api/classes/${id}`)
        setIsDetailsOpen(false)
        fetchClasses() // Refresh list
      } catch (err) {
        alert("Failed to delete.")
      }
    }
  }

  // 3. Click handler for the List View
  const handleRowClick = (classId: string) => {
    const classObj = classes.find((c: any) => c._id === classId)
    if (classObj) {
      setSelectedClass(classObj)
      setIsDetailsOpen(true)
    }
  }

  // Format data for FullCalendar (Flattening the instances)
  // Change this block in your App.tsx
  const events = classes.flatMap((c: any) => {
    // 1. Change scheduleInstances to preGeneratedClassSessions
    if (Array.isArray(c.preGeneratedClassSessions)) {
      return c.preGeneratedClassSessions.map(
        (instance: any, index: number) => ({
          id: `${c._id}-${index}`,
          title: c.classTitle, // 2. Change title to classTitle
          start: instance.sessionStartDateTime, // 3. Change start to sessionStartDateTime
          end: instance.sessionEndDateTime, // 4. Change end to sessionEndDateTime
          backgroundColor: "#4f46e5",
          borderColor: "#4f46e5",
          extendedProps: {
            instructor: c.instructorDetails?.name,
            room: c.roomDetails?.roomName,
          },
        }),
      )
    }
    return []
  })

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900">
      {/* SIDEBAR */}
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
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === "schedule" ? "bg-indigo-600 text-white shadow-md shadow-indigo-100" : "text-slate-500 hover:bg-slate-50"}`}
          >
            <LayoutDashboard size={20} />{" "}
            <span className="font-semibold">Class Schedule</span>
          </button>

          <button
            onClick={() => setActiveTab("instructors")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === "instructors" ? "bg-indigo-600 text-white shadow-md shadow-indigo-100" : "text-slate-500 hover:bg-slate-50"}`}
          >
            <Users size={20} />{" "}
            <span className="font-semibold">Instructors</span>
          </button>

          <button
            onClick={() => setActiveTab("rooms")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === "rooms" ? "bg-indigo-600 text-white shadow-md shadow-indigo-100" : "text-slate-500 hover:bg-slate-50"}`}
          >
            <MapPin size={20} /> <span className="font-semibold">Rooms</span>
          </button>
        </nav>

        <div className="pt-6 border-t border-slate-100">
          <div className="bg-slate-50 rounded-2xl p-4">
            <p className="text-xs font-bold text-slate-400 mb-1">Status</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              <span className="text-sm font-medium text-slate-700">
                System Online
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-8">
          {/* HEADER */}
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
            <div>
              <h1 className="text-3xl font-black text-slate-900 capitalize">
                {activeTab === "schedule"
                  ? "Class Schedule"
                  : `${activeTab} Management`}
              </h1>
              <p className="text-slate-500 mt-1">
                {activeTab === "schedule"
                  ? "Plan, track, and manage all your recurring educational sessions."
                  : `Manage your ${activeTab} database.`}
              </p>
            </div>

            {activeTab === "schedule" && (
              <div className="flex items-center gap-3 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
                <button
                  onClick={() => setScheduleView("calendar")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition ${scheduleView === "calendar" ? "bg-slate-900 text-white" : "text-slate-500 hover:bg-slate-50"}`}
                >
                  <CalendarIcon size={16} /> Calendar
                </button>
                <button
                  onClick={() => setScheduleView("list")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition ${scheduleView === "list" ? "bg-slate-900 text-white" : "text-slate-500 hover:bg-slate-50"}`}
                >
                  <List size={16} /> Timeline
                </button>
              </div>
            )}

            {activeTab === "schedule" && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl flex items-center gap-2 transition-all shadow-lg shadow-indigo-200 font-bold"
              >
                <Plus size={20} /> Create Class
              </button>
            )}
          </header>

          {/* DYNAMIC CONTENT */}
          {loading ? (
            <div className="flex flex-col justify-center items-center h-96 bg-white rounded-3xl border border-slate-100">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
              <p className="text-slate-400 font-medium">
                Loading data from server...
              </p>
            </div>
          ) : (
            <div className="animate-in fade-in duration-500">
              {activeTab === "schedule" && (
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden p-8">
                  {scheduleView === "calendar" ? (
                    <div className="calendar-container">
                      <FullCalendar
                        plugins={[dayGridPlugin, timeGridPlugin, listPlugin]}
                        initialView="timeGridWeek"
                        headerToolbar={{
                          left: "prev,next today",
                          center: "title",
                          right: "dayGridMonth,timeGridWeek,timeGridDay",
                        }}
                        events={events}
                        height="70vh"
                        allDaySlot={false}
                        slotMinTime="06:00:00"
                        eventClick={handleEventClick} // <--- Check this line
                        eventDidMount={(info) => {
                          const eventDate = new Date(info.event.start || "")
                          const today = new Date()

                          // If the event is in the past, make it look faded
                          if (eventDate < today) {
                            info.el.style.opacity = "0.5"
                            info.el.style.filter = "grayscale(50%)"
                          }
                        }}
                      />
                    </div>
                  ) : (
                    <ListView
                      classes={classes}
                      onRowClick={handleRowClick} // <--- Pass the new handler
                    />
                  )}
                </div>
              )}

              {activeTab === "instructors" && (
                <ResourceManager
                  type="instructors"
                  // title="Instructors"
                  // onUpdate={fetchClasses}
                />
              )}

              {activeTab === "rooms" && (
                <ResourceManager
                  type="rooms"
                  // title="Rooms & Venues"
                  // onUpdate={fetchClasses}
                />
              )}
            </div>
          )}
        </div>
      </main>

      {/* MODAL */}
      <CreateClassModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchClasses}
      />

      {/* Class Details Modal */}
      <ClassDetailsModal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        classData={selectedClass}
        onDelete={handleDeleteClass}
        onEdit={(id) => {
          console.log("Edit ID:", id)
          // Optional: Logic to open CreateClassModal in Edit mode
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
export default App
