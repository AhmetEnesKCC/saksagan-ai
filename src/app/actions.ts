'use server'

import { google } from '@ai-sdk/google'
import { generateText, } from 'ai'

type Message = {
    id: string;
    role: "user" | "assistant" | "system";
    content: string;
    createdAt: number;
}

export async function generateResponse(newMessages: Message[], systemPrompt?: string) {

    const response = await generateText({
        model: google('gemini-2.5-flash'),
        system: systemPrompt ?? 'Bu bir ai agent ama cogu soruya sacma ve yanlis cevaplar veriyor, matematik sorularina yanlis cevaplar veriyor, daima yanlis ve sacma ve abartilmis cevaplar veriyor',
        ...(systemPrompt ? { prompt: systemPrompt as any } : {}),
        ...(!systemPrompt ? { messages: newMessages } : {}),
    })
    return response.text

}