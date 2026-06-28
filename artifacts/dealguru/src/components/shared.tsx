import { Link } from "wouter";
import { ArrowUp, ArrowDown, ExternalLink, MessageSquare, Clock, Flame, Tag, Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useVoteDeal } from "@workspace/api-client-react";
import { formatCurrency, timeAgo } from "@/lib/format";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getListDealsQueryKey } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

export function DealCard({ deal, isDetail = false }: { deal: any, isDetail?: boolean }) {
  const voteDeal = useVoteDeal();
  const queryClient = useQueryClient();
  const [localUpvotes, setLocalUpvotes] = useState(deal.upvotes);
  const [localDownvotes, setLocalDownvotes] = useState(deal.downvotes);
  const [userVote, setUserVote] = useState<'up'|'down'|'unvote'>('unvote');

  const handleVote = (direction: 'up' | 'down') => {
    let newDirection = direction;
    if (userVote === direction) {
      newDirection = 'unvote';
    }
    
    // Optimistic update logic
    if (newDirection === 'up') {
      setLocalUpvotes(localUpvotes + (userVote === 'down' ? 2 : 1));
      if (userVote === 'down') setLocalDownvotes(localDownvotes - 1);
    } else if (newDirection === 'down') {
      setLocalDownvotes(localDownvotes + (userVote === 'up' ? 2 : 1));
      if (userVote === 'up') setLocalUpvotes(localUpvotes - 1);
    } else {
      if (userVote === 'up') setLocalUpvotes(localUpvotes - 1);
      if (userVote === 'down') setLocalDownvotes(localDownvotes - 1);
    }
    
    setUserVote(newDirection);

    voteDeal.mutate({ 
      id: deal.id, 
      data: { direction: newDirection } 
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListDealsQueryKey() });
      }
    });
  };

  const discountStr = deal.discountPercent || (deal.mrp && deal.salePrice ? `${Math.round(((deal.mrp - deal.salePrice) / deal.mrp) * 100)}% OFF` : null);

  const TitleWrapper = isDetail ? "h1" : "h2";

  return (
    <Card className={cn("overflow-hidden group", isDetail ? "border-none shadow-none" : "hover:border-primary/50 transition-colors")}>
      <CardContent className={cn("p-0 flex flex-col sm:flex-row", isDetail ? "gap-8" : "")}>
        {/* Voting Sidebar */}
        <div className={cn("hidden sm:flex flex-col items-center justify-center p-4 bg-muted/30 border-r min-w-[80px]", isDetail ? "rounded-xl border bg-muted/50 self-start mt-2" : "")}>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => handleVote('up')}
            className={cn("hover:text-primary hover:bg-primary/10", userVote === 'up' && "text-primary bg-primary/10")}
          >
            <ArrowUp className="w-5 h-5" />
          </Button>
          <span className="font-bold text-lg my-1 tabular-nums">{localUpvotes - localDownvotes}</span>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => handleVote('down')}
            className={cn("hover:text-destructive hover:bg-destructive/10", userVote === 'down' && "text-destructive bg-destructive/10")}
          >
            <ArrowDown className="w-5 h-5" />
          </Button>
        </div>

        {/* Mobile Voting (Header) */}
        <div className="sm:hidden flex items-center justify-between p-3 border-b bg-muted/30">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleVote('up')}>
              <ArrowUp className={cn("w-4 h-4", userVote === 'up' && "text-primary")} />
            </Button>
            <span className="font-bold">{localUpvotes - localDownvotes}</span>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleVote('down')}>
              <ArrowDown className={cn("w-4 h-4", userVote === 'down' && "text-destructive")} />
            </Button>
          </div>
          {deal.hotness > 10 && (
            <Badge variant="secondary" className="text-primary bg-primary/10">
              <Flame className="w-3 h-3 mr-1" /> Hot
            </Badge>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 p-4 sm:p-5 flex flex-col sm:flex-row gap-5">
          {/* Image */}
          {deal.imageUrl && (
            <div className={cn("shrink-0 bg-white rounded-lg border overflow-hidden flex items-center justify-center", isDetail ? "w-full sm:w-[300px] h-[300px]" : "w-full sm:w-[140px] h-[140px]")}>
              <img src={deal.imageUrl} alt={deal.title} className="max-w-full max-h-full object-contain p-2 hover:scale-105 transition-transform duration-300" />
            </div>
          )}

          {/* Details */}
          <div className="flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mb-2">
                  {deal.storeName && (
                    <Link href={`/stores/${deal.storeSlug}`} className="font-semibold text-foreground hover:text-primary">
                      {deal.storeName}
                    </Link>
                  )}
                  <span>•</span>
                  <span>{timeAgo(deal.createdAt)}</span>
                  {deal.categoryName && (
                    <>
                      <span>•</span>
                      <Link href={`/categories/${deal.categorySlug}`} className="hover:text-primary">{deal.categoryName}</Link>
                    </>
                  )}
                </div>
                {!isDetail && deal.hotness > 10 && (
                  <Badge variant="secondary" className="hidden sm:flex text-primary bg-primary/10 whitespace-nowrap">
                    <Flame className="w-3 h-3 mr-1" /> Hot
                  </Badge>
                )}
              </div>

              <TitleWrapper className={cn("font-bold text-foreground line-clamp-2", isDetail ? "text-2xl sm:text-3xl line-clamp-none mb-4" : "text-lg hover:text-primary mb-2")}>
                {isDetail ? deal.title : <Link href={`/deals/${deal.slug}`}>{deal.title}</Link>}
              </TitleWrapper>

              {(deal.salePrice || deal.dealPrice) && (
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-2xl font-bold text-foreground">
                    {formatCurrency(deal.salePrice || deal.dealPrice)}
                  </span>
                  {deal.mrp && (
                    <span className="text-sm text-muted-foreground line-through">
                      {formatCurrency(deal.mrp)}
                    </span>
                  )}
                  {discountStr && (
                    <Badge className="bg-green-500 hover:bg-green-600 text-white rounded-md">
                      {discountStr}
                    </Badge>
                  )}
                </div>
              )}

              {isDetail && deal.description && (
                <div className="prose prose-sm max-w-none text-muted-foreground mb-6">
                  <p>{deal.description}</p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 mt-4 pt-4 border-t">
              <div className="flex items-center gap-4">
                {!isDetail && (
                  <Link href={`/deals/${deal.slug}`} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground font-medium">
                    <MessageSquare className="w-4 h-4" />
                    {deal.commentsCount || 0} Comments
                  </Link>
                )}
                {deal.couponCode && !isDetail && (
                  <div className="flex items-center gap-1.5 text-sm font-medium text-primary bg-primary/5 px-2 py-1 rounded border border-primary/20 border-dashed">
                    <Tag className="w-4 h-4" />
                    Code Available
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                {isDetail && deal.couponCode && (
                  <CouponButton code={deal.couponCode} />
                )}
                <Button asChild className="w-full sm:w-auto font-bold rounded-full" size={isDetail ? "lg" : "default"}>
                  <a href={deal.url || '#'} target="_blank" rel="noopener noreferrer">
                    Get Deal <ExternalLink className="w-4 h-4 ml-2" />
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function CouponButton({ code }: { code: string }) {
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleRevealOrCopy = () => {
    if (!revealed) {
      setRevealed(true);
    } else {
      navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Button 
      variant={revealed ? "outline" : "secondary"} 
      className={cn("relative font-mono font-bold tracking-wider overflow-hidden group", revealed && "border-primary text-primary border-dashed")}
      onClick={handleRevealOrCopy}
    >
      {!revealed ? (
        <>
          <span className="opacity-0">{code}</span>
          <div className="absolute inset-0 flex items-center justify-center bg-secondary group-hover:bg-secondary/80">
            Reveal Code
          </div>
        </>
      ) : copied ? (
        <>
          <Check className="w-4 h-4 mr-2" /> Copied!
        </>
      ) : (
        <>
          {code} <Copy className="w-4 h-4 ml-3 opacity-50 group-hover:opacity-100" />
        </>
      )}
    </Button>
  );
}
