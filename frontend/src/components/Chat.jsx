import { useState } from "react"
import { getToken } from "../api/auth"

export default function Chat() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)

  const sendMessage = async () => {
    const session_id = "1"

    setMessages((m) => [...m, { role: "user", content: input }])

    const userInput = input
    setInput("")
    setLoading(true)

    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/api/chat/stream`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify({
          message: userInput,
          session_id
        })
      }
    )

    if (!res.body) {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "Error de conexión" }
      ])
      setLoading(false)
      return
    }

    const reader = res.body.getReader()
    const decoder = new TextDecoder()

    let assistantText = ""

    setMessages((m) => [...m, { role: "assistant", content: "" }])

    while (true) {
      const { value, done } = await reader.read()
      if (done) break

      const chunk = decoder.decode(value)
      const lines = chunk.split("\n")

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = line.replace("data: ", "")

          if (data === "[DONE]") {
            setLoading(false)
            return
          }

          assistantText += data

          setMessages((prev) => {
            const copy = [...prev]
            copy[copy.length - 1] = {
              role: "assistant",
              content: assistantText
            }
            return copy
          })
        }
      }
    }

    setLoading(false)
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>Chat IA</h2>

      <div style={{ minHeight: 300 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ margin: 10 }}>
            <b>{m.role}:</b> {m.content}
          </div>
        ))}
      </div>

      <input
        value={input}
        disabled={loading}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Escribe..."
      />

      <button onClick={sendMessage} disabled={loading}>
        Enviar
      </button>
    </div>
  )
}