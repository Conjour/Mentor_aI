import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Heart, MessageCircle, Share2, Trophy, Dumbbell, Target, TrendingUp, Send, MoreVertical, Ban, Flag } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function SocialFeed() {
  const { toast } = useToast();
  const [newPostContent, setNewPostContent] = useState("");
  const [selectedPost, setSelectedPost] = useState<any>(null);
  const [commentText, setCommentText] = useState("");
  const [blockUserId, setBlockUserId] = useState<string | null>(null);
  const [blockReason, setBlockReason] = useState("");
  const [reportPostId, setReportPostId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState("");
  const [reportDescription, setReportDescription] = useState("");

  const { data: feed, isLoading } = useQuery({
    queryKey: ['/api/activity-feed'],
  });

  const createPostMutation = useMutation({
    mutationFn: async (data: any) => apiRequest('/api/activity-posts', 'POST', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/activity-feed'] });
      setNewPostContent("");
      toast({ description: "Post shared successfully!" });
    }
  });

  const toggleReactionMutation = useMutation({
    mutationFn: async ({ postId, isLiked }: { postId: string; isLiked: boolean }) => {
      if (isLiked) {
        return apiRequest(`/api/posts/${postId}/reactions`, 'DELETE');
      } else {
        return apiRequest(`/api/posts/${postId}/reactions`, 'POST', { reactionType: 'like' });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/activity-feed'] });
    }
  });

  const { data: comments } = useQuery({
    queryKey: ['/api/posts', selectedPost?.post.id, 'comments'],
    enabled: !!selectedPost,
  });

  const addCommentMutation = useMutation({
    mutationFn: async (data: any) => 
      apiRequest(`/api/posts/${selectedPost.post.id}/comments`, 'POST', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts', selectedPost.post.id, 'comments'] });
      setCommentText("");
    }
  });

  const blockUserMutation = useMutation({
    mutationFn: async ({ userId, reason }: { userId: string; reason?: string }) => 
      apiRequest(`/api/users/${userId}/block`, 'POST', { reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/activity-feed'] });
      setBlockUserId(null);
      setBlockReason("");
      toast({ description: "User blocked successfully. You will no longer see their posts." });
    },
    onError: () => {
      toast({
        variant: "destructive",
        description: "Failed to block user. Please try again."
      });
    }
  });

  const reportContentMutation = useMutation({
    mutationFn: async (data: any) => 
      apiRequest('/api/reports', 'POST', data),
    onSuccess: () => {
      setReportPostId(null);
      setReportReason("");
      setReportDescription("");
      toast({ description: "Content reported. Our team will review it shortly." });
    },
    onError: () => {
      toast({
        variant: "destructive",
        description: "Failed to submit report. Please try again."
      });
    }
  });

  const handleCreatePost = () => {
    if (!newPostContent.trim()) return;
    createPostMutation.mutate({
      contentType: 'text',
      content: newPostContent,
      isPublic: true
    });
  };

  const getPostIcon = (contentType: string) => {
    switch (contentType) {
      case 'workout_completion': return <Dumbbell className="h-5 w-5 text-primary" />;
      case 'achievement': return <Trophy className="h-5 w-5 text-yellow-500" />;
      case 'progress_update': return <TrendingUp className="h-5 w-5 text-green-500" />;
      case 'challenge_completion': return <Target className="h-5 w-5 text-purple-500" />;
      default: return null;
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-4 max-w-3xl">
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="h-16 bg-muted" />
              <CardContent className="h-24 bg-muted/50" />
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 max-w-3xl space-y-6" data-testid="page-social-feed">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Social Feed</h1>
        <Dialog>
          <DialogTrigger asChild>
            <Button data-testid="button-create-post">
              <Share2 className="mr-2 h-4 w-4" />
              Share Update
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Share an Update</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Textarea
                placeholder="What's on your mind? Share your progress, achievements, or thoughts..."
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                rows={4}
                data-testid="input-post-content"
              />
              <Button 
                onClick={handleCreatePost}
                disabled={createPostMutation.isPending || !newPostContent.trim()}
                className="w-full"
                data-testid="button-submit-post"
              >
                {createPostMutation.isPending ? "Posting..." : "Share Post"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <ScrollArea className="h-[calc(100vh-12rem)]">
        <div className="space-y-4">
          {(feed as any[])?.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground mb-4">No posts yet. Start following users or share your first update!</p>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline">Share Your First Post</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Share an Update</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <Textarea
                        placeholder="What's on your mind?"
                        value={newPostContent}
                        onChange={(e) => setNewPostContent(e.target.value)}
                        rows={4}
                      />
                      <Button 
                        onClick={handleCreatePost}
                        disabled={createPostMutation.isPending}
                        className="w-full"
                      >
                        Share Post
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          ) : (
            (feed as any[])?.map((item: any) => (
              <Card key={item.post.id} data-testid={`card-post-${item.post.id}`} className="hover-elevate">
                <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
                  <Avatar>
                    <AvatarFallback>{item.user.username[0].toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold" data-testid={`text-username-${item.post.id}`}>
                        {item.user.username}
                      </p>
                      {getPostIcon(item.post.contentType)}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {formatDistanceToNow(new Date(item.post.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                  {item.post.contentType !== 'text' && (
                    <Badge variant="secondary" data-testid={`badge-type-${item.post.id}`}>
                      {item.post.contentType.replace('_', ' ')}
                    </Badge>
                  )}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" data-testid={`button-post-menu-${item.post.id}`}>
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem 
                        onClick={() => setBlockUserId(item.user.id)}
                        data-testid={`button-block-user-${item.post.id}`}
                      >
                        <Ban className="mr-2 h-4 w-4" />
                        Block User
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => setReportPostId(item.post.id)}
                        data-testid={`button-report-post-${item.post.id}`}
                      >
                        <Flag className="mr-2 h-4 w-4" />
                        Report Post
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap" data-testid={`text-content-${item.post.id}`}>
                    {item.post.content}
                  </p>
                  {item.post.metadata && (
                    <div className="mt-4 p-3 bg-muted rounded-md">
                      <pre className="text-sm text-muted-foreground overflow-x-auto">
                        {JSON.stringify(JSON.parse(item.post.metadata), null, 2)}
                      </pre>
                    </div>
                  )}
                </CardContent>
                <Separator />
                <CardFooter className="flex items-center justify-between pt-4">
                  <div className="flex items-center gap-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleReactionMutation.mutate({ 
                        postId: item.post.id, 
                        isLiked: false 
                      })}
                      className="gap-2"
                      data-testid={`button-like-${item.post.id}`}
                    >
                      <Heart className="h-4 w-4" />
                      <span data-testid={`text-likes-${item.post.id}`}>
                        {item.reactionCount || 0}
                      </span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedPost(item)}
                      className="gap-2"
                      data-testid={`button-comment-${item.post.id}`}
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span data-testid={`text-comments-${item.post.id}`}>
                        {item.commentCount || 0}
                      </span>
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            ))
          )}
        </div>
      </ScrollArea>

      <Dialog open={!!selectedPost} onOpenChange={() => setSelectedPost(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Comments</DialogTitle>
          </DialogHeader>
          <ScrollArea className="h-96">
            <div className="space-y-4">
              {(comments as any[])?.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No comments yet. Be the first to comment!
                </p>
              ) : (
                (comments as any[])?.map((item: any) => (
                  <div key={item.comment.id} className="flex gap-3" data-testid={`comment-${item.comment.id}`}>
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>{item.user.username[0].toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-sm">{item.user.username}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(item.comment.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                      <p className="text-sm mt-1">{item.comment.content}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
          <div className="flex gap-2 mt-4">
            <Textarea
              placeholder="Write a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              rows={2}
              data-testid="input-comment"
            />
            <Button 
              onClick={() => addCommentMutation.mutate({ content: commentText })}
              disabled={addCommentMutation.isPending || !commentText.trim()}
              size="icon"
              data-testid="button-send-comment"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!blockUserId} onOpenChange={(open) => !open && setBlockUserId(null)}>
        <DialogContent data-testid="dialog-block-user">
          <DialogHeader>
            <DialogTitle>Block User</DialogTitle>
            <DialogDescription>
              This user will no longer be able to see your posts and you will not see their content in your feed.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="block-reason">Reason (Optional)</Label>
              <Textarea
                id="block-reason"
                placeholder="Why are you blocking this user?"
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                rows={3}
                data-testid="input-block-reason"
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setBlockUserId(null)}
              data-testid="button-cancel-block"
            >
              Cancel
            </Button>
            <Button 
              variant="destructive"
              onClick={() => blockUserId && blockUserMutation.mutate({ userId: blockUserId, reason: blockReason })}
              disabled={blockUserMutation.isPending}
              data-testid="button-confirm-block"
            >
              {blockUserMutation.isPending ? "Blocking..." : "Block User"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!reportPostId} onOpenChange={(open) => !open && setReportPostId(null)}>
        <DialogContent data-testid="dialog-report-post">
          <DialogHeader>
            <DialogTitle>Report Content</DialogTitle>
            <DialogDescription>
              Help us maintain a safe community by reporting inappropriate content.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="report-reason">Reason</Label>
              <Select value={reportReason} onValueChange={setReportReason}>
                <SelectTrigger id="report-reason" data-testid="select-report-reason">
                  <SelectValue placeholder="Select a reason" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="spam">Spam</SelectItem>
                  <SelectItem value="harassment">Harassment</SelectItem>
                  <SelectItem value="hate_speech">Hate Speech</SelectItem>
                  <SelectItem value="violence">Violence</SelectItem>
                  <SelectItem value="misinformation">Misinformation</SelectItem>
                  <SelectItem value="inappropriate">Inappropriate Content</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="report-description">Additional Details (Optional)</Label>
              <Textarea
                id="report-description"
                placeholder="Provide more information about this report..."
                value={reportDescription}
                onChange={(e) => setReportDescription(e.target.value)}
                rows={3}
                data-testid="input-report-description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setReportPostId(null)}
              data-testid="button-cancel-report"
            >
              Cancel
            </Button>
            <Button 
              onClick={() => reportPostId && reportContentMutation.mutate({
                contentType: 'post',
                contentId: reportPostId,
                reason: reportReason,
                description: reportDescription
              })}
              disabled={reportContentMutation.isPending || !reportReason}
              data-testid="button-confirm-report"
            >
              {reportContentMutation.isPending ? "Submitting..." : "Submit Report"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
