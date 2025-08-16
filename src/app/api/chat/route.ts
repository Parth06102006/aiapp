import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai';


export async function POST(request:NextRequest)
{
    try {
        const {messages} = await request.json();
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
        const model = genAI.getGenerativeModel({model : 'gemini-2.5-pro'})
        if(!messages)
        {
            return NextResponse.json({error:'No Message Found'},{status:404})
        }
        const completion = await model.generateContent(messages)
        const message = completion.response.text();
        return NextResponse.json({response:message})

    } catch (error) {
        if(error instanceof Error)
        {
            console.log(error)
            return NextResponse.json({message:error.message},{status:500})
        }
        return NextResponse.json({message:'Failed to Process the Request'},{status:500})
    }
}