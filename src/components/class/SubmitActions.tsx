// src/components/CreateClassModal/SubmitActions.tsx
import React from "react"
import { ArrowRight } from "lucide-react"

interface SubmitActionsProps {
  loading: boolean
  onClose: () => void
  isEditMode: boolean
}

export default function SubmitActions({
  loading,
  onClose,
  isEditMode,
}: SubmitActionsProps) {
  return (
    <div className="flex gap-4 pt-6 border-t border-slate-100 mt-8">
      <button
        type="button"
        onClick={onClose}
        className="flex-1 py-4 px-6 border border-slate-300 rounded-2xl font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
      >
        Cancel
      </button>

      <button
        type="submit"
        disabled={loading}
        className={`flex-1 py-4 px-6 bg-indigo-600 text-white rounded-2xl font-semibold shadow-lg shadow-indigo-200/40 hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-200/50 transition-all flex items-center justify-center gap-2 ${
          loading ? "opacity-70 cursor-not-allowed" : ""
        }`}
      >
        {loading ? (
          <>Processing…</>
        ) : (
          <>
            {isEditMode ? "Save Changes" : "Create Series"}{" "}
            <ArrowRight size={16} />
          </>
        )}
      </button>
    </div>
  )
}
