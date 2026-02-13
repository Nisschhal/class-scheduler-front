# 🎨 Schedulr Frontend

A modern, highly interactive **React 19** application designed for complex calendar management. This frontend provides a seamless user experience for scheduling one-time events and sophisticated recurring class series.

---

## 🚀 Tech Stack

- **Framework:** React 19 (Latest version with Concurrent rendering)
- **Build Tool:** Vite 7 (Blazing fast HMR)
- **Language:** TypeScript (Strict type safety for schedule objects)
- **Styling:** Tailwind CSS v4 (Modern, utility-first CSS)
- **Calendar:** FullCalendar v6 (DayGrid, TimeGrid, and List views)
- **Components:** Radix UI primitives & Shadcn/UI
- **Icons:** Lucide-react
- **Notifications:** Sonner (Toast management)
- **Networking:** Axios (With standardized response interceptors)

---

## ✨ Core Features

### 1. Unified Calendar Dashboard

Leverages **FullCalendar** to provide three distinct views:

- **TimeGrid (Week/Day):** Perfect for managing hourly slots and detecting gaps.
- **DayGrid (Month):** High-level overview of the monthly schedule with solid-block events.
- **List View:** A clean, searchable agenda view for upcoming sessions.

### 2. Sophisticated Recurrence UI

The "New Class" modal supports complex logic without overwhelming the user:

- **Visual Pickers:** Select weekdays or specific monthly dates.
- **Manual Date Selection:** Uses `react-multi-date-picker` for non-patterned custom schedules.
- **Dynamic Slots:** Add and remove multiple time slots for a single recurrence rule.

### 3. Contextual Class Management

- **Details Modal:** View instructor, room, and specific instance details with a single click.
- **Intelligent Editing:** Choose between editing a **single instance** (detaching it from the series) or the **entire series**.
- **Real-time Feedback:** Detailed "Conflict" alerts if the backend detects double-booking.

---

## 🛠 UI/UX Highlights

- **Asia/Kathmandu Sync:** Fully aligned with the backend timezone logic to ensure local time accuracy.
- **Custom Event Rendering:** Calendar events display Instructor and Room names directly in the event block for immediate recognition.
- **Responsive Sidebar:** Collapsible navigation for managing Instructors, Rooms, and Schedules.
- **Accessibility:** Built using Radix UI primitives to ensure high keyboard and screen-reader compatibility.

---

## 🚀 Getting Started

### 🐳 Running with Docker

The frontend is designed to run in a containerized environment, exposing Vite's dev server to the host.

1.  **Navigate to the root folder**
2.  **Run the orchestrator:**
    ```bash
    docker compose up --build
    ```
    _The frontend will be accessible at `http://localhost:5173`._

### 💻 Local Development

1.  **Install dependencies:**
    ```bash
    npm install
    ```
2.  **Configuration:** Create a `.env` file:
    ```env
    VITE_API_URL=http://localhost:3001/api
    ```
3.  **Run Dev Server:**
    ```bash
    npm run dev
    ```

---

## 📂 Project Structure

- `src/components/class`: Modals and forms for class creation/editing.
- `src/components/resources`: Management views for Instructors and Rooms.
- `src/components/ListView`: The tabular alternative to the calendar.
- `src/hooks`: Custom hooks for API interaction and state management.
- `src/styles`: Tailwind 4 configurations and FullCalendar CSS overrides.

---

## 📖 Key Scripts

- `npm run dev`: Starts the Vite dev server with Hot Module Replacement.
- `npm run build`: Compiles TypeScript and builds the production-ready dist folder.
- `npm run lint`: Checks the code for ESLint rule violations.
