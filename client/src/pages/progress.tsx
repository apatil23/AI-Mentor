import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function ProgressPage() {
  // Mock user ID for demo - in real app this would come from auth context
  const userId = "demo-user-id";

  const { data: stats } = useQuery<any>({
    queryKey: ["/api/users", userId, "stats"],
  });

  const { data: userProjects } = useQuery<any[]>({
    queryKey: ["/api/users", userId, "projects"],
  });

  const progressData = [
    {
      skill: "React Development",
      progress: 75,
      projects: 3,
      hours: 24,
      color: "bg-blue-500"
    },
    {
      skill: "JavaScript ES6+",
      progress: 60,
      projects: 2,
      hours: 18,
      color: "bg-yellow-500"
    },
    {
      skill: "CSS & Styling",
      progress: 45,
      projects: 2,
      hours: 12,
      color: "bg-purple-500"
    },
    {
      skill: "Backend Development",
      progress: 30,
      projects: 1,
      hours: 8,
      color: "bg-green-500"
    }
  ];

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      
      <main className="ml-64 flex-1 p-8">
        <header className="mb-8">
          <h2 className="text-3xl font-bold text-foreground">Learning Progress</h2>
          <p className="text-muted-foreground mt-1">
            Track your skill development and achievements
          </p>
        </header>

        <div className="space-y-8">
          {/* Overall Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Projects</p>
                    <p className="text-2xl font-bold text-foreground" data-testid="total-projects">
                      {stats?.totalProjects || 0}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <i className="fas fa-tasks text-primary text-xl"></i>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Completed</p>
                    <p className="text-2xl font-bold text-foreground" data-testid="completed-projects">
                      {stats?.completedProjects || 0}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <i className="fas fa-check text-green-600 text-xl"></i>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Learning Hours</p>
                    <p className="text-2xl font-bold text-foreground" data-testid="learning-hours">
                      {stats?.learningHours || 0}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                    <i className="fas fa-clock text-accent text-xl"></i>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Skill Level</p>
                    <p className="text-2xl font-bold text-foreground" data-testid="skill-level">
                      {stats?.skillLevel || 1}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                    <i className="fas fa-trophy text-indigo-600 text-xl"></i>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Skill Progress */}
          <Card>
            <CardHeader>
              <CardTitle>Skill Development</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {progressData.map((skill) => (
                  <div key={skill.skill} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-foreground">{skill.skill}</h4>
                      <span className="text-sm text-muted-foreground">
                        {skill.progress}% • {skill.projects} projects • {skill.hours}h
                      </span>
                    </div>
                    <div className="relative">
                      <Progress value={skill.progress} className="h-3" />
                      <div 
                        className={`absolute top-0 left-0 h-3 rounded-full ${skill.color}`}
                        style={{ width: `${skill.progress}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {userProjects && userProjects.length > 0 ? (
                  userProjects.slice(0, 5).map((project, index) => (
                    <div key={project.id} className="flex items-center space-x-4 p-3 rounded-lg bg-muted/50">
                      <div className="w-2 h-2 bg-primary rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-foreground">
                          {project.status === "completed" ? "Completed" : 
                           project.status === "in_progress" ? "Working on" : "Started"} {project.project?.title || "Unknown Project"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {project.project?.category || "General"} • {project.progress || 0}% complete
                        </p>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        Today
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground text-sm">No recent activity</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}