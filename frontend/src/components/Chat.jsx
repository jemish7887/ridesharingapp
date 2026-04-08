import React, { useState, useEffect, useRef } from 'react'

const Chat = ({ socket, receiverId, receiverType, isOpen, setIsOpen }) => {
    const [message, setMessage] = useState('')
    const [messages, setMessages] = useState([])
    const scrollRef = useRef(null)

    useEffect(() => {
        if (socket) {
            socket.on('receive-message', (data) => {
                setMessages((prev) => [...prev, { text: data.message, sender: 'other' }])
            })
        }

        return () => {
            if (socket) {
                socket.off('receive-message')
            }
        }
    }, [socket])

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const handleSendMessage = () => {
        if (message.trim()) {
            socket.emit('send-message', {
                receiverId,
                receiverType,
                message
            })
            setMessages((prev) => [...prev, { text: message, sender: 'me' }])
            setMessage('')
        }
    }

    if (!isOpen) return null

    return (
        <div className='fixed bottom-0 left-0 w-full h-[70%] bg-white z-[1000] flex flex-col rounded-t-3xl shadow-2xl transition-transform duration-300'>
            <div className='p-4 border-b flex justify-between items-center bg-gray-50 rounded-t-3xl'>
                <h3 className='text-xl font-bold text-gray-800'>Chat with {receiverType === 'user' ? 'Rider' : 'Captain'}</h3>
                <button
                    onClick={() => setIsOpen(false)}
                    className='text-2xl text-gray-500 hover:text-gray-800 transition-colors'
                >
                    <i className="ri-close-line"></i>
                </button>
            </div>

            <div className='flex-1 overflow-y-auto p-4 space-y-4'>
                {messages.length === 0 && (
                    <div className='flex flex-col items-center justify-center h-full text-gray-400'>
                        <i className="ri-chat-3-line text-5xl mb-2"></i>
                        <p>No messages yet. Say hi!</p>
                    </div>
                )}
                {messages.map((msg, index) => (
                    <div
                        key={index}
                        className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div
                            className={`max-w-[80%] p-3 rounded-2xl ${msg.sender === 'me'
                                    ? 'bg-black text-white rounded-br-none'
                                    : 'bg-gray-100 text-gray-800 rounded-bl-none'
                                }`}
                        >
                            <p className='text-sm'>{msg.text}</p>
                        </div>
                    </div>
                ))}
                <div ref={scrollRef} />
            </div>

            <div className='p-4 border-t flex items-center gap-2 bg-white pb-8'>
                <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Type a message..."
                    className='flex-1 bg-gray-100 border-none outline-none p-3 px-4 rounded-full text-sm'
                />
                <button
                    onClick={handleSendMessage}
                    className='bg-black text-white h-10 w-10 flex items-center justify-center rounded-full hover:bg-gray-800 transition-colors'
                >
                    <i className="ri-send-plane-2-fill"></i>
                </button>
            </div>
        </div>
    )
}

export default Chat
