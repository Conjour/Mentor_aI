import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Plus, Send, Trash2, MessageSquare, Crown, AlertCircle } from "lucide-react";
import type { NutritionistConversation, NutritionistMessage } from "@shared/schema";
import { SpeakButton } from "@/components/SpeakButton";
import { VoiceInput } from "@/components/VoiceInput";
import { useSubscription } from "@/hooks/useSubscription";
import { PremiumBadge } from "@/components/PremiumBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Link } from "wouter";

const FREE_TIER_DAILY_LIMIT = 10;

export default function NutritionistChat() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { isPremium } = useSubscription();
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState("");

  const { data: conversations, isLoading: conversationsLoading } = useQuery<NutritionistConversation[]>({
    queryKey: [`/api/users/${user?.id}/nutritionist/conversations`],
    enabled: !!user,
  });

  const { data: conversationData, isLoading: messagesLoading } = useQuery<{
    conversation: NutritionistConversation;
    messages: NutritionistMessage[];
  }>({
    queryKey: [`/api/users/${user?.id}/nutritionist/conversations`, selectedConversationId],
    enabled: !!user && !!selectedConversationId,
  });

  const { data: usageData } = useQuery<{ count: number }>({
    queryKey: [`/api/users/${user?.id}/nutritionist/usage`],
    enabled: !!user && !isPremium,
  });

  const dailyMessageCount = usageData?.count || 0;
  const remainingMessages = FREE_TIER_DAILY_LIMIT - dailyMessageCount;
  const isAtLimit = !isPremium && dailyMessageCount >= FREE_TIER_DAILY_LIMIT;

  const createConversationMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", `/api/users/${user?.id}/nutritionist/conversations`, {
        title: "New Conversation",
      });
      return response.json();
    },
    onSuccess: (newConversation) => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/nutritionist/conversations`] });
      setSelectedConversationId(newConversation.id);
      toast({ title: "Conversation started" });
    },
    onError: () => {
      toast({ title: "Failed to create conversation", variant: "destructive" });
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      const response = await apiRequest(
        "POST",
        `/api/users/${user?.id}/nutritionist/conversations/${selectedConversationId}/messages`,
        { content }
      );
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [`/api/users/${user?.id}/nutritionist/conversations`, selectedConversationId],
      });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/nutritionist/conversations`] });
      setMessageInput("");
    },
    onError: () => {
      toast({ title: "Failed to send message", variant: "destructive" });
    },
  });

  const deleteConversationMutation = useMutation({
    mutationFn: async (conversationId: string) => {
      const response = await apiRequest("DELETE", `/api/users/${user?.id}/nutritionist/conversations/${conversationId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}/nutritionist/conversations`] });
      if (selectedConversationId) {
        setSelectedConversationId(null);
      }
      toast({ title: "Conversation deleted" });
    },
    onError: () => {
      toast({ title: "Failed to delete conversation", variant: "destructive" });
    },
  });

  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedConversationId) return;
    
    if (isAtLimit) {
      toast({
        title: "Daily limit reached",
        description: "Upgrade to Premium for unlimited AI conversations.",
        variant: "destructive",
      });
      return;
    }
    
    sendMessageMutation.mutate(messageInput);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-3xl font-serif font-bold">AI Nutritionist</h1>
            <p className="text-muted-foreground mt-1">Get personalized nutrition advice</p>
          </div>
          {isPremium && <PremiumBadge />}
        </div>
        <Button
          onClick={() => createConversationMutation.mutate()}
          disabled={createConversationMutation.isPending}
          data-testid="button-new-conversation"
        >
          <Plus className="h-4 w-4 mr-2" />
          New Chat
        </Button>
      </div>

      {!isPremium && (
        <Alert className={isAtLimit ? "border-destructive" : remainingMessages <= 3 ? "border-yellow-500" : ""}>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>
              {isAtLimit ? (
                <>Daily message limit reached. </>
              ) : (
                <>{remainingMessages} of {FREE_TIER_DAILY_LIMIT} free messages remaining today. </>
              )}
            </span>
            <Link href="/subscription">
              <Button variant="outline" size="sm" className="ml-4" data-testid="button-upgrade-premium">
                <Crown className="h-4 w-4 mr-2" />
                Upgrade for Unlimited
              </Button>
            </Link>
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Conversations</CardTitle>
            </CardHeader>
            <CardContent className="p-2">
              <ScrollArea className="h-[500px]">
                {conversationsLoading ? (
                  <div className="space-y-2 p-2">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-16 w-full" />
                    ))}
                  </div>
                ) : conversations && conversations.length > 0 ? (
                  <div className="space-y-2 p-2">
                    {conversations.map((conv) => (
                      <div
                        key={conv.id}
                        className={`p-3 rounded-md cursor-pointer hover-elevate flex items-center justify-between ${
                          selectedConversationId === conv.id ? "bg-accent" : ""
                        }`}
                        onClick={() => setSelectedConversationId(conv.id)}
                        data-testid={`conversation-${conv.id}`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <MessageSquare className="h-4 w-4 flex-shrink-0" />
                            <p className="text-sm font-medium truncate">{conv.title}</p>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {conv.lastMessageAt ? new Date(conv.lastMessageAt).toLocaleDateString() : ""}
                          </p>
                        </div>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteConversationMutation.mutate(conv.id);
                          }}
                          data-testid={`button-delete-${conv.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center text-muted-foreground">
                    <p>No conversations yet</p>
                    <p className="text-sm mt-1">Start a new chat to get advice</p>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2">
          <Card className="h-[600px] flex flex-col">
            {!selectedConversationId ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <MessageSquare className="h-16 w-16 mx-auto mb-4 opacity-50" />
                  <p className="text-lg">Select a conversation or start a new one</p>
                  <p className="text-sm mt-1">Get personalized nutrition advice from your AI nutritionist</p>
                </div>
              </div>
            ) : (
              <>
                <CardHeader className="border-b">
                  <CardTitle className="text-lg">
                    {conversationData?.conversation.title || "Chat"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-1 p-0 flex flex-col">
                  <ScrollArea className="flex-1 p-4">
                    {messagesLoading ? (
                      <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                          <Skeleton key={i} className="h-20 w-full" />
                        ))}
                      </div>
                    ) : conversationData?.messages && conversationData.messages.length > 0 ? (
                      <div className="space-y-4">
                        {conversationData.messages.map((message) => (
                          <div
                            key={message.id}
                            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                            data-testid={`message-${message.role}-${message.id}`}
                          >
                            <div
                              className={`max-w-[80%] p-4 rounded-lg ${
                                message.role === "user"
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted"
                              }`}
                            >
                              <div className="flex items-start gap-2">
                                <p className="text-sm whitespace-pre-wrap flex-1">{message.content}</p>
                                {message.role === "assistant" && (
                                  <SpeakButton 
                                    text={message.content}
                                    variant="ghost"
                                    size="icon"
                                    testId={`button-speak-message-${message.id}`}
                                  />
                                )}
                              </div>
                              <p className="text-xs opacity-70 mt-2">
                                {message.createdAt ? new Date(message.createdAt).toLocaleTimeString() : ""}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center text-muted-foreground py-8">
                        <p>No messages yet. Start the conversation!</p>
                      </div>
                    )}
                  </ScrollArea>

                  <div className="border-t p-4">
                    <div className="flex gap-2">
                      <Textarea
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        placeholder="Ask your nutritionist anything..."
                        className="resize-none"
                        rows={3}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                          }
                        }}
                        disabled={sendMessageMutation.isPending}
                        data-testid="input-message"
                      />
                      <div className="flex flex-col gap-2">
                        <VoiceInput
                          onTranscript={(text) => setMessageInput(prev => prev + (prev ? ' ' : '') + text)}
                          testId="button-voice-message"
                        />
                        <Button
                          onClick={handleSendMessage}
                          disabled={!messageInput.trim() || sendMessageMutation.isPending}
                          size="icon"
                          data-testid="button-send-message"
                        >
                          <Send className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
