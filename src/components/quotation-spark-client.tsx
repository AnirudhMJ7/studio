"use client";

import { useState, useEffect } from 'react';
import type { GenerateQuoteOutput } from '@/ai/flows/generate-quote';
import { generateQuote } from '@/ai/flows/generate-quote';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Pause, Play, Quote as QuoteIcon } from 'lucide-react';

const COUNTDOWN_SECONDS = 10;

export function QuotationSparkClient() {
  const [quoteData, setQuoteData] = useState<GenerateQuoteOutput | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
  const [isLoading, setIsLoading] = useState(true);
  const [quoteKey, setQuoteKey] = useState(0);

  useEffect(() => {
    async function initialFetch() {
      try {
        const newQuote = await generateQuote({});
        setQuoteData(newQuote);
        setQuoteKey(prev => prev + 1);
      } catch (error) {
        console.error("Failed to fetch initial quote:", error);
      } finally {
        setIsLoading(false);
      }
    }
    initialFetch();
  }, []);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying && !isLoading) {
      timer = setInterval(() => {
        setCountdown(prevCountdown => {
          if (prevCountdown <= 1) {
            generateQuote({})
              .then(newQuote => {
                setQuoteData(newQuote);
                setQuoteKey(prev => prev + 1);
                setCountdown(COUNTDOWN_SECONDS);
              })
              .catch(error => console.error("Failed to fetch new quote:", error));
            return COUNTDOWN_SECONDS;
          }
          return prevCountdown - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isPlaying, isLoading]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };
  
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (countdown / COUNTDOWN_SECONDS) * circumference;

  return (
    <Card className="w-full max-w-2xl text-center shadow-2xl rounded-2xl bg-card">
      <CardHeader>
        <CardTitle className="font-headline text-4xl font-bold text-primary">Quotation Spark</CardTitle>
        <CardDescription>Your daily dose of inspiration, refreshed.</CardDescription>
      </CardHeader>
      <CardContent className="min-h-[250px] flex flex-col items-center justify-center p-6 transition-opacity duration-500">
        {isLoading ? (
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        ) : (
          <div key={quoteKey} className="animate-in fade-in-50 duration-700 space-y-4">
            <div className="relative px-8">
                <QuoteIcon className="absolute left-0 -top-2 h-6 w-6 text-muted-foreground/50" />
                <blockquote className="text-2xl font-body italic">
                  "{quoteData?.quote}"
                </blockquote>
                <QuoteIcon className="absolute right-0 -bottom-2 h-6 w-6 text-muted-foreground/50 transform scale-x-[-1]" />
            </div>
            <cite className="text-lg text-muted-foreground font-medium not-italic">— {quoteData?.author}</cite>
            <div>
              <Badge variant="secondary" className="bg-accent/20 text-accent-foreground border-accent/30">{quoteData?.motivationalAspect}</Badge>
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex flex-col items-center justify-center gap-4 pt-6 border-t">
        <div className="relative flex items-center justify-center w-20 h-20">
          <svg className="absolute w-full h-full" viewBox="0 0 100 100">
            <circle
              className="text-border"
              strokeWidth="8"
              stroke="currentColor"
              fill="transparent"
              r={radius}
              cx="50"
              cy="50"
            />
            <circle
              className="text-primary"
              strokeWidth="8"
              stroke="currentColor"
              fill="transparent"
              strokeLinecap="round"
              r={radius}
              cx="50"
              cy="50"
              style={{
                strokeDasharray: circumference,
                strokeDashoffset: strokeDashoffset,
                transform: 'rotate(-90deg)',
                transformOrigin: '50% 50%',
                transition: isPlaying && countdown !== COUNTDOWN_SECONDS ? 'stroke-dashoffset 1s linear' : 'none',
              }}
            />
          </svg>
          <Button onClick={togglePlay} variant="ghost" size="icon" className="h-16 w-16 rounded-full bg-card hover:bg-accent/20">
            {isPlaying ? <Pause className="h-8 w-8 text-primary" /> : <Play className="h-8 w-8 text-primary fill-primary" />}
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">{isPlaying ? `Next quote in ${countdown}s` : 'Paused'}</p>
      </CardFooter>
    </Card>
  );
}
