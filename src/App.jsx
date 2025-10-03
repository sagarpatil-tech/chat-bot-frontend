// App.jsx
import { useState, useEffect, useRef } from 'react'
import io from 'socket.io-client'
import './App.css'

// connect to backend (make sure backend runs on localhost:3000)
const socket = io("http://localhost:3000")


function App() {
  const [message, setMessage] = useState(null)
  const [chatHistory, setChatHistory] = useState([])
  const messagesEndRef = useRef(null)

  useEffect(() => {
    // Listen for bot responses
    socket.on("ai-message-response", (data) => {
      const botMessage = { text: data.response, sender: 'bot' }
      setChatHistory(prev => [...prev, botMessage])
    })

    // Cleanup on unmount
    return () => {
      socket.off("ai-message-response")
    }
  }, [])

  useEffect(() => {
  messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
}, [chatHistory])


  const handleSubmit = (e) => {
    e.preventDefault()
    if (!message.trim()) return

    // Add user message immediately
    const userMessage = { text: message, sender: 'user' }
    setChatHistory([...chatHistory, userMessage])

    // Send to backend via socket
    socket.emit("ai-message", message)

    // clear input
    setMessage('')
  }

  return (
    <div className="chat-container">
      <header className="chat-header">
        <h1>AI Assistant</h1>
      </header>

      <div className="chat-messages">
        {chatHistory.map((chat, index) => (
          <div key={index} className={`message-wrapper ${chat.sender}`}>
            <div className={`message ${chat.sender}`}>
              {chat.text}
            </div>
          </div>
        ))}
         <div ref={messagesEndRef}/>
      </div>

      <form onSubmit={handleSubmit} className="input-form">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="What's in your mind..."
          className="message-input"
        />
        <button type="submit" className="send-button">Send</button>
      </form>
    </div>
  )
}

export default App
