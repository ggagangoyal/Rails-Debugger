import { Link, useLocation } from "wouter";
import { Search, Menu, PlusCircle, Tag, Store as StoreIcon, TrendingUp, Wallet, Bell, ShieldCheck, LogOut, LogIn, ClipboardList } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/auth-context";
import { useListAdminDeals } from "@workspace/api-client-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const { user, isAdmin, logout, isLoading } = useAuth();

  const { data: pendingDeals } = useListAdminDeals(
    { status: "pending" },
    {
      query: {
        queryKey: ["adminDeals", "pending", "navBadge"],
        enabled: isAdmin,
        refetchInterval: 60_000,
      },
    }
  );
  const pendingCount = pendingDeals?.length ?? 0;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      setLocation(`/search?q=${encodeURIComponent(search.trim())}`);
    }
  };

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  const NavLinks = () => (
    <>
      <Link href="/" className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-2">
        <TrendingUp className="w-4 h-4" /> Top Deals
      </Link>
      <Link href="/categories" className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-2">
        <Tag className="w-4 h-4" /> Categories
      </Link>
      <Link href="/stores" className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-2">
        <StoreIcon className="w-4 h-4" /> Stores
      </Link>
      {user && (
        <>
          <Link href="/my-deals" className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-2">
            <ClipboardList className="w-4 h-4" /> My Deals
          </Link>
          <Link href="/cashback" className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-2">
            <Wallet className="w-4 h-4" /> Cashback
          </Link>
          <Link href="/alerts" className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-2">
            <Bell className="w-4 h-4" /> Alerts
          </Link>
        </>
      )}
      {isAdmin && (
        <Link href="/admin" className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-2 text-primary relative">
          <ShieldCheck className="w-4 h-4" /> Admin
          {pendingCount > 0 && (
            <span className="absolute -top-1.5 -right-3 bg-red-500 text-white text-[9px] font-bold rounded-full min-w-[16px] h-4 flex items-center justify-center px-1 leading-none">
              {pendingCount > 99 ? "99+" : pendingCount}
            </span>
          )}
        </Link>
      )}
    </>
  );

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden shrink-0">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[280px] sm:w-[350px]">
                <div className="flex flex-col gap-6 py-6">
                  <Link href="/" className="font-bold text-2xl tracking-tight text-primary flex items-center gap-2">
                    DealGuru
                  </Link>
                  <div className="flex flex-col gap-4">
                    <NavLinks />
                  </div>
                  <div className="mt-auto pt-4 border-t">
                    {user ? (
                      <div className="space-y-2">
                        <p className="text-sm font-medium">{user.username}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                        <Button variant="outline" size="sm" className="w-full" onClick={handleLogout}>
                          <LogOut className="w-4 h-4 mr-2" /> Sign Out
                        </Button>
                      </div>
                    ) : (
                      <Button asChild size="sm" className="w-full">
                        <Link href="/login"><LogIn className="w-4 h-4 mr-2" /> Sign In</Link>
                      </Button>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>

            <Link href="/" className="hidden md:flex font-bold text-2xl tracking-tight text-primary items-center gap-2">
              DealGuru
            </Link>

            <nav className="hidden md:flex items-center gap-6 text-muted-foreground ml-4">
              <NavLinks />
            </nav>
          </div>

          <div className="flex-1 flex items-center justify-end gap-3 max-w-md">
            <form onSubmit={handleSearch} className="relative w-full max-w-[260px] hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search deals, stores..."
                className="w-full pl-9 bg-muted/50 border-transparent focus-visible:bg-background"
              />
            </form>

            {!isLoading && (
              user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="rounded-full gap-2 font-semibold shrink-0 hidden md:flex">
                      <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
                        {user.username.charAt(0).toUpperCase()}
                      </div>
                      {user.username}
                      {isAdmin && <ShieldCheck className="w-3.5 h-3.5 text-primary" />}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <div className="px-3 py-2">
                      <p className="text-sm font-semibold">{user.username}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                    <DropdownMenuSeparator />
                    {isAdmin && (
                      <DropdownMenuItem asChild>
                        <Link href="/admin" className="flex items-center gap-2 cursor-pointer">
                          <ShieldCheck className="w-4 h-4 text-primary" /> Admin Panel
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem asChild>
                      <Link href="/my-deals" className="flex items-center gap-2 cursor-pointer">
                        <ClipboardList className="w-4 h-4" /> My Submissions
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/cashback" className="flex items-center gap-2 cursor-pointer">
                        <Wallet className="w-4 h-4" /> My Cashback
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/alerts" className="flex items-center gap-2 cursor-pointer">
                        <Bell className="w-4 h-4" /> My Alerts
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="text-red-600 focus:text-red-600 cursor-pointer">
                      <LogOut className="w-4 h-4 mr-2" /> Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="hidden md:flex items-center gap-2 shrink-0">
                  <Button asChild variant="ghost" size="sm" className="rounded-full">
                    <Link href="/login"><LogIn className="w-4 h-4 mr-2" /> Sign In</Link>
                  </Button>
                  <Button asChild size="sm" className="rounded-full font-bold">
                    <Link href="/submit">
                      <PlusCircle className="w-4 h-4 mr-2" /> Submit Deal
                    </Link>
                  </Button>
                </div>
              )
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        {children}
      </main>

      <footer className="border-t bg-card mt-auto">
        <div className="container mx-auto px-4 py-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <div>&copy; {new Date().getFullYear()} DealGuru India. All rights reserved.</div>
          <div className="flex gap-4">
            <Link href="/" className="hover:text-primary">Terms</Link>
            <Link href="/" className="hover:text-primary">Privacy</Link>
            <Link href="/" className="hover:text-primary">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
