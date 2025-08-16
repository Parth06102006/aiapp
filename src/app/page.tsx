'use client';
import { useState } from "react";
import axios, { AxiosError } from 'axios'
import Image from "next/image";
import SplashCursor from "./components/SplashCursor";

export default function Home() {
  const [message,setMessages] = useState<string>("");
  const [response,setResponse] = useState<string>("");
  const [streaming,setStreaming] = useState<boolean>(false);
  const [loading,setLoading] = useState<boolean>(false);
  const [streamResponse,setStreamResponse] = useState<string>("");

  const handleChat = async ()=>{
    setLoading(true);
    setResponse("")
    try {
      await axios.post("/api/chat",
        {messages:message},{
        headers:{
          'Content-Type':'application/json'
        }}
      ).then((res)=>{setResponse(res.data.response)})
      setLoading(false)

    } catch (error) {
      if(error instanceof AxiosError)
      {
        setResponse("Error" + error.message)
      }
      else if(error instanceof Error)
      {
        setResponse("Error" + error.message)
      }
      else
      {
        setResponse("Error in generating Response")
      }
    }
  }
  const handleStreamChat = async ()=>{
    setStreaming(true);
    setStreamResponse("")
    try {
      const res = await fetch("/api/chat-stream",{
        method:'POST',
        headers:{'Content-Type':'application/json',
        },
        body:JSON.stringify({messages:message})
    } )
      const reader = res.body?.getReader();
      if(!reader)
      {
        throw Error('No Stream Response Received')
      }
      const decoder = new TextDecoder()

      while(true)
      {
        const {value , done} = await reader.read();
        if(done) break;
        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')
        for(const line of lines)
        {
          if(line.startsWith("data: "))
            {
            const data = JSON.parse(line.slice(6))
            setStreamResponse((prev)=>prev+data)
          }
        }
      }

      setStreaming(false)

    } catch (error) {
      if(error instanceof AxiosError)
      {
        setStreamResponse("Error" + error.message)
      }
      else if(error instanceof Error)
      {
        setStreamResponse("Error" + error.message)
      }
      else
      {
        setStreamResponse("Error in generating Stream Response")
      }
    }
  }

  return (
    <>
    <SplashCursor/>
    <div className="flex flex-col items-center border m-5 p-4 rounded-3xl border-red-400 shadow-red-900 shadow-xl">
      <h1 className="bg-gradient-to-r from-red-500 to-yellow-400 bg-clip-text text-transparent text-4xl font-bold mb-6">Get started with AI Chat</h1>
      <div>
        <textarea name="" id="" value={message} onChange={(e)=>{setMessages(e.target.value)}}
          placeholder="Enter your message"
          rows={4}
          className="w-150 mx-[30px] mb-[10px] border p-3 rounded-2xl border-zinc-500 font-medium text-white placeholder:text-zinc-400"
          />
      </div>
      <div className="flex gap-3">
        <button className={loading ? "" : "bg-amber-600 px-4 py-2 rounded-2xl font-bold shadow shadow-amber-100 mb-6"} onClick={()=>{handleChat()}}>{loading ? (
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-bl from-orange-500 to-red-500 animate-spin" aria-hidden="true">
      <span className="block w-3 h-3 bg-white rounded-full" />
    </span>
  ) : (
    "Chat"
  )}</button>
        <button className={streaming ? "" : "bg-amber-600 px-4 py-2 rounded-2xl font-bold shadow shadow-amber-100 mb-6"} onClick={()=>{handleStreamChat()}}>{streaming ? (
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-bl from-orange-500 to-red-500 animate-spin" aria-hidden="true">
      <span className="block w-3 h-3 bg-white rounded-full" />
    </span>
  ) : (
    "Stream Chat"
  )}</button>
      </div>
      <div className="flex gap-2">
        {!response ? "" :
          <div>
            <Image src='/image.png' alt="" width={45} height={45} className="rounded-full"/>
          </div>
        }
        <div className={response ? " p-[10px] border border-solid border-zinc-600 rounded-2xl text-zinc-300 text-[18px] whitespace-pre-wrap " : ""}>{response}
      </div>
      </div>
      <div className="flex gap-2">
        {!streamResponse ? "" :
          <div>
            <Image src='/image.png' alt="" width={45} height={45} className="rounded-full"/>
          </div>
        }
        <div className={streamResponse ? " p-[10px] border border-solid border-zinc-600 rounded-2xl text-zinc-300 text-[18px] whitespace-pre-wrap " : ""}>{streamResponse}
      </div>
      </div>
    </div>
    </>
  );
}
