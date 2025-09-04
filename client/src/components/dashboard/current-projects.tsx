import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface CurrentProjectsProps {
  userId: string;
}

interface UserProjectWithDetails {
  id: string;
  userId: string;
  projectId: string;
  status: string;
  progress: number;
  startedAt?: Date;
  completedAt?: Date;
  project: any;
}

export default function CurrentProjects({ userId }: CurrentProjectsProps) {
  const { data: userProjects, isLoading } = useQuery<UserProjectWithDetails[]>({
    queryKey: ["/api/users", userId, "projects"],
  });

  const inProgressProjects = userProjects?.filter(up => up.status === "in_progress") || [];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h3 className="text-2xl font-bold text-foreground">Continue Learning</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2].map((i) => (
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
      </div>
    );
  }

  if (inProgressProjects.length === 0) {
    return (
      <div className="space-y-6">
        <h3 className="text-2xl font-bold text-foreground">Continue Learning</h3>
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-play text-muted-foreground text-xl"></i>
          </div>
          <h4 className="text-lg font-medium text-foreground mb-2">No Active Projects</h4>
          <p className="text-muted-foreground text-sm">
            Start a project from the recommendations above to begin learning.
          </p>
        </div>
      </div>
    );
  }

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

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold text-foreground">Continue Learning</h3>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {inProgressProjects.map((userProject) => {
          const { icon, colors } = getIconDetails(
            userProject.project.iconType, 
            userProject.project.iconColor
          );
          
          return (
            <Card key={userProject.id} className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className={`w-12 h-12 ${colors} rounded-lg flex items-center justify-center`}>
                    <i className={`${icon} text-xl`}></i>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">{userProject.project.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {userProject.project.category} • In Progress
                    </p>
                  </div>
                </div>
                <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                  {userProject.progress}% Complete
                </span>
              </div>
              
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Progress</span>
                  <span className="text-sm font-medium text-foreground">
                    Day {Math.ceil((userProject.progress / 100) * userProject.project.estimatedDays)} of {userProject.project.estimatedDays}
                  </span>
                </div>
                <Progress value={userProject.progress} className="h-2" />
              </div>
              
              <Button 
                className="w-full"
                data-testid={`button-continue-project-${userProject.id}`}
              >
                Continue Project
              </Button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
