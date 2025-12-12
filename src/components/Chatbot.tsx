
'use client';

import { useState, useEffect, useRef, memo } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { MessageSquare, Send, X, Bot, User, Loader2 } from 'lucide-react';
import { chatWithBot } from '@/ai/flows/app-chatbot';
import { ScrollArea } from './ui/scroll-area';

interface Message {
  sender: 'user' | 'bot';
  text: string;
}

const MemoizedMessage = memo(function MemoizedMessage({ message }: { message: Message }) {
  return (
    <div
      className={`flex items-start gap-3 ${
        message.sender === 'user' ? 'justify-end' : ''
      }`}
    >
      {message.sender === 'bot' && (
        <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
          <Bot className="h-5 w-5" />
        </div>
      )}
      <div
        className={`p-3 rounded-lg max-w-[80%] ${
          message.sender === 'user'
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted'
        }`}
      >
        <p className="text-sm">{message.text}</p>
      </div>
       {message.sender === 'user' && (
        <div className="flex-shrink-0 h-8 w-8 rounded-full bg-muted flex items-center justify-center">
          <User className="h-5 w-5" />
        </div>
      )}
    </div>
  );
});


export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollViewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && scrollViewportRef.current) {
        setTimeout(() => {
            if (scrollViewportRef.current) {
                scrollViewportRef.current.scrollTo({ top: scrollViewportRef.current.scrollHeight, behavior: 'smooth' });
            }
        }, 100);
    }
  }, [messages, isLoading, isOpen]);

  const handleSend = async () => {
    if (input.trim() === '') return;

    const userMessage: Message = { sender: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await chatWithBot({ question: input });
      const botMessage: Message = { sender: 'bot', text: response.answer };
      setMessages(prev => [...prev, botMessage]);
    } catch (error: any) {
      console.error('Chatbot error:', error);
      let friendlyMessage = "I'm sorry, but I'm having trouble connecting right now. Please try again later.";
      if (error.message?.includes('429')) {
        friendlyMessage = "I'm getting a lot of questions right now. Please try again in a moment.";
      }
      const errorMessage: Message = {
        sender: 'bot',
        text: friendlyMessage,
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      handleSend();
    }
  };

  const toggleOpen = () => {
    if (!isOpen) {
      // Greet the user when opening the chat for the first time
      setMessages([
        {
          sender: 'bot',
          text: "Hi there! I'm the FitTrack assistant. How can I help you today?",
        },
      ]);
    }
    setIsOpen(!isOpen);
  };

  return (
    <>
      {isOpen ? (
        <Card className="fixed bottom-4 right-4 w-full max-w-sm h-[600px] flex flex-col shadow-2xl z-50">
          <CardHeader className="flex flex-row items-center justify-between border-b">
            <div className="flex items-center gap-3">
              <Bot className="h-7 w-7 text-primary" />
              <CardTitle>FitTrack Assistant</CardTitle>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
              <X className="h-5 w-5" />
            </Button>
          </CardHeader>
          <CardContent className="flex-1 p-0 overflow-y-auto">
            <ScrollArea className="h-full" viewportRef={scrollViewportRef}>
              <div className="space-y-4 p-4">
                {messages.map((message, index) => (
                  <MemoizedMessage key={index} message={message} />
                ))}
                {isLoading && (
                   <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
                        <Bot className="h-5 w-5" />
                      </div>
                      <div className="p-3 rounded-lg bg-muted flex items-center">
                        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                      </div>
                    </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
          <CardFooter className="border-t p-4">
            <div className="flex w-full items-center space-x-2">
              <Input
                placeholder="Ask about exercises, plans..."
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={isLoading}
              />
              <Button onClick={handleSend} disabled={isLoading}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </CardFooter>
        </Card>
      ) : (
        <Button
          onClick={toggleOpen}
          className="fixed bottom-4 right-4 h-16 w-16 rounded-full shadow-2xl z-50"
        >
          <MessageSquare className="h-8 w-8" />
          <span className="sr-only">Open Chat</span>
        </Button>
      )}
    </>
  );
}
