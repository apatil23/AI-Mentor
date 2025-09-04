import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import StatsOverview from "@/components/dashboard/stats-overview";
import AIRecommendations from "@/components/dashboard/ai-recommendations";
import CurrentProjects from "@/components/dashboard/current-projects";
import SkillAssessment from "@/components/dashboard/skill-assessment";
import LearningPath from "@/components/dashboard/learning-path";

export default function Dashboard() {
  // Mock user ID for demo - in real app this would come from auth context
  const userId = "demo-user-id";

  const { data: user } = useQuery<any>({
    queryKey: ["/api/users", userId],
  });

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      
      <main className="ml-64 flex-1 p-8">
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-foreground">
              Welcome back, <span data-testid="text-username">{user?.name || "Learner"}</span>!
            </h2>
            <p className="text-muted-foreground mt-1">
              Continue your learning journey with AI-curated projects
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <button 
              className="p-2 rounded-lg border border-border hover:bg-muted transition-colors"
              data-testid="button-notifications"
            >
              <i className="fas fa-bell text-muted-foreground"></i>
            </button>
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-medium" data-testid="text-user-initials">
                {user?.name?.charAt(0) || "L"}
              </span>
            </div>
          </div>
        </header>

        <div className="space-y-8">
          <StatsOverview userId={userId} />
          <AIRecommendations userId={userId} />
          <CurrentProjects userId={userId} />
          {user && !user.completedAssessment && (
            <SkillAssessment userId={userId} />
          )}
          <LearningPath userId={userId} />
        </div>
      </main>
    </div>
  );
}
