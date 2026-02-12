import React, { useState, useEffect } from "react"
import axios from "axios"
import {
  Plus,
  Trash2,
  Edit3,
  X,
  User,
  MapPin,
  Layers,
  Users,
  Info,
  ArrowRight,
} from "lucide-react"

const API_URL = "http://localhost:3001/api"

const ResourcesManagement = ({ type }: { type: "instructors" | "rooms" }) => {
  // Local state for Room Sub-tabs
  const [roomSubTab, setRoomSubTab] = useState<"physical" | "types">("physical")
  const [items, setItems] = useState([])
  const [roomTypes, setRoomTypes] = useState([]) // For the dropdown when creating Physical Rooms
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formData, setFormData] = useState<any>({})

  useEffect(() => {
    fetchData()
  }, [type, roomSubTab])

  const fetchData = async () => {
    setLoading(true)
    try {
      if (type === "instructors") {
        const res = await axios.get(`${API_URL}/instructors`)
        setItems(res.data.data)
      } else {
        // Fetch both because Physical Rooms need Type names
        const [types, physical] = await Promise.all([
          axios.get(`${API_URL}/rooms/types`),
          axios.get(`${API_URL}/rooms/physical`),
        ])
        setRoomTypes(types.data.data)
        setItems(roomSubTab === "types" ? types.data.data : physical.data.data)
      }
    } catch (err) {
      console.error("Failed to fetch resources")
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    let url = `${API_URL}/${type}`
    if (type === "rooms") url = `${API_URL}/rooms/${roomSubTab}`

    try {
      if (formData._id) {
        await axios.put(`${url}/${formData._id}`, formData)
      } else {
        await axios.post(url, formData)
        console.log("Created/Updated Resource:", formData)
      }
      setIsModalOpen(false)
      setFormData({})
      fetchData()
    } catch (err: any) {
      alert(err.response?.data?.message || "Operation failed")
    }
  }

  const handleDelete = async (id: string) => {
    if (
      !window.confirm(
        "Confirm deletion? This may affect existing class schedules.",
      )
    )
      return
    let url = `${API_URL}/${type}`
    if (type === "rooms") url = `${API_URL}/rooms/${roomSubTab}`

    try {
      await axios.delete(`${url}/${id}`)
      fetchData()
    } catch (err: any) {
      alert(err.response?.data?.message || "Delete failed")
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            {type === "instructors"
              ? "Instructor Directory"
              : "Facility Management"}
          </h2>
          <p className="text-slate-500 text-sm">
            Manage {type} and availability.
          </p>
        </div>

        {type === "rooms" && (
          <div className="flex bg-slate-200/60 p-1 rounded-2xl gap-1">
            <button
              onClick={() => setRoomSubTab("physical")}
              className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${roomSubTab === "physical" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500"}`}
            >
              Locations
            </button>
            <button
              onClick={() => setRoomSubTab("types")}
              className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${roomSubTab === "types" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500"}`}
            >
              Categories
            </button>
          </div>
        )}
      </div>

      {/* ACTION CARD */}
      <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white flex justify-between items-center shadow-2xl shadow-slate-200 relative overflow-hidden">
        <div className="relative z-10">
          <h3 className="text-xl font-bold">
            Register New{" "}
            {type === "instructors"
              ? "Staff"
              : roomSubTab === "types"
                ? "Category"
                : "Room"}
          </h3>
          <p className="text-slate-400 text-sm">
            Fill in the details to update the system.
          </p>
        </div>
        <button
          onClick={() => {
            setFormData({})
            setIsModalOpen(true)
          }}
          className="relative z-10 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all active:scale-95"
        >
          Add Item
        </button>
        <div className="absolute -right-10 -bottom-10 opacity-10 text-white">
          {type === "instructors" ? <User size={150} /> : <MapPin size={150} />}
        </div>
      </div>

      {/* GRID VIEW */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item: any) => (
            <div
              key={item._id}
              className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl hover:border-indigo-100 transition-all group"
            >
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
                    onClick={() => {
                      setFormData(item)
                      setIsModalOpen(true)
                    }}
                    className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                  >
                    <Edit3 size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="p-2 text-slate-400 hover:text-rose-600 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              <h4 className="font-black text-slate-800 text-lg">
                {item.name || item.roomTypeName || item.roomName}
              </h4>
              <p className="text-sm text-slate-500 font-medium truncate">
                {item.email ||
                  (item.roomTypeReference
                    ? `${item.roomTypeReference.roomTypeName} • Cap: ${item.seatingCapacity}`
                    : "System Category")}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4">
          <div className="bg-white rounded-[3rem] p-10 w-full max-w-md shadow-2xl border border-white/20 animate-in zoom-in-95">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-black text-slate-900">Details</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-300 hover:text-slate-900 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {type === "instructors" ? (
                <>
                  <Input
                    label="Full Name"
                    value={formData.name}
                    onChange={(v: any) => setFormData({ ...formData, name: v })}
                    placeholder="e.g. John Doe"
                  />
                  <Input
                    label="Email"
                    value={formData.email}
                    onChange={(v: any) =>
                      setFormData({ ...formData, email: v })
                    }
                    placeholder="john@example.com"
                    type="email"
                  />
                </>
              ) : roomSubTab === "types" ? (
                <Input
                  label="Category Name"
                  value={formData.roomTypeName}
                  onChange={(v: any) => {
                    console.log("Updating roomTypeName to:", v)
                    setFormData({ ...formData, roomTypeName: v })
                    console.log("Current formData after change:", {
                      ...formData,
                      roomTypeName: v,
                    })
                  }}
                  placeholder="e.g. Science Lab"
                />
              ) : (
                <>
                  <Input
                    label="Room Name"
                    value={formData.roomName}
                    onChange={(v: any) =>
                      setFormData({ ...formData, roomName: v })
                    }
                    placeholder="Room 101"
                  />
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">
                      Category
                    </label>
                    <select
                      className="w-full border-2 border-slate-100 p-4 rounded-2xl bg-white font-bold outline-none appearance-none focus:border-indigo-500 transition-all"
                      value={
                        formData.roomTypeReference?._id ||
                        formData.roomTypeReference ||
                        ""
                      }
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          roomTypeReference: e.target.value,
                        })
                      }
                      required
                    >
                      <option value="">Select Category</option>
                      {roomTypes.map((t: any) => (
                        <option key={t._id} value={t._id}>
                          {t.roomTypeName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <Input
                    label="Seating Capacity"
                    type="number"
                    value={formData.seatingCapacity}
                    onChange={(v: any) =>
                      setFormData({ ...formData, seatingCapacity: v })
                    }
                    placeholder="20"
                  />
                </>
              )}

              <button
                type="submit"
                className="w-full bg-indigo-600 text-white py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
              >
                Save Record <ArrowRight size={16} />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

// Reusable Input Sub-component
const Input = ({ label, value, onChange, placeholder, type = "text" }: any) => (
  <div>
    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">
      {label}
    </label>
    <input
      type={type}
      className="w-full border-2 border-slate-100 p-4 rounded-2xl focus:border-indigo-500 outline-none font-bold placeholder:text-slate-300 transition-all"
      placeholder={placeholder}
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      required
    />
  </div>
)

export default ResourcesManagement
