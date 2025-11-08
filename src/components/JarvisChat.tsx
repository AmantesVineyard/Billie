import { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";
import { Bot, Mic, Settings, StopCircle, Volume2 } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "jarvis";
  content: string;
  timestamp: number;
}

const defaultVoice = "nPczCjzI2devNBz1zQrb"; // Brian (male)

function useLocalSettings() {
  const [webhookUrl, setWebhookUrl] = useState(() => localStorage.getItem("jarvis:webhookUrl") || "");
  const [apiKey, setApiKey] = useState(() => localStorage.getItem("jarvis:xiApiKey") || "");
  const [voiceId, setVoiceId] = useState(() => localStorage.getItem("jarvis:voiceId") || defaultVoice);
  const [ttsEnabled, setTtsEnabled] = useState(() => (localStorage.getItem("jarvis:ttsEnabled") ?? "true") === "true");

  useEffect(() => { localStorage.setItem("jarvis:webhookUrl", webhookUrl); }, [webhookUrl]);
  useEffect(() => { localStorage.setItem("jarvis:xiApiKey", apiKey); }, [apiKey]);
  useEffect(() => { localStorage.setItem("jarvis:voiceId", voiceId); }, [voiceId]);
  useEffect(() => { localStorage.setItem("jarvis:ttsEnabled", String(ttsEnabled)); }, [ttsEnabled]);

  return { webhookUrl, setWebhookUrl, apiKey, setApiKey, voiceId, setVoiceId, ttsEnabled, setTtsEnabled };
}

function useSpeechRecognition() {
  const [supported, setSupported] = useState<boolean>(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SR: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SR) {
      setSupported(true);
      const rec = new SR();
      rec.continuous = false;
      rec.interimResults = true;
      rec.lang = "en-US";
      rec.onresult = (event: any) => {
        let text = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          text += event.results[i][0].transcript;
        }
        setTranscript(text.trim());
      };
      rec.onend = () => {
        setListening(false);
      };
      rec.onerror = (e: any) => {
        setListening(false);
        toast({ title: "Microphone error", description: e.error || "Unknown error" });
      };
      recognitionRef.current = rec;
    } else {
      setSupported(false);
    }
  }, []);

  const start = () => {
    if (!supported) return;
    setTranscript("");
    setListening(true);
    recognitionRef.current?.start();
  };
  const stop = () => {
    recognitionRef.current?.stop();
  };
  const clear = () => setTranscript("");

  return { supported, listening, transcript, start, stop, clear };
}

async function speakWithElevenLabs(text: string, apiKey: string, voiceId: string) {
  try {
    const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?optimize_streaming_latency=0`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: "eleven_turbo_v2_5",
        voice_settings: { stability: 0.5, similarity_boost: 0.75 },
      }),
    });
    if (!res.ok) throw new Error("TTS request failed");
    const blob = await res.blob();
    const urlObj = URL.createObjectURL(blob);
    const audio = new Audio(urlObj);
    await audio.play();
  } catch (e: any) {
    console.error(e);
    toast({ title: "Playback error", description: e.message || "Unable to play audio" });
  }
}

function MessageBubble({ msg }: { msg: Message }) {
  const isUser = msg.role === "user";
  return (
    <div
      className={`flex ${isUser ? "justify-end" : "justify-start"} animate-fade-in`}
      aria-live="polite"
    >
      <div
        className={`max-w-[80%] md:max-w-[60%] rounded-lg px-4 py-3 shadow transition-colors ${
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-card/60 backdrop-blur-md border border-border"
        }`}
      >
        {!isUser && (
          <div className="flex items-center gap-2 mb-1 text-muted-foreground">
            <Bot className="h-4 w-4" />
            <span className="text-xs uppercase tracking-wide">Billie</span>
          </div>
        )}
        <p className="text-sm leading-relaxed">{msg.content}</p>
      </div>
    </div>
  );
}

export default function JarvisChat() {
  const { webhookUrl, setWebhookUrl, apiKey, setApiKey, voiceId, setVoiceId, ttsEnabled, setTtsEnabled } = useLocalSettings();
  const { supported, listening, transcript, start, stop, clear } = useSpeechRecognition();
  const [messages, setMessages] = useState<Message[]>([]);
  const [pending, setPending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, pending]);

  const canRecord = supported;

  const sendToWebhook = async (text: string) => {
    if (!webhookUrl) {
      toast({ title: "Webhook not set", description: "Open settings to add your webhook URL." });
      return "";
    }

    // Validate and sanitize the input text
    const sanitizedText = text?.trim();
    if (!sanitizedText) {
      toast({ title: "Empty input", description: "Please provide a valid message." });
      return "";
    }

    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: sanitizedText }),
      });
      if (!res.ok) throw new Error(`Webhook error: ${res.status}`);
      const data = await res.json().catch(() => ({}));
      const reply = data.reply || data.response || data.message || (typeof data === "string" ? data : "");
      return reply || "";
    } catch (e: any) {
      toast({ title: "Webhook request failed", description: e.message || "Check console" });
      return "";
    }
  };

  const handleToggleRecord = () => {
    if (!canRecord) {
      toast({ title: "Speech recognition unsupported", description: "Try Chrome desktop or configure your webhook to handle audio." });
      return;
    }
    if (listening) {
      stop();
    } else {
      start();
    }
  };

  useEffect(() => {
    // When recognition stops and we have a transcript, send it
    if (!listening && transcript) {
      const text = transcript.trim();
      clear();

      // Validate transcript is not empty after trimming
      if (!text) {
        toast({ title: "Empty transcript", description: "No speech was detected. Please try again." });
        return;
      }

      const userMsg: Message = { id: crypto.randomUUID(), role: "user", content: text, timestamp: Date.now() };
      setMessages((m) => [...m, userMsg]);
      setPending(true);
      (async () => {
        const reply = await sendToWebhook(text);
        const jarvisMsg: Message = { id: crypto.randomUUID(), role: "jarvis", content: reply || "(No response)", timestamp: Date.now() };
        setMessages((m) => [...m, jarvisMsg]);
        setPending(false);
        if (ttsEnabled && apiKey && reply) {
          await speakWithElevenLabs(reply, apiKey, voiceId);
        }
      })();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listening]);

  const headerSubtitle = useMemo(() => (listening ? "Listening…" : pending ? "Processing…" : "Ready"), [listening, pending]);

  return (
    <main className="min-h-screen relative overflow-hidden">
      {/* Ambient gradient background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 -left-24 h-[480px] w-[480px] rounded-full bg-primary/20 blur-3xl opacity-50" />
        <div className="absolute -bottom-40 -right-24 h-[520px] w-[520px] rounded-full bg-sidebar-ring/20 blur-3xl opacity-40" />
      </div>

      <section className="container py-10 md:py-14">
        <header className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Billie</h1>
            <p className="text-sm text-muted-foreground mt-1">{headerSubtitle}</p>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="secondary" className="hover-scale" aria-label="Open settings">
                <Settings className="mr-2 h-4 w-4" /> Settings
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Preferences</DialogTitle>
              </DialogHeader>
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="webhook">Webhook URL</Label>
                  <Input id="webhook" placeholder="https://your-webhook" value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} />
                </div>
                <Separator />
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="xi">ElevenLabs API Key</Label>
                    <Input id="xi" type="password" placeholder="Paste your XI API Key" value={apiKey} onChange={(e) => setApiKey(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="voice">Voice ID</Label>
                    <Input id="voice" placeholder={defaultVoice} value={voiceId} onChange={(e) => setVoiceId(e.target.value)} />
                  </div>
                </div>
                <div className="flex items-center justify-between rounded-md border p-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <Volume2 className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Speak replies (TTS)</span>
                    </div>
                    <p className="text-xs text-muted-foreground">Requires API key. Voice will read Billie responses.</p>
                  </div>
                  <Switch checked={ttsEnabled} onCheckedChange={setTtsEnabled} />
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </header>

        <Card className="glass">
          <CardContent className="p-0">
            <div ref={scrollRef} className="h-[55vh] md:h-[60vh] overflow-y-auto p-4 md:p-6 space-y-4">
              {messages.length === 0 && (
                <div className="h-full flex items-center justify-center text-center text-muted-foreground animate-fade-in">
                  <div>
                    <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-secondary">
                      <Bot className="h-5 w-5" />
                    </div>
                    <p className="text-sm">Tap the microphone and speak to Billie. Your words will be transcribed and sent to your webhook.</p>
                  </div>
                </div>
              )}
              {messages.map((m) => (
                <MessageBubble key={m.id} msg={m} />
              ))}
              {pending && (
                <div className="flex justify-start animate-fade-in">
                  <div className="max-w-[80%] md:max-w-[60%] rounded-lg px-4 py-3 bg-card/60 backdrop-blur-md border border-border text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-ring animate-pulse" />
                      <span className="text-sm">Billie is thinking…</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 md:p-6 border-t flex items-center justify-center">
              <Button
                size="lg"
                onClick={handleToggleRecord}
                aria-pressed={listening}
                className={`relative rounded-full h-16 w-16 md:h-20 md:w-20 flex items-center justify-center ${listening ? "ring-4 ring-sidebar-ring/40 animate-pulse" : ""}`}
              >
                {listening ? <StopCircle className="h-7 w-7" /> : <Mic className="h-7 w-7" />}
                <span className="sr-only">{listening ? "Stop recording" : "Start recording"}</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
