import { useParams } from "wouter";
import { useGetDeal, useListComments, useCreateComment } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { DealCard } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getListCommentsQueryKey, getGetDealQueryKey } from "@workspace/api-client-react";
import { MessageSquare, Send, User } from "lucide-react";
import { timeAgo } from "@/lib/format";
import { useToast } from "@/hooks/use-toast";

export default function DealDetail() {
  const { slug } = useParams();
  const { data: deal, isLoading: isDealLoading } = useGetDeal(slug as string, { 
    query: { enabled: !!slug, queryKey: getGetDealQueryKey(slug as string) } 
  });
  
  const { data: comments, isLoading: isCommentsLoading } = useListComments(
    { dealId: deal?.id as number }, 
    { query: { enabled: !!deal?.id, queryKey: getListCommentsQueryKey({ dealId: deal?.id as number }) } }
  );

  const createComment = useCreateComment();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [authorName, setAuthorName] = useState("");
  const [content, setContent] = useState("");

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deal?.id || !authorName.trim() || !content.trim()) return;

    createComment.mutate(
      { data: { dealId: deal.id, authorName, content } },
      {
        onSuccess: () => {
          setAuthorName("");
          setContent("");
          queryClient.invalidateQueries({ queryKey: getListCommentsQueryKey({ dealId: deal.id }) });
          toast({ title: "Comment posted!" });
        },
        onError: () => {
          toast({ title: "Failed to post comment", variant: "destructive" });
        }
      }
    );
  };

  if (isDealLoading) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="h-96 w-full bg-muted animate-pulse rounded-2xl" />
        </div>
      </Layout>
    );
  }

  if (!deal) {
    return (
      <Layout>
        <div className="text-center py-20">
          <h1 className="text-2xl font-bold">Deal not found</h1>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        <DealCard deal={deal} isDetail={true} />

        <div className="bg-card border rounded-2xl p-6 sm:p-8 shadow-sm">
          <h3 className="text-xl font-bold flex items-center gap-2 mb-6">
            <MessageSquare className="w-5 h-5 text-primary" /> 
            Discussion ({comments?.length || 0})
          </h3>

          <form onSubmit={handleAddComment} className="mb-10 space-y-4 bg-muted/30 p-4 sm:p-6 rounded-xl border border-dashed">
            <div className="font-semibold mb-2">Leave a comment</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Name</label>
                <Input 
                  placeholder="John Doe" 
                  value={authorName} 
                  onChange={e => setAuthorName(e.target.value)} 
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Comment</label>
              <Textarea 
                placeholder="What do you think about this deal?" 
                value={content} 
                onChange={e => setContent(e.target.value)} 
                required
                className="min-h-[100px] resize-y"
              />
            </div>
            <Button type="submit" disabled={createComment.isPending} className="font-bold rounded-full px-8">
              {createComment.isPending ? "Posting..." : <><Send className="w-4 h-4 mr-2" /> Post Comment</>}
            </Button>
          </form>

          <div className="space-y-6">
            {isCommentsLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            ) : comments?.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No comments yet. Be the first to share your thoughts!
              </div>
            ) : (
              comments?.map((comment) => (
                <div key={comment.id} className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <User className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold">{comment.authorName}</span>
                      <span className="text-xs text-muted-foreground">{timeAgo(comment.createdAt)}</span>
                    </div>
                    <p className="text-foreground/90 whitespace-pre-wrap">{comment.content}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
