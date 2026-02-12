// src/components/ResourcesManagement/ResourcesManagement.tsx
import React, { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import ResourceHeader from "./ResourceHeader"
import ResourceGrid from "./ResourceGrid"
import ResourceFormModal from "./ResourceFormModal"

// ── Types ────────────────────────────────────────────────────────────────────
interface ResourceItem {
  _id: string
  name?: string
  roomTypeName?: string
  roomName?: string
  email?: string
  seatingCapacity?: number
  roomTypeReference?: { _id: string; roomTypeName: string }
  [key: string]: any
}

interface ResourcesManagementProps {
  type: "instructors" | "rooms"
}

// ── Main Component ───────────────────────────────────────────────────────────
export default function ResourcesManagement({
  type,
}: ResourcesManagementProps) {
  // ── State ──────────────────────────────────────────────────────────────────
  const [roomSubTab, setRoomSubTab] = useState<"physical" | "types">("physical") // only used for rooms
  const [items, setItems] = useState<ResourceItem[]>([])
  const [roomTypes, setRoomTypes] = useState<ResourceItem[]>([]) // for dropdown in physical rooms
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<ResourceItem | null>(null) // null = create mode

  // ── Fetch data when type or sub-tab changes ────────────────────────────────
  useEffect(() => {
    fetchData()
  }, [type, roomSubTab])

  const fetchData = async () => {
    setLoading(true)
    try {
      if (type === "instructors") {
        const res = await axios.get("http://localhost:3001/api/instructors")
        setItems(res.data.data || [])
      } else {
        // For rooms: fetch both types and physical rooms
        const [typesRes, physicalRes] = await Promise.all([
          axios.get("http://localhost:3001/api/rooms/types"),
          axios.get("http://localhost:3001/api/rooms/physical"),
        ])
        setRoomTypes(typesRes.data.data || [])
        setItems(
          roomSubTab === "types"
            ? typesRes.data.data
            : physicalRes.data.data || [],
        )
      }
    } catch (err) {
      console.error(`Failed to load ${type}:`, err)
      toast.error(`Failed to load ${type}`)
    } finally {
      setLoading(false)
    }
  }

  // ── CRUD Handlers ──────────────────────────────────────────────────────────
  const handleSave = async (formData: any) => {
    let url = `http://localhost:3001/api/${type}`
    if (type === "rooms") url = `${url}/${roomSubTab}`

    try {
      if (editingItem?._id) {
        // Update
        await axios.put(`${url}/${editingItem._id}`, formData)
        toast.success("Updated successfully")
      } else {
        // Create
        await axios.post(url, formData)
        toast.success("Created successfully")
      }
      setIsModalOpen(false)
      setEditingItem(null)
      fetchData()
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Operation failed")
    }
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm("This action cannot be undone. Delete?")) return

    let url = `http://localhost:3001/api/${type}`
    if (type === "rooms") url = `${url}/${roomSubTab}`

    try {
      await axios.delete(`${url}/${id}`)
      toast.success("Deleted successfully")
      fetchData()
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Delete failed")
    }
  }

  const openCreateModal = () => {
    setEditingItem(null)
    setIsModalOpen(true)
  }

  const openEditModal = (item: ResourceItem) => {
    setEditingItem(item)
    setIsModalOpen(true)
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header + Sub-tabs (for rooms) */}
      <ResourceHeader
        type={type}
        roomSubTab={roomSubTab}
        setRoomSubTab={setRoomSubTab}
        onCreate={openCreateModal}
      />

      {/* Grid of resource cards */}
      <ResourceGrid
        type={type}
        items={items}
        roomSubTab={roomSubTab}
        loading={loading}
        onEdit={openEditModal}
        onDelete={handleDelete}
      />

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <ResourceFormModal
          type={type}
          roomSubTab={roomSubTab}
          roomTypes={roomTypes}
          initialData={editingItem}
          onSave={handleSave}
          onClose={() => {
            setIsModalOpen(false)
            setEditingItem(null)
          }}
        />
      )}
    </div>
  )
}
