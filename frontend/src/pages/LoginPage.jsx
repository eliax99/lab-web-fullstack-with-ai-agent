import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"

export default function LoginPage() {
  const { login } = useAuth()
  const nav = useNavigate()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("demo-token-12345")

  const handleSubmit = (e) => {
    e.preventDefault()
    login(email, password)
    nav("/chat")
  }

  return (
    <div style={{ padding: 40 }}>
      <h2>Login</h2>

      <form onSubmit={handleSubmit}>
        <input
          placeholder="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <br />

        <input
          placeholder="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <br />

        <button type="submit">Entrar</button>
      </form>
    </div>
  )
}