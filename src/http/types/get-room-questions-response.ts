export type GetRoomQuestionsAPIResponse = Array<{
  id: string
  question: string
  answer?: boolean | null
  createdAt: string
}>
