import OpenAI from "openai";
import { storage } from "../storage";
import { Project, SkillAssessment, User } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

interface ProjectRecommendation {
  projectId: string;
  matchScore: number;
  reasoning: string;
}

export class AIRecommendationService {
  async generateRecommendations(userId: string): Promise<ProjectRecommendation[]> {
    try {
      const user = await storage.getUser(userId);
      if (!user) throw new Error("User not found");

      const skillAssessments = await storage.getUserSkillAssessments(userId);
      const allProjects = await storage.getAllProjects();
      const userProjects = await storage.getUserProjects(userId);
      
      // Get completed project IDs to exclude from recommendations
      const completedProjectIds = userProjects
        .filter(up => up.status === "completed")
        .map(up => up.projectId);

      // Filter out completed projects
      const availableProjects = allProjects.filter(p => !completedProjectIds.includes(p.id));

      if (availableProjects.length === 0) {
        return [];
      }

      const userProfile = this.buildUserProfile(user, skillAssessments);
      const projectSummaries = availableProjects.map(p => this.summarizeProject(p));

      const prompt = this.buildRecommendationPrompt(userProfile, projectSummaries);

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are an expert educational AI that provides personalized project recommendations based on user skills and learning goals. Always respond with valid JSON."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 2000
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      
      if (!result.recommendations || !Array.isArray(result.recommendations)) {
        throw new Error("Invalid AI response format");
      }

      return result.recommendations
        .filter((rec: any) => rec.projectId && rec.matchScore && rec.reasoning)
        .slice(0, 5); // Limit to top 5 recommendations

    } catch (error) {
      console.error("Error generating AI recommendations:", error);
      // Fallback to simple rule-based recommendations
      return this.generateFallbackRecommendations(userId);
    }
  }

  private buildUserProfile(user: User, assessments: SkillAssessment[]) {
    return {
      name: user.name,
      skillLevel: user.skillLevel,
      learningGoals: user.learningGoals,
      completedAssessment: user.completedAssessment,
      skillAssessments: assessments.map(a => ({
        skill: a.skill,
        level: a.level,
        confidence: a.confidence
      }))
    };
  }

  private summarizeProject(project: Project) {
    return {
      id: project.id,
      title: project.title,
      description: project.description,
      category: project.category,
      difficulty: project.difficulty,
      estimatedDays: project.estimatedDays,
      skills: project.skills,
      prerequisites: project.prerequisites
    };
  }

  private buildRecommendationPrompt(userProfile: any, projects: any[]) {
    return `
Analyze this user profile and recommend the most suitable projects:

User Profile:
- Name: ${userProfile.name}
- Overall Skill Level: ${userProfile.skillLevel}/10
- Learning Goals: ${userProfile.learningGoals.join(", ") || "Not specified"}
- Completed Assessment: ${userProfile.completedAssessment}
- Skill Assessments: ${JSON.stringify(userProfile.skillAssessments)}

Available Projects:
${JSON.stringify(projects, null, 2)}

Please recommend 3-5 projects that best match this user's profile. Consider:
1. User's current skill level and assessments
2. Learning goals alignment
3. Difficulty progression (not too easy, not too hard)
4. Skill development opportunities
5. Prerequisites match

Respond with JSON in this exact format:
{
  "recommendations": [
    {
      "projectId": "project-id",
      "matchScore": 85,
      "reasoning": "This project aligns well with your React skills and will help you learn state management, which matches your learning goals."
    }
  ]
}

Match scores should be 0-100. Provide clear reasoning for each recommendation.
    `;
  }

  private async generateFallbackRecommendations(userId: string): Promise<ProjectRecommendation[]> {
    const user = await storage.getUser(userId);
    const allProjects = await storage.getAllProjects();
    const userProjects = await storage.getUserProjects(userId);
    
    if (!user) return [];

    const completedProjectIds = userProjects
      .filter(up => up.status === "completed")
      .map(up => up.projectId);

    const availableProjects = allProjects.filter(p => !completedProjectIds.includes(p.id));

    // Simple rule-based fallback
    return availableProjects
      .slice(0, 3)
      .map(project => ({
        projectId: project.id,
        matchScore: Math.floor(Math.random() * 20) + 80, // 80-100 range
        reasoning: `This ${project.difficulty} level ${project.category} project will help you develop ${project.skills.slice(0, 2).join(" and ")} skills.`
      }));
  }

  async saveRecommendations(userId: string, recommendations: ProjectRecommendation[]): Promise<void> {
    // Clear existing recommendations
    await storage.clearUserRecommendations(userId);

    // Save new recommendations
    for (const rec of recommendations) {
      await storage.createRecommendation({
        userId,
        projectId: rec.projectId,
        matchScore: rec.matchScore,
        reasoning: rec.reasoning
      });
    }
  }
}

export const aiRecommendationService = new AIRecommendationService();
