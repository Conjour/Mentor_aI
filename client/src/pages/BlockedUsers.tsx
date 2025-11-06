import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Ban, UserX } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";

export default function BlockedUsers() {
  const { toast } = useToast();
  const [unblockUserId, setUnblockUserId] = useState<string | null>(null);

  const { data: blockedUsers, isLoading } = useQuery({
    queryKey: ['/api/blocked-users'],
  });

  const unblockMutation = useMutation({
    mutationFn: async (userId: string) =>
      apiRequest(`/api/users/${userId}/block`, 'DELETE'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/blocked-users'] });
      queryClient.invalidateQueries({ queryKey: ['/api/activity-feed'] });
      setUnblockUserId(null);
      toast({ description: "User unblocked successfully." });
    },
    onError: () => {
      toast({
        variant: "destructive",
        description: "Failed to unblock user. Please try again."
      });
    }
  });

  if (isLoading) {
    return (
      <div className="container mx-auto p-4 max-w-3xl">
        <Card className="animate-pulse">
          <CardHeader className="h-16 bg-muted" />
          <CardContent className="h-64 bg-muted/50" />
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 max-w-3xl space-y-6" data-testid="page-blocked-users">
      <div className="flex items-center gap-3">
        <Ban className="h-8 w-8" />
        <h1 className="text-3xl font-bold">Blocked Users</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Manage Blocked Accounts</CardTitle>
        </CardHeader>
        <Separator />
        <CardContent className="p-0">
          {(blockedUsers as any[])?.length === 0 ? (
            <div className="p-8 text-center">
              <UserX className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground mb-2">No blocked users</p>
              <p className="text-sm text-muted-foreground">
                Users you block will appear here. You can unblock them at any time.
              </p>
            </div>
          ) : (
            <ScrollArea className="h-[calc(100vh-16rem)]">
              <div className="divide-y">
                {(blockedUsers as any[])?.map((blocked: any) => (
                  <div
                    key={blocked.id}
                    className="p-4 flex items-center justify-between gap-4 hover-elevate"
                    data-testid={`blocked-user-${blocked.blockedId}`}
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <Avatar>
                        <AvatarFallback>
                          {blocked.blockedUsername?.[0]?.toUpperCase() || '?'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-semibold" data-testid={`text-blocked-username-${blocked.blockedId}`}>
                          {blocked.blockedUsername || 'Unknown User'}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Blocked {formatDistanceToNow(new Date(blocked.createdAt), { addSuffix: true })}
                        </p>
                        {blocked.reason && (
                          <Badge variant="outline" className="mt-2">
                            {blocked.reason}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => setUnblockUserId(blocked.blockedId)}
                      data-testid={`button-unblock-${blocked.blockedId}`}
                    >
                      Unblock
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!unblockUserId} onOpenChange={(open) => !open && setUnblockUserId(null)}>
        <AlertDialogContent data-testid="dialog-unblock-confirm">
          <AlertDialogHeader>
            <AlertDialogTitle>Unblock User?</AlertDialogTitle>
            <AlertDialogDescription>
              This user will be able to see your posts again and their content will appear in your feed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-unblock">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => unblockUserId && unblockMutation.mutate(unblockUserId)}
              disabled={unblockMutation.isPending}
              data-testid="button-confirm-unblock"
            >
              {unblockMutation.isPending ? "Unblocking..." : "Unblock"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
