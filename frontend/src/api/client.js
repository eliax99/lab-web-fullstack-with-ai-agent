import { getToken } from "./auth"

export async function chatStream(message, session_id) {
  const res = await fetch(
    `${import.meta.env.VITE_API_URL}/api/chat/stream`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify({ message, session_id })
    }
  )

  return res
}