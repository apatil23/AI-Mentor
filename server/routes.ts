import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserSchema, 
  insertUserProjectSchema, 
  insertSkillAssessmentSchema,
  type AssessmentQuestion
} from "@shared/schema";
import { aiRecommendationService } from "./services/ai-recommendations";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists with this email" });
      }

      const user = await storage.createUser(userData);
      res.json({ user: { id: user.id, name: user.name, email: user.email } });
    } catch (error) {
      res.status(400).json({ message: "Invalid user data", error: error instanceof Error ? error.message : String(error) });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
      }

      const user = await storage.getUserByEmail(email);
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      res.json({ user: { id: user.id, name: user.name, email: user.email } });
    } catch (error) {
      res.status(500).json({ message: "Login failed", error: error instanceof Error ? error.message : String(error) });
    }
  });

  // User routes
  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Don't return password
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user", error: error instanceof Error ? error.message : String(error) });
    }
  });

  app.patch("/api/users/:id", async (req, res) => {
    try {
      const updates = req.body;
      const user = await storage.updateUser(req.params.id, updates);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ message: "Failed to update user", error: error instanceof Error ? error.message : String(error) });
    }
  });

  // Project routes
  app.get("/api/projects", async (req, res) => {
    try {
      const projects = await storage.getAllProjects();
      res.json(projects);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch projects", error: error instanceof Error ? error.message : String(error) });
    }
  });

  app.get("/api/projects/:id", async (req, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch project", error: error instanceof Error ? error.message : String(error) });
    }
  });

  // User project routes
  app.get("/api/users/:userId/projects", async (req, res) => {
    try {
      const userProjects = await storage.getUserProjects(req.params.userId);
      
      // Enrich with project details
      const enrichedProjects = await Promise.all(
        userProjects.map(async (up) => {
          const project = await storage.getProject(up.projectId);
          return {
            ...up,
            project
          };
        })
      );
      
      res.json(enrichedProjects);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user projects", error: error instanceof Error ? error.message : String(error) });
    }
  });

  app.post("/api/users/:userId/projects", async (req, res) => {
    try {
      const userProjectData = insertUserProjectSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      
      // Check if user project already exists
      const existing = await storage.getUserProject(req.params.userId, userProjectData.projectId);
      if (existing) {
        return res.status(400).json({ message: "User already has this project" });
      }

      const userProject = await storage.createUserProject({
        ...userProjectData,
        startedAt: userProjectData.status === "in_progress" ? new Date() : undefined
      });
      
      res.json(userProject);
    } catch (error) {
      res.status(400).json({ message: "Failed to create user project", error: error instanceof Error ? error.message : String(error) });
    }
  });

  app.patch("/api/user-projects/:id", async (req, res) => {
    try {
      const updates = req.body;
      
      // Set completion date if status is completed
      if (updates.status === "completed" && updates.progress === 100) {
        updates.completedAt = new Date();
      }

      const userProject = await storage.updateUserProject(req.params.id, updates);
      if (!userProject) {
        return res.status(404).json({ message: "User project not found" });
      }
      
      res.json(userProject);
    } catch (error) {
      res.status(500).json({ message: "Failed to update user project", error: error instanceof Error ? error.message : String(error) });
    }
  });

  // Skill assessment routes
  app.get("/api/assessment/questions", async (req, res) => {
    try {
      const questions: AssessmentQuestion[] = [
        {
          skill: "react",
          question: "How comfortable are you with React state management?",
          options: [
            { value: "beginner", label: "Beginner - Just starting with useState", level: "beginner" },
            { value: "intermediate", label: "Intermediate - Comfortable with hooks and context", level: "intermediate" },
            { value: "advanced", label: "Advanced - Using Redux, Zustand, or similar", level: "advanced" }
          ]
        },
        {
          skill: "javascript",
          question: "What's your experience with modern JavaScript features?",
          options: [
            { value: "beginner", label: "Basic syntax and simple functions", level: "beginner" },
            { value: "intermediate", label: "ES6+ features, async/await, destructuring", level: "intermediate" },
            { value: "advanced", label: "Advanced patterns, closures, prototypes", level: "advanced" }
          ]
        },
        {
          skill: "css",
          question: "How would you rate your CSS and styling skills?",
          options: [
            { value: "beginner", label: "Basic styling and simple layouts", level: "beginner" },
            { value: "intermediate", label: "Flexbox, Grid, responsive design", level: "intermediate" },
            { value: "advanced", label: "Animations, preprocessors, design systems", level: "advanced" }
          ]
        },
        {
          skill: "backend",
          question: "What's your experience with backend development?",
          options: [
            { value: "beginner", label: "New to backend development", level: "beginner" },
            { value: "intermediate", label: "Basic APIs, databases, authentication", level: "intermediate" },
            { value: "advanced", label: "Microservices, scaling, architecture", level: "advanced" }
          ]
        },
        {
          skill: "databases",
          question: "How comfortable are you with databases?",
          options: [
            { value: "beginner", label: "Basic SQL queries", level: "beginner" },
            { value: "intermediate", label: "Database design, joins, indexes", level: "intermediate" },
            { value: "advanced", label: "Performance optimization, NoSQL, scaling", level: "advanced" }
          ]
        }
      ];
      
      res.json(questions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch assessment questions", error: error instanceof Error ? error.message : String(error) });
    }
  });

  app.post("/api/users/:userId/assessments", async (req, res) => {
    try {
      const { assessments } = req.body;
      
      if (!Array.isArray(assessments)) {
        return res.status(400).json({ message: "Assessments must be an array" });
      }

      const results = [];
      for (const assessment of assessments) {
        const assessmentData = insertSkillAssessmentSchema.parse({
          ...assessment,
          userId: req.params.userId
        });
        
        const result = await storage.createSkillAssessment(assessmentData);
        results.push(result);
      }

      // Mark user as having completed assessment
      await storage.updateUser(req.params.userId, { completedAssessment: true });

      // Generate AI recommendations based on assessment
      try {
        const recommendations = await aiRecommendationService.generateRecommendations(req.params.userId);
        await aiRecommendationService.saveRecommendations(req.params.userId, recommendations);
      } catch (error) {
        console.error("Failed to generate recommendations after assessment:", error);
      }

      res.json(results);
    } catch (error) {
      res.status(400).json({ message: "Failed to save assessments", error: error instanceof Error ? error.message : String(error) });
    }
  });

  app.get("/api/users/:userId/assessments", async (req, res) => {
    try {
      const assessments = await storage.getUserSkillAssessments(req.params.userId);
      res.json(assessments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch assessments", error: error instanceof Error ? error.message : String(error) });
    }
  });

  // Recommendation routes
  app.get("/api/users/:userId/recommendations", async (req, res) => {
    try {
      const recommendations = await storage.getUserRecommendations(req.params.userId);
      
      // Enrich with project details
      const enrichedRecommendations = await Promise.all(
        recommendations.map(async (rec) => {
          const project = await storage.getProject(rec.projectId);
          return {
            ...rec,
            project
          };
        })
      );
      
      res.json(enrichedRecommendations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch recommendations", error: error instanceof Error ? error.message : String(error) });
    }
  });

  app.post("/api/users/:userId/recommendations/refresh", async (req, res) => {
    try {
      const recommendations = await aiRecommendationService.generateRecommendations(req.params.userId);
      await aiRecommendationService.saveRecommendations(req.params.userId, recommendations);
      
      // Return enriched recommendations
      const enrichedRecommendations = await Promise.all(
        recommendations.map(async (rec) => {
          const project = await storage.getProject(rec.projectId);
          return {
            projectId: rec.projectId,
            matchScore: rec.matchScore,
            reasoning: rec.reasoning,
            project
          };
        })
      );
      
      res.json(enrichedRecommendations);
    } catch (error) {
      res.status(500).json({ message: "Failed to refresh recommendations", error: error instanceof Error ? error.message : String(error) });
    }
  });

  // AI Chat routes
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { message, userId, context } = req.body;
      
      if (!message || !userId) {
        return res.status(400).json({ message: "Message and userId are required" });
      }

      // Get user info for context
      const user = await storage.getUser(userId);
      const userProjects = await storage.getUserProjects(userId);
      const skillAssessments = await storage.getUserSkillAssessments(userId);

      // Build context for AI
      const userContext = {
        name: user?.name || "User",
        skillLevel: user?.skillLevel || 1,
        completedProjects: userProjects.filter(p => p.status === "completed").length,
        currentProjects: userProjects.filter(p => p.status === "in_progress").length,
        learningGoals: user?.learningGoals || [],
        hasCompletedAssessment: user?.completedAssessment || false
      };

      // Simple fallback response system (since OpenAI quota is exceeded)
      const responses = [
        `Hi ${userContext.name}! Based on your skill level ${userContext.skillLevel}, I'd recommend focusing on hands-on projects. Would you like me to suggest some specific projects that match your current abilities?`,
        `Great question! With ${userContext.completedProjects} completed projects and ${userContext.currentProjects} in progress, you're making excellent progress. What specific area would you like to improve?`,
        `I can help you with that! Given your learning goals (${userContext.learningGoals.join(", ")}), here are some suggestions tailored to your journey.`,
        `That's a thoughtful question! As your AI mentor, I recommend breaking this down into smaller, manageable steps. What's your current biggest challenge?`,
        `Excellent! Based on your progress so far, you're on the right track. Let me suggest some next steps that align with your skill development.`
      ];

      const response = responses[Math.floor(Math.random() * responses.length)];

      res.json({ response });
    } catch (error) {
      res.status(500).json({ message: "Failed to process chat message", error: error instanceof Error ? error.message : String(error) });
    }
  });

  // Stats routes
  app.get("/api/users/:userId/stats", async (req, res) => {
    try {
      const userProjects = await storage.getUserProjects(req.params.userId);
      
      const completedProjects = userProjects.filter(up => up.status === "completed").length;
      const inProgressProjects = userProjects.filter(up => up.status === "in_progress");
      
      // Calculate total learning hours (rough estimate based on completed projects)
      const allProjects = await storage.getAllProjects();
      const learningHours = userProjects
        .filter(up => up.status === "completed")
        .reduce((total, up) => {
          const project = allProjects.find(p => p.id === up.projectId);
          return total + (project ? project.estimatedDays * 8 : 0); // 8 hours per day estimate
        }, 0);

      const user = await storage.getUser(req.params.userId);
      const skillLevel = user?.skillLevel || 1;

      res.json({
        completedProjects,
        learningHours,
        skillLevel,
        inProgressProjects: inProgressProjects.length,
        totalProjects: userProjects.length
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user stats", error: error instanceof Error ? error.message : String(error) });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
