import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai';


export async function POST(request:NextRequest)
{
    try {
        const {messages} = await request.json();
        console.log('Messages',messages)
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
        const model = genAI.getGenerativeModel({model : 'gemini-2.5-pro'})
        if(!messages)
        {
            return NextResponse.json({error:'No Message Found'},{status:404})
        }
        const result = await model.generateContentStream(messages)
        const encoder = new TextEncoder();
        const readable = new ReadableStream({
            async start(controller){
                for await (const chunk of result.stream){
                    const content = typeof chunk.text === 'function' ? chunk.text() : ""
                    if(content) 
                    {
                        controller.enqueue(encoder.encode(`data: ${JSON.stringify(content)}\n\n`))//\n\n terminates the stream
                    }
                }
                controller.close()
            }
        })
        return new NextResponse(readable,{
            headers:{
                'Content-Type':'text/event-stream',
                'Cache-control':'no-cache',
                'Connection':'keep-alive'
            }
        })

    } catch (error) {
        if(error instanceof Error)
        {
            console.log(error)
            return NextResponse.json({message:error.message},{status:500})
        }
        return NextResponse.json({message:'Failed to Process the Request'},{status:500})
    }
}