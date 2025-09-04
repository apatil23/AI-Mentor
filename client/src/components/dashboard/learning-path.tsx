import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface LearningPathProps {
  userId: string;
}

export default function LearningPath({ userId }: LearningPathProps) {
  const { data: userProjects } = useQuery({
    queryKey: ["/api/users", userId, "projects"],
  });

  // Sample learning path - in a real app this would be dynamically generated
  const learningSteps = [
    {
      id: 1,
      title: "JavaScript Fundamentals",
      description: "Variables, functions, and control structures",
      status: "completed",
      icon: "fas fa-check",
      iconColor: "text-white",
      bgColor: "bg-green-500"
    },
    {
      id: 2,
      title: "React Components & Props",
      description: "Building reusable components and passing data",
      status: "in_progress",
      progress: 60,
      icon: "2",
      iconColor: "text-primary-foreground",
      bgColor: "bg-primary"
    },
    {
      id: 3,
      title: "State Management & Hooks",
      description: "Managing component state and side effects",
      status: "upcoming",
      icon: "3",
      iconColor: "text-muted-foreground",
      bgColor: "bg-muted"
    },
    {
      id: 4,
      title: "Full Stack Project",
      description: "Combining frontend and backend skills",
      status: "upcoming",
      icon: "4",
      iconColor: "text-muted-foreground",
      bgColor: "bg-muted"
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "text-green-600";
      case "in_progress":
        return "text-primary";
      default:
        return "text-muted-foreground";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "completed":
        return "Completed";
      case "in_progress":
        return "In Progress";
      default:
        return "Upcoming";
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Your Learning Path</CardTitle>
          <Button variant="ghost" className="text-primary hover:text-primary/80 text-sm font-medium">
            Customize Path
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {learningSteps.map((step) => (
            <div key={step.id} className="flex items-center space-x-4">
              <div className={`w-8 h-8 ${step.bgColor} rounded-full flex items-center justify-center flex-shrink-0`}>
                {step.status === "completed" ? (
                  <i className={`fas fa-check ${step.iconColor} text-sm`}></i>
                ) : (
                  <span className={`${step.iconColor} text-sm font-bold`}>{step.icon}</span>
                )}
              </div>
              <div className="flex-1">
                <h4 className={`font-medium ${step.status === "upcoming" ? "text-muted-foreground" : "text-foreground"}`}>
                  {step.title}
                </h4>
                <p className="text-sm text-muted-foreground">{step.description}</p>
                {step.status === "in_progress" && step.progress && (
                  <div className="mt-2">
                    <Progress value={step.progress} className="h-1.5" />
                  </div>
                )}
              </div>
              <span className={`text-sm font-medium ${getStatusColor(step.status)}`}>
                {getStatusLabel(step.status)}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
