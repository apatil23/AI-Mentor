import { useState } from "react";
import { useLocation } from "wouter";
import AIChatModal from "@/components/ai-chat/ai-chat-modal";

export default function Sidebar() {
  const [location, setLocation] = useLocation();
  const [isChatOpen, setIsChatOpen] = useState(false);
  
  // Mock user ID for demo - in real app this would come from auth context
  const userId = "demo-user-id";

  const navItems = [
    { icon: "fas fa-home", label: "Dashboard", path: "/" },
    { icon: "fas fa-project-diagram", label: "My Projects", path: "/projects" },
    { icon: "fas fa-chart-line", label: "Progress", path: "/progress" },
    { icon: "fas fa-cog", label: "Settings", path: "/settings" },
  ];

  return (
    <aside className="w-64 bg-card border-r border-border fixed left-0 top-0 h-full">
      <div className="p-6">
        <div className="flex items-center space-x-2 mb-8">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <i className="fas fa-graduation-cap text-primary-foreground text-lg"></i>
          </div>
          <h1 className="text-xl font-bold text-foreground">AI Missing Mentor</h1>
        </div>
        
        <nav className="space-y-2">
          {navItems.map((item) => (
            <button
              key={item.path}
              onClick={() => setLocation(item.path)}
              className={`flex items-center space-x-3 px-3 py-2 rounded-lg w-full text-left transition-colors ${
                location === item.path
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
              data-testid={`nav-${item.label.toLowerCase().replace(" ", "-")}`}
            >
              <i className={`${item.icon} w-5`}></i>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        
        <div className="mt-8 p-4 bg-muted rounded-lg">
          <div className="flex items-center space-x-2 mb-2">
            <i className="fas fa-robot text-accent"></i>
            <span className="text-sm font-medium">AI Assistant</span>
          </div>
          <p className="text-xs text-muted-foreground mb-3">Need help with your learning path?</p>
          <button 
            onClick={() => setIsChatOpen(true)}
            className="w-full bg-primary text-primary-foreground px-3 py-1.5 rounded-md text-sm hover:opacity-90 transition-opacity"
            data-testid="button-chat-ai"
          >
            Chat with AI
          </button>
        </div>
        
        <AIChatModal 
          isOpen={isChatOpen}
          onClose={() => setIsChatOpen(false)}
          userId={userId}
        />
      </div>
    </aside>
  );
}
