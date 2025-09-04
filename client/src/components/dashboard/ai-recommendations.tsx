import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import ProjectCard from "@/components/project/project-card";
import ProjectModal from "@/components/project/project-modal";

interface AIRecommendationsProps {
  userId: string;
}

interface EnrichedRecommendation {
  projectId: string;
  matchScore: number;
  reasoning: string;
  project: any;
}

export default function AIRecommendations({ userId }: AIRecommendationsProps) {
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const { toast } = useToast();

  const { data: recommendations, isLoading } = useQuery<EnrichedRecommendation[]>({
    queryKey: ["/api/users", userId, "recommendations"],
  });

  const refreshMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", `/api/users/${userId}/recommendations/refresh`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", userId, "recommendations"] });
      toast({
        title: "Recommendations Updated",
        description: "Your AI-curated projects have been refreshed based on your latest progress.",
      });
    },
    onError: (error) => {
      toast({
        title: "Refresh Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <h3 className="text-2xl font-bold text-foreground">AI-Curated Projects for You</h3>
            <div className="ai-badge px-3 py-1 rounded-full">
              <span className="text-white text-xs font-medium flex items-center space-x-1">
                <i className="fas fa-robot"></i>
                <span>AI Powered</span>
              </span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-card rounded-lg border border-border p-6">
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-muted rounded w-3/4"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
                <div className="space-y-2">
                  <div className="h-3 bg-muted rounded"></div>
                  <div className="h-3 bg-muted rounded w-5/6"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!recommendations || recommendations.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <h3 className="text-2xl font-bold text-foreground">AI-Curated Projects for You</h3>
            <div className="ai-badge px-3 py-1 rounded-full">
              <span className="text-white text-xs font-medium flex items-center space-x-1">
                <i className="fas fa-robot"></i>
                <span>AI Powered</span>
              </span>
            </div>
          </div>
          <Button
            variant="ghost"
            onClick={() => refreshMutation.mutate()}
            disabled={refreshMutation.isPending}
            className="text-primary hover:text-primary/80 text-sm font-medium"
            data-testid="button-refresh-recommendations"
          >
            <span>Generate Recommendations</span>
            <i className="fas fa-sync-alt ml-2"></i>
          </Button>
        </div>
        
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-lightbulb text-muted-foreground text-xl"></i>
          </div>
          <h4 className="text-lg font-medium text-foreground mb-2">No Recommendations Yet</h4>
          <p className="text-muted-foreground text-sm">
            Complete the skill assessment to get personalized project recommendations.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <h3 className="text-2xl font-bold text-foreground">AI-Curated Projects for You</h3>
            <div className="ai-badge px-3 py-1 rounded-full">
              <span className="text-white text-xs font-medium flex items-center space-x-1">
                <i className="fas fa-robot"></i>
                <span>AI Powered</span>
              </span>
            </div>
          </div>
          <Button
            variant="ghost"
            onClick={() => refreshMutation.mutate()}
            disabled={refreshMutation.isPending}
            className="text-primary hover:text-primary/80 text-sm font-medium"
            data-testid="button-refresh-recommendations"
          >
            {refreshMutation.isPending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary mr-2"></div>
                Refreshing...
              </>
            ) : (
              <>
                <span>Refresh Recommendations</span>
                <i className="fas fa-sync-alt ml-2"></i>
              </>
            )}
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {recommendations.map((rec) => (
            <ProjectCard
              key={rec.projectId}
              project={rec.project}
              matchScore={rec.matchScore}
              onViewDetails={() => setSelectedProject(rec.project)}
              userId={userId}
            />
          ))}
        </div>
      </div>

      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          userId={userId}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </>
  );
}
