import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export default function Settings() {
  // Mock user ID for demo - in real app this would come from auth context
  const userId = "demo-user-id";

  const { data: user } = useQuery<any>({
    queryKey: ["/api/users", userId],
  });

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      
      <main className="ml-64 flex-1 p-8">
        <header className="mb-8">
          <h2 className="text-3xl font-bold text-foreground">Settings</h2>
          <p className="text-muted-foreground mt-1">
            Manage your account and learning preferences
          </p>
        </header>

        <div className="space-y-8 max-w-2xl">
          {/* Profile Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input 
                  id="name" 
                  value={user?.name || ""} 
                  placeholder="Your name"
                  data-testid="input-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input 
                  id="email" 
                  type="email" 
                  value={user?.email || ""} 
                  placeholder="your.email@example.com"
                  data-testid="input-email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input 
                  id="username" 
                  value={user?.username || ""} 
                  placeholder="username"
                  data-testid="input-username"
                />
              </div>
              <Button data-testid="button-save-profile">Save Changes</Button>
            </CardContent>
          </Card>

          {/* Learning Preferences */}
          <Card>
            <CardHeader>
              <CardTitle>Learning Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Current Skill Level</Label>
                <div className="flex items-center space-x-2">
                  <span className="text-2xl font-bold text-primary">{user?.skillLevel || 1}</span>
                  <span className="text-sm text-muted-foreground">/ 10</span>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Learning Goals</Label>
                <div className="flex flex-wrap gap-2">
                  {user?.learningGoals?.map((goal: string, index: number) => (
                    <Badge key={index} variant="secondary" data-testid={`goal-${index}`}>
                      {goal}
                      <button className="ml-1 text-xs hover:text-destructive">×</button>
                    </Badge>
                  )) || <span className="text-muted-foreground text-sm">No goals set</span>}
                </div>
                <div className="flex space-x-2">
                  <Input placeholder="Add a learning goal" data-testid="input-new-goal" />
                  <Button variant="outline" data-testid="button-add-goal">Add</Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Assessment Status</Label>
                <div className="flex items-center space-x-2">
                  {user?.completedAssessment ? (
                    <Badge variant="default" className="bg-green-100 text-green-800">
                      <i className="fas fa-check mr-1"></i>
                      Completed
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-muted-foreground">
                      <i className="fas fa-clock mr-1"></i>
                      Pending
                    </Badge>
                  )}
                </div>
              </div>

              <Button data-testid="button-save-preferences">Update Preferences</Button>
            </CardContent>
          </Card>

          {/* AI Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle>AI Recommendations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">Personalized Project Suggestions</p>
                  <p className="text-sm text-muted-foreground">
                    Get AI-powered project recommendations based on your skills and goals
                  </p>
                </div>
                <Button variant="outline" data-testid="button-refresh-ai">
                  <i className="fas fa-sync-alt mr-2"></i>
                  Refresh
                </Button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">Retake Skill Assessment</p>
                  <p className="text-sm text-muted-foreground">
                    Update your skill assessment to improve recommendation accuracy
                  </p>
                </div>
                <Button variant="outline" data-testid="button-retake-assessment">
                  <i className="fas fa-clipboard-check mr-2"></i>
                  Retake
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Account Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-destructive">Danger Zone</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-destructive/20 rounded-lg">
                <div>
                  <p className="font-medium text-foreground">Reset Learning Progress</p>
                  <p className="text-sm text-muted-foreground">
                    This will clear all your project progress and recommendations
                  </p>
                </div>
                <Button variant="destructive" data-testid="button-reset-progress">
                  Reset Progress
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}