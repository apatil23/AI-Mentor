import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";

interface StatsOverviewProps {
  userId: string;
}

export default function StatsOverview({ userId }: StatsOverviewProps) {
  const { data: stats } = useQuery<any>({
    queryKey: ["/api/users", userId, "stats"],
  });

  const statCards = [
    {
      icon: "fas fa-tasks",
      iconColor: "text-primary",
      iconBg: "bg-primary/10",
      value: stats?.completedProjects || 0,
      label: "Projects Completed",
      testId: "stat-completed-projects"
    },
    {
      icon: "fas fa-clock",
      iconColor: "text-accent",
      iconBg: "bg-accent/10",
      value: stats?.learningHours || 0,
      label: "Hours Learned",
      testId: "stat-learning-hours"
    },
    {
      icon: "fas fa-trophy",
      iconColor: "text-green-600",
      iconBg: "bg-green-100",
      value: stats?.skillLevel || 1,
      label: "Skill Level",
      testId: "stat-skill-level"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {statCards.map((stat) => (
        <Card key={stat.label} className="p-6">
          <div className="flex items-center space-x-3">
            <div className={`w-12 h-12 ${stat.iconBg} rounded-lg flex items-center justify-center`}>
              <i className={`${stat.icon} ${stat.iconColor} text-xl`}></i>
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground" data-testid={stat.testId}>
                {stat.value}
              </p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
