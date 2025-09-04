import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { AssessmentQuestion } from "@shared/schema";

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentAnswer, setCurrentAnswer] = useState("");
  const { toast } = useToast();

  // Mock user ID for demo - in real app this would come from auth context
  const userId = "demo-user-id";

  const { data: questions, isLoading } = useQuery<AssessmentQuestion[]>({
    queryKey: ["/api/assessment/questions"],
  });

  const submitAssessmentMutation = useMutation({
    mutationFn: async (assessments: any[]) => {
      return apiRequest("POST", `/api/users/${userId}/assessments`, { assessments });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", userId] });
      toast({
        title: "Assessment Complete!",
        description: "Your personalized recommendations are being generated.",
      });
      setLocation("/");
    },
    onError: (error) => {
      toast({
        title: "Assessment Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading || !questions) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading assessment questions...</p>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  const handleNext = () => {
    if (!currentAnswer) {
      toast({
        title: "Please select an answer",
        description: "Choose an option before proceeding.",
        variant: "destructive",
      });
      return;
    }

    const newAnswers = { ...answers, [currentQuestion.skill]: currentAnswer };
    setAnswers(newAnswers);

    if (isLastQuestion) {
      // Submit assessment
      const assessments = Object.entries(newAnswers).map(([skill, value]) => {
        const option = questions
          .find(q => q.skill === skill)
          ?.options.find(opt => opt.value === value);
        
        return {
          skill,
          level: option?.level || "beginner",
          confidence: value === "advanced" ? 5 : value === "intermediate" ? 3 : 1,
        };
      });

      submitAssessmentMutation.mutate(assessments);
    } else {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setCurrentAnswer("");
    }
  };

  const handleSkip = () => {
    if (isLastQuestion) {
      setLocation("/");
    } else {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setCurrentAnswer("");
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-lg flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-graduation-cap text-primary-foreground text-2xl"></i>
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Welcome to AI Missing Mentor</h1>
          <p className="text-muted-foreground">
            Let's understand your skills to provide personalized project recommendations
          </p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between mb-4">
              <CardTitle>Skill Assessment</CardTitle>
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <i className="fas fa-brain text-accent"></i>
                <span>AI Enhanced</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
                <span>{Math.round(progress)}% complete</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-foreground mb-4">
                {currentQuestion.question}
              </h3>
              
              <RadioGroup
                value={currentAnswer}
                onValueChange={setCurrentAnswer}
                className="space-y-3"
                data-testid="assessment-options"
              >
                {currentQuestion.options.map((option) => (
                  <div key={option.value} className="flex items-center space-x-3">
                    <RadioGroupItem value={option.value} id={option.value} />
                    <Label 
                      htmlFor={option.value} 
                      className="flex-1 cursor-pointer text-sm"
                      data-testid={`option-${option.value}`}
                    >
                      {option.label}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <div className="flex justify-between pt-4">
              <Button 
                variant="ghost" 
                onClick={handleSkip}
                data-testid="button-skip"
              >
                Skip
              </Button>
              <Button 
                onClick={handleNext}
                disabled={submitAssessmentMutation.isPending}
                data-testid="button-next"
              >
                {submitAssessmentMutation.isPending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground mr-2"></div>
                    Processing...
                  </>
                ) : isLastQuestion ? (
                  "Complete Assessment"
                ) : (
                  "Next"
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
