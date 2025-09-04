import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface SkillAssessmentProps {
  userId: string;
}

export default function SkillAssessment({ userId }: SkillAssessmentProps) {
  const [, setLocation] = useLocation();

  const startAssessment = () => {
    setLocation("/onboarding");
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Skill Assessment</CardTitle>
            <p className="text-muted-foreground text-sm mt-1">
              Help us improve your recommendations
            </p>
          </div>
          <div className="ai-badge px-3 py-1 rounded-full">
            <span className="text-white text-xs font-medium flex items-center space-x-1">
              <i className="fas fa-brain"></i>
              <span>AI Enhanced</span>
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-clipboard-check text-primary text-xl"></i>
          </div>
          <h4 className="text-lg font-medium text-foreground mb-2">
            Complete Your Skill Assessment
          </h4>
          <p className="text-muted-foreground text-sm mb-6">
            Answer a few questions about your programming experience to get personalized project recommendations.
          </p>
          <Button 
            onClick={startAssessment}
            data-testid="button-start-assessment"
          >
            Start Assessment
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
