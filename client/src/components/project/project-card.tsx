import { useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface ProjectCardProps {
  project: any;
  matchScore?: number;
  onViewDetails: () => void;
  userId: string;
}

export default function ProjectCard({ project, matchScore, onViewDetails, userId }: ProjectCardProps) {
  const { toast } = useToast();

  const startProjectMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", `/api/users/${userId}/projects`, {
        projectId: project.id,
        status: "in_progress",
        progress: 0
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", userId, "projects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", userId, "stats"] });
      toast({
        title: "Project Started!",
        description: `You've started working on ${project.title}. Good luck!`,
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to Start Project",
        description: error.message,
        variant: "destructive",
      });
    },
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

  const { icon, colors } = getIconDetails(project.iconType, project.iconColor);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case "beginner":
        return "bg-green-100 text-green-800";
      case "intermediate":
        return "bg-yellow-100 text-yellow-800";
      case "advanced":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer group">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-2">
          <div className={`w-10 h-10 ${colors} rounded-lg flex items-center justify-center`}>
            <i className={icon}></i>
          </div>
          <div>
            <h4 className="font-semibold text-foreground">{project.title}</h4>
            <p className="text-sm text-muted-foreground">
              {project.category} • {project.difficulty}
            </p>
          </div>
        </div>
        {matchScore && (
          <Badge variant="secondary" className="text-accent bg-accent/10">
            Match: {matchScore}%
          </Badge>
        )}
      </div>
      
      <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
        {project.description}
      </p>
      
      <div className="flex flex-wrap gap-2 mb-4">
        {project.skills.slice(0, 3).map((skill: string) => (
          <Badge key={skill} variant="outline" className="text-xs">
            {skill}
          </Badge>
        ))}
      </div>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
          <span>
            <i className="fas fa-clock mr-1"></i>
            {project.estimatedDays} day{project.estimatedDays > 1 ? "s" : ""}
          </span>
          <span className={`px-2 py-1 rounded-full text-xs ${getDifficultyColor(project.difficulty)}`}>
            {project.difficulty}
          </span>
        </div>
        <div className="flex space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onViewDetails}
            data-testid={`button-view-details-${project.id}`}
          >
            Details
          </Button>
          <Button
            size="sm"
            onClick={() => startProjectMutation.mutate()}
            disabled={startProjectMutation.isPending}
            data-testid={`button-start-project-${project.id}`}
          >
            {startProjectMutation.isPending ? "Starting..." : "Start"}
          </Button>
        </div>
      </div>
    </Card>
  );
}
