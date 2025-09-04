import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export default function Projects() {
  // Mock user ID for demo - in real app this would come from auth context
  const userId = "demo-user-id";

  const { data: userProjects, isLoading } = useQuery<any[]>({
    queryKey: ["/api/users", userId, "projects"],
  });

  const getIconDetails = (iconType: string, iconColor: string) => {
    const iconMap: Record<string, string> = {
      react: "fab fa-react",
      python: "fab fa-python",
      mobile: "fas fa-mobile-alt",
      server: "fas fa-server",
      brain: "fas fa-brain",
      javascript: "fab fa-js-square",
      database: "fas fa-database"
    };

    const colorMap: Record<string, string> = {
      blue: "text-blue-600 bg-blue-100",
      green: "text-green-600 bg-green-100",
      purple: "text-purple-600 bg-purple-100",
      orange: "text-orange-600 bg-orange-100",
      indigo: "text-indigo-600 bg-indigo-100",
      red: "text-red-600 bg-red-100"
    };

    return {
      icon: iconMap[iconType] || "fas fa-code",
      colors: colorMap[iconColor] || "text-gray-600 bg-gray-100"
    };
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "in_progress":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      
      <main className="ml-64 flex-1 p-8">
        <header className="mb-8">
          <h2 className="text-3xl font-bold text-foreground">My Projects</h2>
          <p className="text-muted-foreground mt-1">
            Track your learning journey and project progress
          </p>
        </header>

        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="p-6">
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                  <div className="h-2 bg-muted rounded w-full"></div>
                  <div className="h-8 bg-muted rounded"></div>
                </div>
              </Card>
            ))}
          </div>
        ) : userProjects && userProjects.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {userProjects.map((userProject) => {
              const { icon, colors } = getIconDetails(
                userProject.project?.iconType || "code",
                userProject.project?.iconColor || "blue"
              );
              
              return (
                <Card key={userProject.id} className="p-6" data-testid={`project-card-${userProject.id}`}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className={`w-12 h-12 ${colors} rounded-lg flex items-center justify-center`}>
                        <i className={`${icon} text-xl`}></i>
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground">
                          {userProject.project?.title || "Unknown Project"}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          {userProject.project?.category || "General"} • {userProject.project?.difficulty || "Beginner"}
                        </p>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(userProject.status)}`}>
                      {userProject.status === "not_started" ? "Not Started" : 
                       userProject.status === "in_progress" ? "In Progress" : "Completed"}
                    </span>
                  </div>
                  
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Progress</span>
                      <span className="text-sm font-medium text-foreground">
                        {userProject.progress || 0}%
                      </span>
                    </div>
                    <Progress value={userProject.progress || 0} className="h-2" />
                  </div>
                  
                  <Button 
                    className="w-full"
                    variant={userProject.status === "completed" ? "outline" : "default"}
                    data-testid={`button-project-action-${userProject.id}`}
                  >
                    {userProject.status === "completed" ? "Review Project" : 
                     userProject.status === "in_progress" ? "Continue" : "Start Project"}
                  </Button>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-project-diagram text-muted-foreground text-xl"></i>
            </div>
            <h4 className="text-lg font-medium text-foreground mb-2">No Projects Yet</h4>
            <p className="text-muted-foreground text-sm">
              Visit the dashboard to discover AI-curated projects and start your learning journey.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}