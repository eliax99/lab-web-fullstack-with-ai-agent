const TOKEN_KEY = "token"

export const login = (email, password) => {
  localStorage.setItem(TOKEN_KEY, password)
}

export const logout = () => {
  localStorage.removeItem(TOKEN_KEY)
}

export const getToken = () => {
  return localStorage.getItem(TOKEN_KEY)
}