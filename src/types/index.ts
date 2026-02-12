export interface ClassInstance {
  _id: string
  title: string
  instructorDetails?: { name: string }
  roomDetails?: { roomName: string }
  scheduleInstances: {
    start: string
    end: string
  }
}
