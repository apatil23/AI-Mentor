import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface ProjectModalProps {
  project: any;
  userId: string;
  onClose: () => void;
}

export default function ProjectModal({ project, userId, onClose }: ProjectModalProps) {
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
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Failed to Start Project",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const saveForLaterMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", `/api/users/${userId}/projects`, {
        projectId: project.id,
        status: "not_started",
        progress: 0
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", userId, "projects"] });
      toast({
        title: "Project Saved",
        description: `${project.title} has been saved to your projects list.`,
      });
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Failed to Save Project",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return (
    <Dialog open={true} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-3">
            <span>{project.title}</span>
            <Badge variant="outline">{project.category}</Badge>
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div>
            <p className="text-muted-foreground">{project.description}</p>
          </div>

          <div>
            <h4 className="font-medium text-foreground mb-3">Learning Objectives</h4>
            <ul className="space-y-2">
              {project.learningObjectives.map((objective: string, index: number) => (
                <li key={index} className="text-sm text-muted-foreground flex items-start">
                  <span className="text-accent mr-2">•</span>
                  {objective}
                </li>
              ))}
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium text-foreground mb-3">Skills You'll Learn</h4>
            <div className="flex flex-wrap gap-2">
              {project.skills.map((skill: string) => (
                <Badge key={skill} variant="secondary">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>

          {project.prerequisites.length > 0 && (
            <div>
              <h4 className="font-medium text-foreground mb-3">Prerequisites</h4>
              <div className="flex flex-wrap gap-2">
                {project.prerequisites.map((prereq: string) => (
                  <Badge key={prereq} variant="outline" className="text-xs">
                    {prereq}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-4 p-4 bg-muted rounded-lg">
            <div className="text-center">
              <div className="text-lg font-semibold text-foreground">{project.estimatedDays}</div>
              <div className="text-xs text-muted-foreground">Days</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-foreground capitalize">{project.difficulty}</div>
              <div className="text-xs text-muted-foreground">Difficulty</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-foreground">{project.skills.length}</div>
              <div className="text-xs text-muted-foreground">Skills</div>
            </div>
          </div>
          
          <div className="flex space-x-3 pt-4">
            <Button
              className="flex-1"
              onClick={() => startProjectMutation.mutate()}
              disabled={startProjectMutation.isPending || saveForLaterMutation.isPending}
              data-testid="button-start-project-modal"
            >
              {startProjectMutation.isPending ? "Starting..." : "Start Project"}
            </Button>
            <Button
              variant="outline"
              onClick={() => saveForLaterMutation.mutate()}
              disabled={startProjectMutation.isPending || saveForLaterMutation.isPending}
              data-testid="button-save-for-later"
            >
              {saveForLaterMutation.isPending ? "Saving..." : "Save for Later"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
