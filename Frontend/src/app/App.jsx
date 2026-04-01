import React, { useEffect, useState } from 'react'
import {Editor} from '@monaco-editor/react'
import { MonacoBinding } from "y-monaco";
import './App.css'
import { useRef } from 'react';
import * as Y from 'yjs'
import { SocketIOProvider } from "y-socket.io";
import { useMemo } from 'react';

const App = () => {
  
  const [username, setUsername] = useState((new URLSearchParams(window.location.search)).get('username') || '')
  const [users, setUsers] = useState([])
  const editorRef = useRef(null)
  const ydoc = useMemo(()=>new Y.Doc(),[])
  const yText = useMemo(()=>ydoc.getText('monaco'),[])
  const handleMount = (editor)=>{
    editorRef.current = editor
    new MonacoBinding(yText,editorRef.current.getModel(),new Set([editorRef.current]))
    
  }
  useEffect(() => {
    console.log(username)
    if (username)
    {
      const provider = new  SocketIOProvider("http://localhost:3000","monaco",ydoc,{autoConnect:true})
      provider.awareness.setLocalStateField("user",{username})
      
      
      const states = Array.from(provider.awareness.getStates().values())
      setUsers(states.filter(state => state.user && state.user.username).map(state => state.user))
      console.log(states)
      
      provider.awareness.on("change",()=>{
        const states = Array.from(provider.awareness.getStates().values())
        setUsers(states.filter(state => state.user && state.user.username).map(state => state.user))
      })

      const handleBeforeUnload = ()=>{
        provider.awareness.setLocalStateField('user',null)
      }

      window.addEventListener('beforeunload',handleBeforeUnload)

      

      return () => {
        provider.disconnect()
        window.removeEventListener('beforeunload',handleBeforeUnload)
      }
    }
  
  }, [username])
  

  const handleJoin = (e)=>{
    e.preventDefault()

    setUsername(e.target.username.value)
    window.history.pushState(null, '', `?username=${e.target.username.value}`)
    
  }

  if (!username)
  {
    return (
      <main className='h-screen w-full bg-gray-950 text-white flex gap-4 p-3 items-center justify-center'>
        <form onSubmit={handleJoin} className="flex flex-col gap-4">
          <input type="text" placeholder='Enter your name' name='username' className='p-2 rounded-lg bg-gray-800 text-white'  />
          <button className='p-2 rounded-lg text-gray-950 bg-amber-50 font-bold'>Join</button>
        </form>
      </main>
    )
  }
  return (
    <div className='h-screen w-full bg-gray-950 text-white flex gap-4 p-3'>
      <aside className='w-1/4 h-full bg-amber-50 rounded-lg'>
        <h2 className='text-gray-950 text-xl font-bold p-3 border-b border-gray-300'>Users</h2>
        <ul className='p-3 flex flex-col gap-2'>
          {users.map((user,index)=>(
            <li key={index} className='p-2 bg-gray-800 rounded-lg'>{user.username}</li>
          ))}
        </ul>
      </aside>
      <section className='w-3/4 bg-neutral-800 rounded-lg overflow-hidden'>
        <Editor height='100%' defaultLanguage='javascript' defaultValue='// Some Comment' theme='vs-dark' onMount={handleMount}/>
      </section>
    </div>
  )
}

export default App