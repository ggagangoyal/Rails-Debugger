import { Link, useLocation } from "wouter";
import { Search, Menu, PlusCircle, Tag, Store as StoreIcon, TrendingUp, Wallet, Bell } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Layout({ children }: { children: React.ReactNode }) {
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      setLocation(`/search?q=${encodeURIComponent(search.trim())}`);
    }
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
      <Link href="/cashback" className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-2">
        <Wallet className="w-4 h-4" /> Cashback
      </Link>
      <Link href="/alerts" className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-2">
        <Bell className="w-4 h-4" /> Alerts
      </Link>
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

          <div className="flex-1 flex items-center justify-end gap-4 max-w-md">
            <form onSubmit={handleSearch} className="relative w-full max-w-[300px] hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search deals, stores..." 
                className="w-full pl-9 bg-muted/50 border-transparent focus-visible:bg-background"
              />
            </form>
            
            <Button asChild className="shrink-0 rounded-full font-bold">
              <Link href="/submit">
                <PlusCircle className="w-4 h-4 mr-2" />
                Submit Deal
              </Link>
            </Button>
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
