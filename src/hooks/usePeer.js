import { useState, useEffect, useCallback, useRef } from 'react'
import { joinRoom } from 'trystero/nostr'

const APP_ID = 'ply-chess-v1'

export function usePeer(roomId) {
  const [peers, setPeers] = useState([])
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState(null)
  const roomRef = useRef(null)
  const sendMoveRef = useRef(null)
  const sendChatRef = useRef(null)
  const onMoveRef = useRef(null)
  const onChatRef = useRef(null)

  const join = useCallback((id) => {
    if (roomRef.current) {
      roomRef.current.leave()
    }

    try {
      const room = joinRoom({ appId: APP_ID }, id)
      roomRef.current = room

      room.onPeerJoin((peerId) => {
        setPeers((prev) => {
          const next = [...prev, peerId]
          setConnected(next.length > 0)
          return next
        })
      })

      room.onPeerLeave((peerId) => {
        setPeers((prev) => {
          const next = prev.filter((p) => p !== peerId)
          setConnected(next.length > 0)
          return next
        })
      })

      const [sendMove, getMove] = room.makeAction('move')
      const [sendChat, getChat] = room.makeAction('chat')

      sendMoveRef.current = sendMove
      sendChatRef.current = sendChat

      getMove((data) => {
        if (onMoveRef.current) onMoveRef.current(data)
      })

      getChat((data) => {
        if (onChatRef.current) onChatRef.current(data)
      })
    } catch (e) {
      setError(e.message)
    }
  }, [])

  const leave = useCallback(() => {
    if (roomRef.current) {
      roomRef.current.leave()
      roomRef.current = null
    }
    setPeers([])
    setConnected(false)
  }, [])

  const sendMove = useCallback((move) => {
    if (sendMoveRef.current) {
      sendMoveRef.current(move)
    }
  }, [])

  const sendChat = useCallback((msg) => {
    if (sendChatRef.current) {
      sendChatRef.current(msg)
    }
  }, [])

  const onMove = useCallback((handler) => {
    onMoveRef.current = handler
  }, [])

  const onChat = useCallback((handler) => {
    onChatRef.current = handler
  }, [])

  useEffect(() => {
    return () => {
      if (roomRef.current) {
        roomRef.current.leave()
      }
    }
  }, [])

  return {
    peers,
    connected,
    error,
    join,
    leave,
    sendMove,
    sendChat,
    onMove,
    onChat,
  }
}
